import mongoose from 'mongoose';
import { textoObligatorio } from './campos.js';

const empleadoSchema = new mongoose.Schema(
  {
    codigo: { ...textoObligatorio('Falta el código'), unique: true, uppercase: true },
    nombre: textoObligatorio('Falta el nombre'),
    direccion: textoObligatorio('Falta la dirección'),
    telefono: textoObligatorio('Falta el teléfono'),
    especialidad: textoObligatorio('Falta la especialidad'),
    activo: { type: Boolean, default: true },
  },
  { collection: 'empleados' },
);

export default mongoose.model('Empleado', empleadoSchema);
