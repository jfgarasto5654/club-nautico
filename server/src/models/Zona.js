import mongoose from 'mongoose';
import { medidaEnMetros, textoObligatorio, tipoDeBarco } from './campos.js';

// La cantidad de barcos de una zona no se guarda: se calcula con las asignaciones activas.
const zonaSchema = new mongoose.Schema(
  {
    letra: {
      ...textoObligatorio('Falta la letra'),
      unique: true,
      uppercase: true,
      match: [/^[A-Z]$/, 'La zona se identifica con una sola letra'],
    },
    tipoBarco: tipoDeBarco,
    profundidad: medidaEnMetros('la profundidad'),
    anchoAmarres: medidaEnMetros('el ancho de los amarres'),
  },
  { collection: 'zonas' },
);

export default mongoose.model('Zona', zonaSchema);
