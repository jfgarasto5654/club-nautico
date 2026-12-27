import { randomUUID } from 'node:crypto';
import { abrirSesion, cerrarSesion } from '../config/sesion.js';
import { Usuario } from '../models/index.js';
import { compararClave, hashearClave } from '../utils/claves.js';
import { ErrorHttp } from '../utils/ErrorHttp.js';

const LARGO_MINIMO = 8;

// Si el correo no existe, se compara igual contra esta clave: así la respuesta tarda lo mismo.
const HASH_SIN_CUENTA = await hashearClave(randomUUID());

const presentar = (usuario) => ({
  email: usuario.email,
  rol: usuario.rol,
  nombre: usuario.socio?.nombre ?? usuario.empleado?.nombre ?? usuario.email,
});

export async function ingresar(req, res) {
  const { email, clave } = req.body ?? {};
  // Exigir texto evita que se envíe un objeto con operadores de MongoDB.
  if (typeof email !== 'string' || typeof clave !== 'string') {
    throw new ErrorHttp(400, 'Completá el correo y la clave');
  }

  const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() })
    .select('+passwordHash')
    .populate(['socio', 'empleado']);
  const coincide = await compararClave(clave, usuario?.passwordHash ?? HASH_SIN_CUENTA);

  if (!usuario?.activo || !coincide) {
    throw new ErrorHttp(401, 'El correo o la clave no son correctos');
  }
  abrirSesion(res, usuario);
  res.json(presentar(usuario));
}

export function salir(req, res) {
  cerrarSesion(res);
  res.status(204).end();
}

export function verSesion(req, res) {
  res.json(presentar(req.usuario));
}

export async function cambiarClave(req, res) {
  const { actual, nueva } = req.body ?? {};
  if (typeof actual !== 'string' || typeof nueva !== 'string') {
    throw new ErrorHttp(400, 'Completá la clave actual y la nueva');
  }
  if (nueva.length < LARGO_MINIMO) {
    throw new ErrorHttp(400, `La clave nueva tiene que tener al menos ${LARGO_MINIMO} caracteres`);
  }

  const usuario = await Usuario.findById(req.usuario.id).select('+passwordHash');
  if (!(await compararClave(actual, usuario.passwordHash))) {
    throw new ErrorHttp(400, 'La clave actual no es correcta');
  }

  usuario.passwordHash = await hashearClave(nueva);
  // Cierra las sesiones abiertas en otros dispositivos y renueva la de este.
  usuario.versionSesion += 1;
  await usuario.save();
  abrirSesion(res, usuario);
  res.status(204).end();
}
