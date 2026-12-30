import { ErrorHttp } from './ErrorHttp.js';

// Copia solo los campos permitidos: lo demás que llegue en el pedido se ignora.
export const elegir = (cuerpo, campos) =>
  Object.fromEntries(
    campos.filter((campo) => cuerpo?.[campo] !== undefined).map((campo) => [campo, cuerpo[campo]]),
  );

// session hace falta solo dentro de una transacción.
export async function buscar(Modelo, id, mensaje, session = null) {
  const documento = await Modelo.findById(id).session(session);
  if (!documento) throw new ErrorHttp(404, mensaje);
  return documento;
}

// Los datos vinculados se controlan antes de guardar. Vacío lo resuelve la validación del modelo.
export async function exigirActivo(Modelo, id, mensaje) {
  if (id && !(await Modelo.exists({ _id: id, activo: true }))) throw new ErrorHttp(409, mensaje);
}
