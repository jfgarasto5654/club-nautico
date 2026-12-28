import mongoose from 'mongoose';
import { Usuario } from '../../models/index.js';

// Al dar de baja a un socio o empleado, su cuenta deja de funcionar en el mismo paso.
export const darDeBajaConCuenta = (persona, campo) =>
  mongoose.connection.transaction(async (session) => {
    persona.activo = false;
    await persona.save({ session });
    await Usuario.updateMany({ [campo]: persona._id }, { activo: false }, { session });
  });

export async function conCuenta(personas, campo) {
  const ids = new Set((await Usuario.distinct(campo)).map(String));
  return personas.map((persona) => ({ ...persona.toJSON(), tieneCuenta: ids.has(persona.id) }));
}
