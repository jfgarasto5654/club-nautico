import { AsignacionAmarre, AsignacionEmpleado, Empleado, Zona } from '../../models/index.js';
import { buscar, elegir, exigirActivo } from '../../utils/crud.js';
import { ErrorHttp } from '../../utils/ErrorHttp.js';

const NO_EXISTE = 'No encontramos esa asignación';

async function exigirBarcosDeLaZona({ embarcaciones, zona }) {
  const asignaciones = await AsignacionAmarre.find({
    embarcacion: { $in: embarcaciones },
    activa: true,
  }).populate('amarre', 'zona');
  const enLaZona = asignaciones.filter(({ amarre }) => zona.equals(amarre.zona));
  if (enLaZona.length !== embarcaciones.length) {
    throw new ErrorHttp(409, 'Alguno de los barcos ya no está amarrado en esa zona. Volvé a abrir la lista.');
  }
}

export async function listar(req, res) {
  const asignaciones = await AsignacionEmpleado.find()
    .populate('empleado', 'nombre')
    .populate('zona', 'letra')
    .populate({ path: 'embarcaciones', select: 'nombre', options: { sort: 'nombre' } });
  res.json(
    asignaciones.sort(
      (a, b) =>
        a.empleado.nombre.localeCompare(b.empleado.nombre) || a.zona.letra.localeCompare(b.zona.letra),
    ),
  );
}

export async function crear(req, res) {
  const asignacion = new AsignacionEmpleado(elegir(req.body, ['empleado', 'zona', 'embarcaciones']));
  await asignacion.validate();
  await exigirActivo(Empleado, asignacion.empleado, 'El empleado tiene que estar activo');
  if (!(await Zona.exists({ _id: asignacion.zona }))) throw new ErrorHttp(409, 'Esa zona ya no existe');
  await exigirBarcosDeLaZona(asignacion);
  res.status(201).json(await asignacion.save());
}

// Solo cambian los barcos. Para pasar a otra zona se quita esta y se agrega la otra.
export async function editar(req, res) {
  const asignacion = await buscar(AsignacionEmpleado, req.params.id, NO_EXISTE);
  asignacion.set(elegir(req.body, ['embarcaciones']));
  await asignacion.validate();
  await exigirBarcosDeLaZona(asignacion);
  res.json(await asignacion.save());
}

export async function quitar(req, res) {
  const asignacion = await buscar(AsignacionEmpleado, req.params.id, NO_EXISTE);
  await asignacion.deleteOne();
  res.status(204).end();
}
