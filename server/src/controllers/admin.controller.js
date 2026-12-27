import { Zona } from '../models/index.js';

export async function verResumen(req, res) {
  const zonas = await Zona.aggregate([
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
        amarres: { $size: '$amarres' },
        ocupados: { $size: '$ocupados' },
      },
    },
  ]);
  res.json({ zonas });
}
