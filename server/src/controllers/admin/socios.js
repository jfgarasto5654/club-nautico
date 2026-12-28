import { Amarre, Embarcacion, Socio } from '../../models/index.js';
import { buscar, elegir } from '../../utils/crud.js';
import { ErrorHttp } from '../../utils/ErrorHttp.js';
import { conCuenta, darDeBajaConCuenta } from './personas.js';

const CAMPOS = ['dni', 'nombre', 'direccion', 'telefono', 'fechaIngreso'];
const NO_EXISTE = 'No encontramos ese socio';

export async function listar(req, res) {
  res.json(await conCuenta(await Socio.find().sort('nombre'), 'socio'));
}

export async function crear(req, res) {
  res.status(201).json(await Socio.create(elegir(req.body, CAMPOS)));
}

export async function editar(req, res) {
  const socio = await buscar(Socio, req.params.id, NO_EXISTE);
  socio.set(elegir(req.body, CAMPOS));
  if (req.body?.activo === true) socio.activo = true;
  res.json(await socio.save());
}

export async function quitar(req, res) {
  const socio = await buscar(Socio, req.params.id, NO_EXISTE);
  if (await Embarcacion.exists({ socio, activo: true })) {
    throw new ErrorHttp(409, `${socio.nombre} tiene barcos registrados. Dalos de baja o pasalos a otro socio.`);
  }
  if (await Amarre.exists({ propietario: socio })) {
    throw new ErrorHttp(409, `${socio.nombre} es propietario de un amarre. Cambiale el propietario primero.`);
  }
  await darDeBajaConCuenta(socio, 'socio');
  res.status(204).end();
}
