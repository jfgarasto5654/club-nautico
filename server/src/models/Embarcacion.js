import mongoose from 'mongoose';
import { medidaEnMetros, textoObligatorio, tipoDeBarco } from './campos.js';

const embarcacionSchema = new mongoose.Schema(
  {
    matricula: { ...textoObligatorio('Falta la matrícula'), unique: true, uppercase: true },
    nombre: textoObligatorio('Falta el nombre'),
    tipo: tipoDeBarco,
    eslora: medidaEnMetros('la eslora'),
    manga: medidaEnMetros('la manga'),
    calado: medidaEnMetros('el calado'),
    socio: {
      type: mongoose.ObjectId,
      ref: 'Socio',
      required: [true, 'Falta el socio titular'],
      index: true,
    },
    activo: { type: Boolean, default: true },
  },
  { collection: 'embarcaciones' },
);

export default mongoose.model('Embarcacion', embarcacionSchema);
