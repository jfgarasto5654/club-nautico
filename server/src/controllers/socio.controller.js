import { Amarre, AsignacionAmarre, Embarcacion } from '../models/index.js';
import { zonasConOcupacion } from '../utils/ocupacion.js';

const codigo = ({ zona, numero }) => `${zona.letra}-${numero}`;

const presentarAmarre = (amarre) => ({
  codigo: codigo(amarre),
  zona: {
    tipoBarco: amarre.zona.tipoBarco,
    profundidad: amarre.zona.profundidad,
    anchoAmarres: amarre.zona.anchoAmarres,
  },
  lecturaAgua: amarre.lecturaAgua,
  lecturaLuz: amarre.lecturaLuz,
  mantenimiento: amarre.mantenimiento,
});

// Los datos del socio, sus barcos con el amarre que ocupan y los amarres que compró.
// El socio sale de la sesión, nunca de la dirección: nadie puede pedir los datos de otro.
export async function verPerfil(req, res) {
  const { socio } = req.usuario;

  const [barcos, propios] = await Promise.all([
    Embarcacion.find({ socio, activo: true }).sort('nombre'),
    Amarre.find({ propietario: socio }).populate('zona'),
  ]);
  const [asignaciones, ocupados] = await Promise.all([
    AsignacionAmarre.find({ embarcacion: { $in: barcos }, activa: true }).populate({
      path: 'amarre',
      populate: 'zona',
    }),
    AsignacionAmarre.find({ amarre: { $in: propios }, activa: true }).distinct('amarre'),
  ]);

  const asignacionDe = new Map(asignaciones.map((a) => [String(a.embarcacion), a]));
  const idsOcupados = new Set(ocupados.map(String));
  const idsConBarcoPropio = new Set(asignaciones.map((a) => a.amarre.id));

  res.json({
    ...socio.toJSON(),
    barcos: barcos.map((barco) => {
      const { id, nombre, matricula, tipo, eslora, manga, calado } = barco;
      const asignacion = asignacionDe.get(id);
      const amarre = asignacion && {
        ...presentarAmarre(asignacion.amarre),
        desde: asignacion.fechaAsignacion,
        // Si el amarre es de otra persona no se informa de quién.
        fechaCompra: socio._id.equals(asignacion.amarre.propietario)
          ? asignacion.amarre.fechaCompra
          : null,
      };
      return { id, nombre, matricula, tipo, eslora, manga, calado, amarre: amarre ?? null };
    }),
    // Los que compró y no tienen un barco suyo: están libres o los ocupa otra persona.
    otrosAmarres: propios
      .filter(({ id }) => !idsConBarcoPropio.has(id))
      .map((amarre) => ({
        ...presentarAmarre(amarre),
        fechaCompra: amarre.fechaCompra,
        ocupado: idsOcupados.has(amarre.id),
      })),
  });
}

// Los barcos del socio con el amarre que ocupan y los que ocuparon antes.
export async function verEmbarcaciones(req, res) {
  const barcos = await Embarcacion.find({ socio: req.usuario.socio, activo: true }).sort('nombre');
  const asignaciones = await AsignacionAmarre.find({ embarcacion: { $in: barcos } })
    .sort('-fechaAsignacion -_id')
    .populate({ path: 'amarre', populate: 'zona' });

  res.json(
    barcos.map(({ id, nombre, matricula, tipo, eslora, manga, calado }) => {
      const suyas = asignaciones.filter(({ embarcacion }) => embarcacion.equals(id));
      const actual = suyas.find(({ activa }) => activa);
      return {
        id,
        nombre,
        matricula,
        tipo,
        eslora,
        manga,
        calado,
        amarre: actual ? { codigo: codigo(actual.amarre), desde: actual.fechaAsignacion } : null,
        anteriores: suyas
          .filter(({ activa }) => !activa)
          .map((a) => ({
            _id: a._id,
            codigo: codigo(a.amarre),
            desde: a.fechaAsignacion,
            hasta: a.fechaFin,
          })),
      };
    }),
  );
}

// Los amarres que compró el socio. Si lo ocupa un barco de otra persona, no se informa cuál.
export async function verAmarres(req, res) {
  const { socio } = req.usuario;
  const amarres = await Amarre.find({ propietario: socio }).populate('zona');
  const asignaciones = await AsignacionAmarre.find({
    amarre: { $in: amarres },
    activa: true,
  }).populate('embarcacion', 'nombre socio');

  res.json(
    amarres
      .sort((a, b) => a.zona.letra.localeCompare(b.zona.letra) || a.numero - b.numero)
      .map((amarre) => {
        const barco = asignaciones.find((a) => a.amarre.equals(amarre._id))?.embarcacion;
        return {
          ...presentarAmarre(amarre),
          fechaCompra: amarre.fechaCompra,
          ocupado: Boolean(barco),
          barcoPropio: barco && socio._id.equals(barco.socio) ? barco.nombre : null,
        };
      }),
  );
}

// Las zonas del club con sus totales, sin decir quién ocupa cada amarre.
export async function verZonas(req, res) {
  res.json(await zonasConOcupacion());
}
