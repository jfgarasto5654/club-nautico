import { Amarre, AsignacionAmarre, AsignacionEmpleado, Zona } from '../../models/index.js';
import { buscar, elegir } from '../../utils/crud.js';
import { porQueNoEntra } from '../../utils/encaje.js';
import { ErrorHttp } from '../../utils/ErrorHttp.js';

const CAMPOS = ['letra', 'tipoBarco', 'profundidad', 'anchoAmarres'];
const NO_EXISTE = 'No encontramos esa zona';

export async function crear(req, res) {
  res.status(201).json(await Zona.create(elegir(req.body, CAMPOS)));
}

export async function editar(req, res) {
  const zona = await buscar(Zona, req.params.id, NO_EXISTE);
  zona.set(elegir(req.body, CAMPOS));
  await zona.validate();

  const amarres = await Amarre.find({ zona }).distinct('_id');
  const asignaciones = await AsignacionAmarre.find({
    amarre: { $in: amarres },
    activa: true,
  }).populate('embarcacion');
  for (const { embarcacion } of asignaciones) {
    const motivo = porQueNoEntra(embarcacion, zona);
    if (motivo) throw new ErrorHttp(409, `Hay un barco amarrado que no entraría: ${motivo}.`);
  }
  res.json(await zona.save());
}

export async function quitar(req, res) {
  const zona = await buscar(Zona, req.params.id, NO_EXISTE);
  if (await Amarre.exists({ zona })) {
    throw new ErrorHttp(409, `La zona ${zona.letra} tiene amarres. Borralos primero.`);
  }
  if (await AsignacionEmpleado.exists({ zona })) {
    throw new ErrorHttp(409, `La zona ${zona.letra} tiene empleados asignados. Quitalos primero desde Asignaciones.`);
  }
  await zona.deleteOne();
  res.status(204).end();
}
