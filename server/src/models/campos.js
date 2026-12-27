import { TIPOS_BARCO } from '../config/constantes.js';

export const textoObligatorio = (mensaje) => ({
  type: String,
  required: [true, mensaje],
  trim: true,
});

export const medidaEnMetros = (nombre) => ({
  type: Number,
  required: [true, `Falta ${nombre}`],
  validate: {
    validator: (valor) => valor > 0,
    message: `El valor de ${nombre} tiene que ser mayor que cero`,
  },
});

export const tipoDeBarco = {
  type: String,
  required: [true, 'Falta el tipo de barco'],
  enum: { values: TIPOS_BARCO, message: 'El tipo de barco no es válido: {VALUE}' },
};
