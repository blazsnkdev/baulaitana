# Baúl de Aitana — V3

Catálogo Angular 20 + Supabase, Embla Carousel y Lucide. Precio y botón «Lo quiero» en una fila inferior en verde limón. El pie de página muestra entregas, pagos y un enlace al cartel original con el QR. Confirma el número BCP, titular, Yape/Plin y transportistas antes de publicar. Estos datos se encuentran en src/app/shared/components/site-footer.

## 1. Ver la aplicación

Instala Node 22.12+ (por ejemplo Node 22 LTS), descomprime el proyecto y abre una terminal en la carpeta.

    npm install
    npm start

Visita http://localhost:4200. En modo demo aparecen dos ejemplos locales; al configurar Supabase desaparecen y se muestran únicamente los productos de la base de datos. La portada permanece como recurso local. No hay registro público ni acceso administrativo en la navegación.

## 2. Proyecto Supabase

Crea un proyecto nuevo para Baúl de Aitana. Si ya tienes las tablas de V1/V2, **no las elimines** ni ejecutes una recreación destructiva. El schema de V3 detecta la tabla anterior y cancela la ejecución; solicita una migración si necesitas conservar datos anteriores.

1. Abre SQL Editor > New query.
2. Copia y ejecuta `supabase/schema.sql`. Crea únicamente dos tablas propias: `catalog_admins` (autoriza una sola cuenta) y `catalog_products` (id, price, image_path). También configura RLS y el bucket público `catalog-images`.
3. En Authentication > Users, crea un usuario con tu correo y contraseña (marca Auto Confirm User si está disponible y corresponde). Deshabilita el registro público si no lo necesitas.
4. Ejecuta en el SQL Editor, reemplazando el correo de ejemplo por el correo real del usuario que creaste:

```sql
insert into public.catalog_admins(user_id)
select id from auth.users
where lower(email) = lower('admin@tucorreo.com')
on conflict (user_id) do nothing;
```

Verifica que exista el administrador:

```sql
select a.user_id, u.email
from public.catalog_admins a
join auth.users u on u.id=a.user_id;
```

La contraseña se guarda únicamente en Supabase Auth (no en la tabla, código ni variables de entorno). El administrador accede escribiendo solo la contraseña; se utiliza el correo configurado como identificador fijo del usuario. El correo de ADMIN_EMAIL puede verse en la configuración pública del frontend, no es una clave secreta.

## 3. Conexión local

Copia .env.example a .env (Windows: `copy .env.example .env`) y completa:

```
SUPABASE_URL=https://TU-PROYECTO.supabase.co
SUPABASE_PUBLIC_KEY=TU_CLAVE_PUBLICA
WHATSAPP_NUMBER=51941111695
ADMIN_EMAIL=admin@tucorreo.com
```

Usa la clave publishable o anon, nunca service_role o sb_secret. Reinicia npm start. Abre http://localhost:4200/admin y escribe la contraseña elegida al crear el usuario.

## 4. Registrar juguetes

El formulario solo pide:

- ID: código único, por ejemplo JTEC-1042. Se normaliza a mayúsculas, y no se cambia desde el editor; si quieres corregirlo, registra de nuevo el producto con el ID correcto y elimina el anterior.
- Precio (S/): decimal positivo.
- Imagen: JPG, PNG o WEBP de máximo 3 MB, preferentemente vertical de relación 5:7, sin precio impreso.

Todos los productos registrados se muestran públicamente en orden alfabético de ID. El nombre y otras características se incluyen en el diseño de la imagen; el WhatsApp incluye el ID y precio. Puedes editar el precio sin subir de nuevo la imagen. Puedes sustituir o eliminar la imagen; la aplicación intenta limpiar la imagen anterior cuando el cambio o eliminación del registro se han confirmado. Si falla la limpieza, revisa Storage para retirar los archivos huérfanos. Internet puede conservar copias en caché de imágenes públicas.

## 5. Desplegar en Vercel

Importa un repositorio nuevo de GitHub (o actualiza el de Baúl de Aitana), configura las cuatro variables de entorno anteriores, y ejecuta un despliegue. El proyecto incluye vercel.json; el directorio de salida es dist/baulaitana/browser. La ruta /admin funciona directamente en el mismo dominio. No publiques .env ni credenciales privadas. Cada cambio de variables requiere un nuevo build.

## Estructura

- core/models: los datos mínimos del producto.
- core/services: Supabase, login, storage y WhatsApp.
- pages/catalog y pages/admin: rutas independientes.
- shared/components: carrusel, tarjeta, visor, encabezado y footer.
- supabase/schema.sql: configuración inicial, sin datos de prueba.

## Verificación

Compilación de producción y tipos correctos. Catálogo, pie de página, versión móvil y enlace de pago comprobados en navegador. El inicio de sesión solo con contraseña, alta de producto con imagen, edición de precio y eliminación se comprobaron con API simulada. Falta ejecutar el esquema e integrar el proyecto Supabase real antes de publicar.
