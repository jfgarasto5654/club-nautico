import mongoose from 'mongoose';

// Qué barco ocupa cada amarre. Al mudarse, la asignación anterior queda cerrada como historial.
const asignacionAmarreSchema = new mongoose.Schema(
  {
    embarcacion: {
      type: mongoose.ObjectId,
      ref: 'Embarcacion',
      required: [true, 'Falta la embarcación'],
      immutable: true,
    },
    amarre: {
      type: mongoose.ObjectId,
      ref: 'Amarre',
      required: [true, 'Falta el amarre'],
      immutable: true,
    },
    fechaAsignacion: { type: Date, required: [true, 'Falta la fecha de asignación'] },
    fechaFin: { type: Date, default: null },
    activa: { type: Boolean, default: true },
  },
  { collection: 'asignaciones_amarre' },
);

// Entre las activas, un barco ocupa un solo amarre y un amarre aloja un solo barco.
const soloActivas = { unique: true, partialFilterExpression: { activa: true } };
asignacionAmarreSchema.index({ embarcacion: 1 }, soloActivas);
asignacionAmarreSchema.index({ amarre: 1 }, soloActivas);

asignacionAmarreSchema.pre('validate', function () {
  if (this.activa && this.fechaFin) {
    this.invalidate('fechaFin', 'Una asignación activa no puede tener fecha de fin');
  }
  if (!this.activa && !this.fechaFin) {
    this.invalidate('fechaFin', 'Una asignación cerrada necesita fecha de fin');
  }
  if (this.fechaFin && this.fechaFin < this.fechaAsignacion) {
    this.invalidate('fechaFin', 'La fecha de fin no puede ser anterior a la de asignación');
  }
});

export default mongoose.model('AsignacionAmarre', asignacionAmarreSchema);
