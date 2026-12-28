import { Zona } from '../models/index.js';

// Cada zona con sus medidas, cuántos amarres tiene y cuántos están ocupados.
const zonasConOcupacion = () =>
  Zona.aggregate([
    { $sort: { letra: 1 } },
    { $lookup: { from: 'amarres', localField: '_id', foreignField: 'zona', as: 'amarres' } },
    {
      $lookup: {
        from: 'asignaciones_amarre',
        localField: 'amarres._id',
        foreignField: 'amarre',
        pipeline: [{ $match: { activa: true } }],
        as: 'ocupados',
      },
    },
    {
      $project: {
        letra: 1,
        tipoBarco: 1,
        profundidad: 1,
        anchoAmarres: 1,
        amarres: { $size: '$amarres' },
        ocupados: { $size: '$ocupados' },
      },
    },
  ]);

export async function verResumen(req, res) {
  res.json({ zonas: await zonasConOcupacion() });
}

export async function listarZonas(req, res) {
  res.json(await zonasConOcupacion());
}
