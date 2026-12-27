import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derivar = promisify(scrypt);
const LARGO = 64;

// Se guarda "sal:hash", nunca la clave original.
export async function hashearClave(clave) {
  const sal = randomBytes(16).toString('hex');
  const hash = await derivar(clave, sal, LARGO);
  return `${sal}:${hash.toString('hex')}`;
}

export async function compararClave(clave, guardada) {
  const [sal, hash] = guardada.split(':');
  return timingSafeEqual(await derivar(clave, sal, LARGO), Buffer.from(hash, 'hex'));
}
