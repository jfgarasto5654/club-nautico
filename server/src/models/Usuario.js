import mongoose from 'mongoose';
import { ROLES } from '../config/constantes.js';
import { textoObligatorio } from './campos.js';

const usuarioSchema = new mongoose.Schema(
  {
    email: {
      ...textoObligatorio('Falta el correo'),
      unique: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El correo no es válido'],
    },
    passwordHash: { type: String, required: [true, 'Falta la clave'], select: false },
    rol: {
      type: String,
      required: [true, 'Falta el rol'],
      enum: { values: ROLES, message: 'El rol no es válido: {VALUE}' },
    },
    socio: { type: mongoose.ObjectId, ref: 'Socio', default: null },
    empleado: { type: mongoose.ObjectId, ref: 'Empleado', default: null },
    activo: { type: Boolean, default: true },
    // Al aumentar, dejan de valer todas las sesiones abiertas de la cuenta.
    versionSesion: { type: Number, default: 0 },
  },
  {
    collection: 'usuarios',
    toJSON: {
      transform: (_documento, salida) => {
        delete salida.passwordHash;
        return salida;
      },
    },
  },
);

// Cada socio y cada empleado tiene como máximo una cuenta.
for (const campo of ['socio', 'empleado']) {
  usuarioSchema.index(
    { [campo]: 1 },
    { unique: true, partialFilterExpression: { [campo]: { $type: 'objectId' } } },
  );
}

usuarioSchema.pre('validate', function () {
  for (const campo of ['socio', 'empleado']) {
    const corresponde = this.rol === campo;
    if (corresponde && !this[campo]) {
      this.invalidate(campo, `Una cuenta de ${campo} tiene que estar vinculada a un ${campo}`);
    }
    if (!corresponde && this[campo]) {
      this.invalidate(campo, `Solo una cuenta de ${campo} se vincula a un ${campo}`);
    }
  }
});

export default mongoose.model('Usuario', usuarioSchema);
