import { AsignacionEmpleado, Empleado } from '../../models/index.js';
import { buscar, elegir } from '../../utils/crud.js';
import { ErrorHttp } from '../../utils/ErrorHttp.js';
import { conCuenta, darDeBajaConCuenta } from './personas.js';

const CAMPOS = ['codigo', 'nombre', 'direccion', 'telefono', 'especialidad'];
const NO_EXISTE = 'No encontramos ese empleado';

export async function listar(req, res) {
  const [empleados, asignaciones] = await Promise.all([
    Empleado.find().sort('nombre'),
    AsignacionEmpleado.find().populate('zona', 'letra'),
  ]);
  const zonasDe = (id) =>
    asignaciones
      .filter(({ empleado }) => empleado.equals(id))
      .map(({ zona }) => zona.letra)
      .sort();
  res.json((await conCuenta(empleados, 'empleado')).map((e) => ({ ...e, zonas: zonasDe(e._id) })));
}

export async function crear(req, res) {
  res.status(201).json(await Empleado.create(elegir(req.body, CAMPOS)));
}

export async function editar(req, res) {
  const empleado = await buscar(Empleado, req.params.id, NO_EXISTE);
  empleado.set(elegir(req.body, CAMPOS));
  if (req.body?.activo === true) empleado.activo = true;
  res.json(await empleado.save());
}

export async function quitar(req, res) {
  const empleado = await buscar(Empleado, req.params.id, NO_EXISTE);
  if (await AsignacionEmpleado.exists({ empleado })) {
    throw new ErrorHttp(409, `${empleado.nombre} tiene zonas asignadas. Quitáselas primero desde Asignaciones.`);
  }
  await darDeBajaConCuenta(empleado, 'empleado');
  res.status(204).end();
}
