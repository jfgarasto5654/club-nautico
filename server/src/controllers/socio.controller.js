import { Amarre, AsignacionAmarre, Embarcacion, Zona } from '../models/index.js';

const presentarAmarre = ({ numero, zona, lecturaAgua, lecturaLuz, mantenimiento }) => ({
  codigo: `${zona.letra}-${numero}`,
  zona: {
    tipoBarco: zona.tipoBarco,
    profundidad: zona.profundidad,
    anchoAmarres: zona.anchoAmarres,
  },
  lecturaAgua,
  lecturaLuz,
  mantenimiento,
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

// Solo la estructura del club: qué amarres hay en cada zona, sin decir de quién son ni si están ocupados.
export async function verPlano(req, res) {
  const [zonas, amarres] = await Promise.all([
    Zona.find().sort('letra'),
    Amarre.find().select('numero zona').sort('numero'),
  ]);
  res.json({
    zonas: zonas.map(({ _id, letra, tipoBarco }) => ({
      letra,
      tipoBarco,
      amarres: amarres.filter(({ zona }) => _id.equals(zona)).map(({ numero }) => numero),
    })),
  });
}
