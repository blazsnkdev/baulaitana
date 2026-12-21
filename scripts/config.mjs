import { existsSync, writeFileSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
if (existsSync('.env')) loadEnvFile('.env');
const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_PUBLIC_KEY || '';
const adminEmail = (process.env.ADMIN_EMAIL || '').trim();
const whatsapp = (process.env.WHATSAPP_NUMBER || '51941111695').replace(/\D/g,'');
if (Boolean(url) !== Boolean(key)) throw Error('Configura SUPABASE_URL y SUPABASE_PUBLIC_KEY juntos.');
if (key.startsWith('sb_secret_')) throw Error('No utilices una clave secreta en Angular.');
if (key.split('.').length === 3) {
  try { if (JSON.parse(Buffer.from(key.split('.')[1],'base64url')).role === 'service_role') throw Error('No utilices service_role en Angular.'); }
  catch(e) { throw Error('Clave JWT inválida o no apta para el navegador: '+e.message); }
}
writeFileSync('public/config.js', 'window.BAUL_CONFIG = '+JSON.stringify({url,key,whatsapp,adminEmail})+';\n');
