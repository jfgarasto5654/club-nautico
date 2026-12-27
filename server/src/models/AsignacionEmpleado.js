import mongoose from 'mongoose';

// En qué zonas trabaja cada empleado y de qué barcos se encarga en cada una.
const asignacionEmpleadoSchema = new mongoose.Schema(
  {
    empleado: {
      type: mongoose.ObjectId,
      ref: 'Empleado',
      required: [true, 'Falta el empleado'],
      immutable: true,
    },
    zona: {
      type: mongoose.ObjectId,
      ref: 'Zona',
      required: [true, 'Falta la zona'],
      immutable: true,
    },
    embarcaciones: {
      type: [{ type: mongoose.ObjectId, ref: 'Embarcacion' }],
      validate: {
        validator: (lista) => new Set(lista.map(String)).size === lista.length,
        message: 'Hay un barco repetido en la lista',
      },
    },
  },
  {
    collection: 'asignaciones_empleado',
    toJSON: { virtuals: true },
  },
);

asignacionEmpleadoSchema.index({ empleado: 1, zona: 1 }, { unique: true });

asignacionEmpleadoSchema.virtual('cantidadBarcos').get(function () {
  return this.embarcaciones?.length ?? 0;
});

export default mongoose.model('AsignacionEmpleado', asignacionEmpleadoSchema);
