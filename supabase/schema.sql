-- Baúl de Aitana V3. Ejecutar en SQL Editor de un proyecto NUEVO.
-- No contiene contraseñas y no borra las tablas existentes.
begin;

do $$
begin
  if to_regclass('public.catalog_products') is not null and (
    exists (select 1 from information_schema.columns
            where table_schema='public' and table_name='catalog_products'
              and column_name='sku')
    or not exists (select 1 from information_schema.columns
            where table_schema='public' and table_name='catalog_products'
              and column_name='id' and data_type='text')
  ) then
    raise exception 'Se detectó el esquema anterior. No se realizaron cambios; solicita una migración para conservar tus productos.';
  end if;
end $$;

-- Tabla 1: un único administrador vinculado al usuario real de Supabase Auth.
create table if not exists public.catalog_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  singleton boolean not null default true unique check (singleton)
);
alter table public.catalog_admins enable row level security;
revoke all on public.catalog_admins from anon, authenticated;

create or replace function public.is_catalog_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.catalog_admins where user_id = auth.uid());
$$;
revoke all on function public.is_catalog_admin() from public;
grant execute on function public.is_catalog_admin() to authenticated;

-- Tabla 2: los únicos tres datos que se guardan por producto.
create table if not exists public.catalog_products (
  id text primary key check (id ~ '^[A-Z0-9][A-Z0-9_-]{0,59}$'),
  price numeric(8,2) not null check (price > 0),
  image_path text not null unique check(length(trim(image_path))>0)
);
alter table public.catalog_products enable row level security;
revoke all on public.catalog_products from anon, authenticated;
grant select on public.catalog_products to anon, authenticated;
grant insert, update, delete on public.catalog_products to authenticated;

drop policy if exists "Public catalog read" on public.catalog_products;
create policy "Public catalog read" on public.catalog_products
for select to anon, authenticated using (true);

drop policy if exists "Admins manage catalog" on public.catalog_products;
create policy "Admins manage catalog" on public.catalog_products
for all to authenticated using(public.is_catalog_admin())
with check(public.is_catalog_admin());

-- Almacenamiento: las fotos son públicas; solo el administrador puede gestionar archivos.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('catalog-images','catalog-images',true,3145728,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,
  file_size_limit=3145728,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Catalog admin upload" on storage.objects;
create policy "Catalog admin upload" on storage.objects for insert to authenticated
with check(bucket_id='catalog-images' and public.is_catalog_admin());

drop policy if exists "Catalog admin list" on storage.objects;
create policy "Catalog admin list" on storage.objects for select to authenticated
using(bucket_id='catalog-images' and public.is_catalog_admin());

drop policy if exists "Catalog admin delete" on storage.objects;
create policy "Catalog admin delete" on storage.objects for delete to authenticated
using(bucket_id='catalog-images' and public.is_catalog_admin());

commit;

-- No se insertan productos de ejemplo en Supabase.
-- Crea primero el usuario en Authentication > Users.
-- Luego reemplaza el correo y ejecuta por separado:
-- insert into public.catalog_admins(user_id)
-- select id from auth.users where lower(email) = lower('admin@tucorreo.com')
-- on conflict(user_id) do nothing;
