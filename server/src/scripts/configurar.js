// Prepara el archivo .env sin tocar lo que ya tenga: npm run configurar
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const carpeta = new URL('../../', import.meta.url);
const destino = new URL('.env', carpeta);

let contenido = readFileSync(existsSync(destino) ? destino : new URL('.env.example', carpeta), 'utf8');

if (/^JWT_SECRET=\S+/m.test(contenido)) {
  console.log('El archivo .env ya estaba listo');
} else {
  const linea = `JWT_SECRET=${randomBytes(32).toString('hex')}`;
  contenido = /^JWT_SECRET=/m.test(contenido)
    ? contenido.replace(/^JWT_SECRET=.*$/m, linea)
    : `${contenido.trimEnd()}\n${linea}\n`;
  writeFileSync(destino, contenido);
  console.log('Listo: el archivo .env tiene su clave de sesión');
}
