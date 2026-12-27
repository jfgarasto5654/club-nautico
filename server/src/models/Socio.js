import mongoose from 'mongoose';
import { textoObligatorio } from './campos.js';

const socioSchema = new mongoose.Schema(
  {
    dni: {
      ...textoObligatorio('Falta el DNI'),
      unique: true,
      // Permite escribirlo con puntos: 30.123.456 se guarda como 30123456.
      set: (valor) => (typeof valor === 'string' ? valor.replace(/[.\s]/g, '') : valor),
      match: [/^\d{7,8}$/, 'El DNI tiene que tener 7 u 8 números'],
    },
    nombre: textoObligatorio('Falta el nombre'),
    direccion: textoObligatorio('Falta la dirección'),
    telefono: textoObligatorio('Falta el teléfono'),
    fechaIngreso: { type: Date, required: [true, 'Falta la fecha de ingreso'] },
    activo: { type: Boolean, default: true },
  },
  { collection: 'socios' },
);

export default mongoose.model('Socio', socioSchema);
