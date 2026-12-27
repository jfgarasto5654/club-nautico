import mongoose from 'mongoose';

const lectura = (mensaje) => ({ type: Number, default: 0, min: [0, mensaje] });

const amarreSchema = new mongoose.Schema(
  {
    numero: {
      type: Number,
      required: [true, 'Falta el número de amarre'],
      min: [1, 'El número de amarre empieza en 1'],
      validate: { validator: Number.isInteger, message: 'El número de amarre tiene que ser entero' },
    },
    zona: {
      type: mongoose.ObjectId,
      ref: 'Zona',
      required: [true, 'Falta la zona'],
      immutable: true,
    },
    lecturaAgua: lectura('La lectura de agua no puede ser negativa'),
    lecturaLuz: lectura('La lectura de luz no puede ser negativa'),
    mantenimiento: { type: Boolean, default: false },
    propietario: { type: mongoose.ObjectId, ref: 'Socio', default: null, index: true },
    fechaCompra: { type: Date, default: null },
  },
  { collection: 'amarres' },
);

// El número se repite entre zonas (A-12 y B-12), pero no dentro de una misma zona.
amarreSchema.index({ zona: 1, numero: 1 }, { unique: true });

amarreSchema.pre('validate', function () {
  if (this.propietario && !this.fechaCompra) {
    this.invalidate('fechaCompra', 'Un amarre con propietario necesita la fecha de compra');
  }
  if (!this.propietario && this.fechaCompra) {
    this.invalidate('propietario', 'Un amarre con fecha de compra necesita un propietario');
  }
});

export default mongoose.model('Amarre', amarreSchema);
