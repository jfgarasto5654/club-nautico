import { Amarre, AsignacionAmarre, Socio, Zona } from '../../models/index.js';
import { buscar, elegir, exigirActivo } from '../../utils/crud.js';
import { ErrorHttp } from '../../utils/ErrorHttp.js';

const CAMPOS = ['numero', 'lecturaAgua', 'lecturaLuz', 'mantenimiento', 'propietario', 'fechaCompra'];
const NO_EXISTE = 'No encontramos ese amarre';
const SOCIO_DE_BAJA = 'El propietario tiene que ser un socio activo';

export async function listar(req, res) {
  const [amarres, asignaciones] = await Promise.all([
    Amarre.find().populate('zona', 'letra').populate('propietario', 'nombre'),
    AsignacionAmarre.find({ activa: true }).populate('embarcacion', 'nombre'),
  ]);
  const barcoEn = new Map(asignaciones.map((a) => [String(a.amarre), a.embarcacion.nombre]));
  res.json(
    amarres
      .sort((a, b) => a.zona.letra.localeCompare(b.zona.letra) || a.numero - b.numero)
      .map((amarre) => ({
        ...amarre.toJSON(),
        codigo: `${amarre.zona.letra}-${amarre.numero}`,
        barco: barcoEn.get(amarre.id) ?? null,
      })),
  );
}

export async function crear(req, res) {
  const amarre = new Amarre(elegir(req.body, ['zona', ...CAMPOS]));
  await amarre.validate();
  if (!(await Zona.exists({ _id: amarre.zona }))) throw new ErrorHttp(409, 'Esa zona ya no existe');
  await exigirActivo(Socio, amarre.propietario, SOCIO_DE_BAJA);
  res.status(201).json(await amarre.save());
}

// La zona no se cambia: el historial de barcos del amarre dejaría de tener sentido.
export async function editar(req, res) {
  const amarre = await buscar(Amarre, req.params.id, NO_EXISTE);
  amarre.set(elegir(req.body, CAMPOS));
  await amarre.validate();
  await exigirActivo(Socio, amarre.propietario, SOCIO_DE_BAJA);
  res.json(await amarre.save());
}

export async function quitar(req, res) {
  const amarre = await buscar(Amarre, req.params.id, NO_EXISTE);
  if (amarre.propietario) {
    throw new ErrorHttp(409, 'El amarre tiene propietario. Quitáselo primero.');
  }
  if (await AsignacionAmarre.exists({ amarre })) {
    throw new ErrorHttp(409, 'El amarre ya tuvo barcos y se conserva por el historial.');
  }
  await amarre.deleteOne();
  res.status(204).end();
}
