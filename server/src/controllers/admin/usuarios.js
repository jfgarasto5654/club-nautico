import { randomInt } from 'node:crypto';
import { Empleado, Socio, Usuario } from '../../models/index.js';
import { hashearClave } from '../../utils/claves.js';
import { buscar, elegir, exigirActivo } from '../../utils/crud.js';
import { ErrorHttp } from '../../utils/ErrorHttp.js';

const NO_EXISTE = 'No encontramos esa cuenta';

// Sin letras ni números que se confundan al dictarla, como l, 1, o y 0.
const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';
const nuevaClave = () => Array.from({ length: 10 }, () => LETRAS[randomInt(LETRAS.length)]).join('');

async function exigirPersonaActiva({ socio, empleado }) {
  await exigirActivo(Socio, socio, 'Ese socio está dado de baja. Reactivalo primero.');
  await exigirActivo(Empleado, empleado, 'Ese empleado está dado de baja. Reactivalo primero.');
}

export async function listar(req, res) {
  const usuarios = await Usuario.find()
    .sort('email')
    .populate('socio', 'nombre')
    .populate('empleado', 'nombre');
  res.json(
    usuarios.map((usuario) => ({
      ...usuario.toJSON(),
      persona: usuario.socio?.nombre ?? usuario.empleado?.nombre ?? null,
      soyYo: usuario.id === req.usuario.id,
    })),
  );
}

// La clave temporal se muestra una sola vez: en la base queda únicamente su hash.
export async function crear(req, res) {
  const claveTemporal = nuevaClave();
  const usuario = new Usuario({
    ...elegir(req.body, ['email', 'rol', 'socio', 'empleado']),
    passwordHash: await hashearClave(claveTemporal),
  });
  await usuario.validate();
  await exigirPersonaActiva(usuario);
  await usuario.save();
  res.status(201).json({ ...usuario.toJSON(), claveTemporal });
}

export async function editar(req, res) {
  const usuario = await buscar(Usuario, req.params.id, NO_EXISTE);
  usuario.set(elegir(req.body, ['email']));
  if (req.body?.activo === true) {
    await exigirPersonaActiva(usuario);
    usuario.activo = true;
  }
  res.json(await usuario.save({ validateModifiedOnly: true }));
}

export async function quitar(req, res) {
  const usuario = await buscar(Usuario, req.params.id, NO_EXISTE);
  // Así siempre queda al menos un administrador.
  if (usuario.id === req.usuario.id) throw new ErrorHttp(409, 'No podés dar de baja tu propia cuenta');
  usuario.activo = false;
  await usuario.save({ validateModifiedOnly: true });
  res.status(204).end();
}

export async function restablecerClave(req, res) {
  const usuario = await buscar(Usuario, req.params.id, NO_EXISTE);
  if (usuario.id === req.usuario.id) throw new ErrorHttp(409, 'Para tu cuenta usá Cambiar clave');
  const claveTemporal = nuevaClave();
  usuario.passwordHash = await hashearClave(claveTemporal);
  usuario.versionSesion += 1;
  await usuario.save({ validateModifiedOnly: true });
  res.json({ claveTemporal });
}
