import { AsignacionAmarre, Embarcacion, Socio } from '../../models/index.js';
import { buscar, elegir, exigirActivo } from '../../utils/crud.js';
import { porQueNoEntra } from '../../utils/encaje.js';
import { ErrorHttp } from '../../utils/ErrorHttp.js';

const CAMPOS = ['matricula', 'nombre', 'tipo', 'eslora', 'manga', 'calado', 'socio'];
const NO_EXISTE = 'No encontramos ese barco';
const SOCIO_DE_BAJA = 'El titular tiene que ser un socio activo';

const conZona = { path: 'amarre', populate: 'zona' };
const codigo = ({ zona, numero }) => `${zona.letra}-${numero}`;

export async function listar(req, res) {
  const [barcos, asignaciones] = await Promise.all([
    Embarcacion.find().sort('nombre').populate('socio', 'nombre'),
    AsignacionAmarre.find({ activa: true }).populate(conZona),
  ]);
  const amarreDe = new Map(asignaciones.map((a) => [String(a.embarcacion), codigo(a.amarre)]));
  res.json(barcos.map((barco) => ({ ...barco.toJSON(), amarre: amarreDe.get(barco.id) ?? null })));
}

export async function crear(req, res) {
  const barco = new Embarcacion(elegir(req.body, CAMPOS));
  await barco.validate();
  await exigirActivo(Socio, barco.socio, SOCIO_DE_BAJA);
  res.status(201).json(await barco.save());
}

export async function editar(req, res) {
  const barco = await buscar(Embarcacion, req.params.id, NO_EXISTE);
  barco.set(elegir(req.body, CAMPOS));
  if (req.body?.activo === true) barco.activo = true;
  await barco.validate();
  await exigirActivo(Socio, barco.socio, SOCIO_DE_BAJA);

  const asignacion = await AsignacionAmarre.findOne({ embarcacion: barco, activa: true }).populate(conZona);
  const motivo = asignacion && porQueNoEntra(barco, asignacion.amarre.zona);
  if (motivo) {
    throw new ErrorHttp(409, `Con esos datos no entra en su amarre ${codigo(asignacion.amarre)}: ${motivo}.`);
  }
  res.json(await barco.save());
}

export async function quitar(req, res) {
  const barco = await buscar(Embarcacion, req.params.id, NO_EXISTE);
  if (await AsignacionAmarre.exists({ embarcacion: barco, activa: true })) {
    throw new ErrorHttp(409, `${barco.nombre} ocupa un amarre. Liberalo primero desde Asignaciones.`);
  }
  barco.activo = false;
  await barco.save();
  res.status(204).end();
}
