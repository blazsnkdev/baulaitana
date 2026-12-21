import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CatalogProduct, Toy, CatalogCategory } from '../models/toy.model';

type Config = { url: string; key: string; whatsapp: string; adminEmail: string };
const config = (window as Window & { BAUL_CONFIG?: Config }).BAUL_CONFIG ||
  { url: '', key: '', whatsapp: '51941111695', adminEmail: '' };

const demo: Toy[] = [
  { id: 'JTEC-1042', name: 'Juguete de demostración', category_id: 'profesiones', price: 70, image_path: 'local:images/catalogo-diciembre.webp', image_mode: 'left' },
  { id: 'JTEC-1063', name: 'Set de dentista', category_id: 'profesiones', price: 56, image_path: 'local:images/catalogo-diciembre.webp', image_mode: 'right' },
];

@Injectable({ providedIn: 'root' })
export class CatalogService {
  readonly db: SupabaseClient | null = config.url && config.key ? createClient(config.url, config.key) : null;
  readonly number = config.whatsapp;
  readonly adminEmail = config.adminEmail || '';
  get configured() { return !!this.db; }
  get client() {
    if (!this.db) throw new Error('Configura Supabase antes de usar el administrador.');
    return this.db;
  }

  async list(admin = false): Promise<Toy[]> {
    if (!this.db) return admin ? [] : demo;
    const { data, error } = await this.db.from('catalog_products')
      .select('id,price,image_path,name,category_id').order('id');
    if (error) throw error;
    return (data || []).map(row => ({ ...row, price: Number(row.price), image_mode: 'full' as const }));
  }

  async categories(): Promise<CatalogCategory[]> {
    if (!this.db) return [
      {id:'cocina',name:'Cocina y alimentos',sort_order:10},
      {id:'profesiones',name:'Profesiones y roles',sort_order:20},
      {id:'educativos',name:'Juegos educativos',sort_order:30}
    ];
    const {data,error}=await this.db.from('catalog_categories').select('id,name,sort_order').order('sort_order').order('name');
    if(error) throw error;
    return data || [];
  }

  async addCategory(category: CatalogCategory) {
    const {error}=await this.client.from('catalog_categories').insert(category);
    if(error) throw error;
  }

  image(p: Toy): string {
    if (p.image_path.startsWith('local:')) return p.image_path.substring(6);
    return this.client.storage.from('catalog-images').getPublicUrl(p.image_path).data.publicUrl;
  }

  contact(p?: Toy): string {
    const message = p
      ? 'Hola, Baúl de Aitana. Quiero el juguete ' + p.id + ' a S/ ' + Number(p.price).toFixed(2) + '. ¿Está disponible?'
      : 'Hola, Baúl de Aitana. Quisiera información sobre su catálogo de juguetes.';
    return 'https://wa.me/' + this.number + '?text=' + encodeURIComponent(message);
  }

  async login(password: string) {
    if (!this.adminEmail) throw new Error('Configura ADMIN_EMAIL en las variables de entorno.');
    const { error } = await this.client.auth.signInWithPassword({ email: this.adminEmail, password });
    if (error) throw new Error('No se pudo ingresar. Comprueba la contraseña.');
  }

  async adminAllowed(): Promise<boolean> {
    const { data, error } = await this.client.rpc('is_catalog_admin');
    if (error) throw error;
    return data === true;
  }

  async upload(file: File): Promise<string> {
    const extensions: Record<string,string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
    if (!extensions[file.type] || file.size > 3 * 1024 * 1024) throw new Error('Selecciona JPG, PNG o WEBP de máximo 3 MB.');
    const path = crypto.randomUUID() + '.' + extensions[file.type];
    const { error } = await this.client.storage.from('catalog-images').upload(path,file,{contentType:file.type,upsert:false});
    if (error) throw error;
    return path;
  }

  async save(p: CatalogProduct, edit: boolean) {
    const query = edit
      ? this.client.from('catalog_products').update({price:p.price,image_path:p.image_path,name:p.name,category_id:p.category_id}).eq('id',p.id)
      : this.client.from('catalog_products').insert(p);
    const { error, data } = await query.select('id').single();
    if (error || !data) throw error || new Error('No se pudo guardar el producto.');
  }

  async remove(id: string) {
    const { error, data } = await this.client.from('catalog_products').delete().eq('id',id).select('id').single();
    if (error || !data) throw error || new Error('No se pudo eliminar el producto.');
  }

  async removeImage(path: string) {
    // Solo archivos propios, creados con identificador aleatorio.
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/i.test(path)) return;
    const { error } = await this.client.storage.from('catalog-images').remove([path]);
    if (error) throw error;
  }
}

export function errorText(e: unknown): string {
  return e && typeof e === 'object' && 'message' in e ? String(e.message) : String(e);
}
