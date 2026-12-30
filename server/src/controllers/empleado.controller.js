import { Amarre, AsignacionAmarre, AsignacionEmpleado } from '../models/index.js';
import { ErrorHttp } from '../utils/ErrorHttp.js';
import { zonasConOcupacion } from '../utils/ocupacion.js';

// El empleado sale de la sesión, nunca de la dirección: nadie puede pedir las zonas de otro.

export function verPerfil(req, res) {
  res.json(req.usuario.empleado);
}

// Las zonas donde trabaja y de cuántos barcos se encarga en cada una.
export async function verZonas(req, res) {
  const asignaciones = await AsignacionEmpleado.find({ empleado: req.usuario.empleado });
  const zonas = await zonasConOcupacion({ _id: { $in: asignaciones.map(({ zona }) => zona) } });
  res.json(
    zonas.map((zona) => ({
      ...zona,
      aCargo: asignaciones.find((a) => a.zona.equals(zona._id)).cantidadBarcos,
    })),
  );
}

// Los amarres de una de sus zonas, qué barco hay en cada uno y cuáles tiene a cargo.
export async function verZona(req, res) {
  const asignacion = await AsignacionEmpleado.findOne({
    empleado: req.usuario.empleado,
    zona: req.params.id,
  }).populate('zona');
  // La misma respuesta si la zona es de otro empleado o si no existe.
  if (!asignacion) throw new ErrorHttp(404, 'No tenés asignada esa zona');

  const { zona, embarcaciones } = asignacion;
  const amarres = await Amarre.find({ zona }).sort('numero');
  const ocupados = await AsignacionAmarre.find({ amarre: { $in: amarres }, activa: true }).populate(
    'embarcacion',
    'nombre',
  );
  const barcoEn = new Map(ocupados.map((a) => [String(a.amarre), a.embarcacion]));

  res.json({
    letra: zona.letra,
    tipoBarco: zona.tipoBarco,
    profundidad: zona.profundidad,
    anchoAmarres: zona.anchoAmarres,
    amarres: amarres.map(({ _id, id, numero, mantenimiento }) => {
      const barco = barcoEn.get(id);
      return {
        _id,
        codigo: `${zona.letra}-${numero}`,
        mantenimiento,
        barco: barco?.nombre ?? null,
        aCargo: Boolean(barco) && embarcaciones.some((embarcacion) => embarcacion.equals(barco._id)),
      };
    }),
  });
}

// Los barcos que atiende, en el orden de los amarres. Del titular se informa solo el nombre.
export async function verEmbarcaciones(req, res) {
  const aCargo = await AsignacionEmpleado.find({ empleado: req.usuario.empleado }).distinct('embarcaciones');
  const asignaciones = await AsignacionAmarre.find({ embarcacion: { $in: aCargo }, activa: true })
    .populate({ path: 'amarre', populate: { path: 'zona', select: 'letra' } })
    .populate({ path: 'embarcacion', populate: { path: 'socio', select: 'nombre' } });

  res.json(
    asignaciones
      .sort(
        ({ amarre: a }, { amarre: b }) =>
          a.zona.letra.localeCompare(b.zona.letra) || a.numero - b.numero,
      )
      .map(({ amarre, embarcacion: { id, nombre, matricula, tipo, eslora, manga, calado, socio } }) => ({
        id,
        nombre,
        matricula,
        tipo,
        eslora,
        manga,
        calado,
        titular: socio.nombre,
        amarre: `${amarre.zona.letra}-${amarre.numero}`,
        mantenimiento: amarre.mantenimiento,
      })),
  );
}
