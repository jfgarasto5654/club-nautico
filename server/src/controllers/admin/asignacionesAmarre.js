import mongoose from 'mongoose';
import { Amarre, AsignacionAmarre, AsignacionEmpleado, Embarcacion } from '../../models/index.js';
import { buscar } from '../../utils/crud.js';
import { porQueNoEntra } from '../../utils/encaje.js';
import { ErrorHttp } from '../../utils/ErrorHttp.js';
import { enTexto, hoy } from '../../utils/fechas.js';

const SIN_BARCO = 'No encontramos ese barco';
const conZona = { path: 'amarre', populate: 'zona' };
const codigo = ({ zona, numero }) => `${zona.letra}-${numero}`;
const esDeOtro = (amarre, barco) => Boolean(amarre.propietario) && !barco.socio.equals(amarre.propietario._id);

function exigirFechaPosible(fecha) {
  if (fecha > hoy()) throw new ErrorHttp(409, 'La fecha no puede ser posterior a hoy.');
}

// Un empleado solo tiene a cargo barcos amarrados en su zona. Devuelve quiénes dejaron de atenderlo.
async function quitarDeEmpleados(idBarco, zonaActual, session) {
  const filtro = { embarcaciones: idBarco, zona: { $ne: zonaActual } };
  const asignaciones = await AsignacionEmpleado.find(filtro).session(session).populate('empleado', 'nombre');
  await AsignacionEmpleado.updateMany(filtro, { $pull: { embarcaciones: idBarco } }, { session });
  return asignaciones.map(({ empleado }) => empleado.nombre).sort();
}

// Los barcos activos, dónde está cada uno, dónde estuvo antes y quién lo atiende.
export async function listar(req, res) {
  const [barcos, asignaciones, aCargo] = await Promise.all([
    Embarcacion.find({ activo: true }).sort('nombre').populate('socio', 'nombre'),
    AsignacionAmarre.find().sort('-fechaAsignacion -_id').populate(conZona),
    AsignacionEmpleado.find().populate('empleado', 'nombre'),
  ]);
  const porBarco = Map.groupBy(asignaciones, ({ embarcacion }) => String(embarcacion));

  res.json(
    barcos.map(({ _id, id, nombre, matricula, tipo, manga, calado, socio }) => {
      const suyas = (porBarco.get(id) ?? []).map((a) => ({
        _id: a._id,
        codigo: codigo(a.amarre),
        zona: a.amarre.zona._id,
        desde: a.fechaAsignacion,
        hasta: a.fechaFin,
        activa: a.activa,
      }));
      return {
        _id,
        nombre,
        matricula,
        tipo,
        manga,
        calado,
        socio,
        actual: suyas.find(({ activa }) => activa) ?? null,
        historial: suyas,
        empleados: aCargo
          .filter(({ embarcaciones }) => embarcaciones.some((barco) => barco.equals(_id)))
          .map(({ empleado }) => empleado.nombre)
          .sort(),
      };
    }),
  );
}

// Los amarres desocupados donde el barco entra.
export async function listarLibres(req, res) {
  const barco = await buscar(Embarcacion, req.params.id, SIN_BARCO);
  const ocupados = await AsignacionAmarre.find({ activa: true }).distinct('amarre');
  const libres = await Amarre.find({ _id: { $nin: ocupados } })
    .populate('zona')
    .populate('propietario', 'nombre');
  res.json(
    libres
      .filter(({ zona }) => !porQueNoEntra(barco, zona))
      .sort((a, b) => a.zona.letra.localeCompare(b.zona.letra) || a.numero - b.numero)
      .map((amarre) => ({
        _id: amarre._id,
        codigo: codigo(amarre),
        propietario: amarre.propietario?.nombre ?? null,
        esDeOtro: esDeOtro(amarre, barco),
      })),
  );
}

// Asigna un amarre o muda el barco. Toca varias colecciones: se guarda todo o no se guarda nada.
export async function asignar(req, res) {
  const { embarcacion, amarre: destino, fechaAsignacion, autorizado } = req.body ?? {};
  const nueva = new AsignacionAmarre({ embarcacion, amarre: destino, fechaAsignacion });
  await nueva.validate();
  const fecha = nueva.fechaAsignacion;
  exigirFechaPosible(fecha);

  const resultado = await mongoose.connection.transaction(async (session) => {
    const barco = await buscar(Embarcacion, nueva.embarcacion, SIN_BARCO, session);
    if (!barco.activo) throw new ErrorHttp(409, `${barco.nombre} está dado de baja.`);

    const amarre = await buscar(Amarre, nueva.amarre, 'No encontramos ese amarre', session);
    await amarre.populate([{ path: 'zona' }, { path: 'propietario', select: 'nombre' }]);
    const lugar = codigo(amarre);

    const enElAmarre = await AsignacionAmarre.findOne({ amarre, activa: true })
      .session(session)
      .populate('embarcacion', 'nombre');
    if (enElAmarre) {
      throw new ErrorHttp(409, `El amarre ${lugar} ya está ocupado por ${enElAmarre.embarcacion.nombre}.`);
    }
    const motivo = porQueNoEntra(barco, amarre.zona);
    if (motivo) throw new ErrorHttp(409, `No entra en ${lugar}: ${motivo}.`);
    if (esDeOtro(amarre, barco) && autorizado !== true) {
      throw new ErrorHttp(409, `${lugar} es de ${amarre.propietario.nombre}. Confirmá que lo autoriza.`);
    }

    // Ni el barco ni el amarre pueden tener dos asignaciones en las mismas fechas.
    const ultimaDelAmarre = await AsignacionAmarre.findOne({ amarre }).session(session).sort('-fechaFin');
    if (ultimaDelAmarre && fecha < ultimaDelAmarre.fechaFin) {
      throw new ErrorHttp(409, `${lugar} estuvo ocupado hasta el ${enTexto(ultimaDelAmarre.fechaFin)}. Elegí esa fecha o una posterior.`);
    }
    const ultimaDelBarco = await AsignacionAmarre.findOne({ embarcacion: barco })
      .session(session)
      .sort('-activa -fechaFin');
    const desdeCuando = ultimaDelBarco && (ultimaDelBarco.fechaFin ?? ultimaDelBarco.fechaAsignacion);
    if (desdeCuando && fecha < desdeCuando) {
      throw new ErrorHttp(409, `El último movimiento de ${barco.nombre} es del ${enTexto(desdeCuando)}. Elegí esa fecha o una posterior.`);
    }

    if (ultimaDelBarco?.activa) {
      ultimaDelBarco.set({ activa: false, fechaFin: fecha });
      await ultimaDelBarco.save({ session });
    }
    await nueva.save({ session });
    return {
      codigo: lugar,
      dejaronDeAtenderlo: await quitarDeEmpleados(barco._id, amarre.zona._id, session),
    };
  });
  res.status(201).json(resultado);
}

export async function liberar(req, res) {
  const resultado = await mongoose.connection.transaction(async (session) => {
    const asignacion = await buscar(AsignacionAmarre, req.params.id, 'No encontramos esa asignación', session);
    await asignacion.populate(conZona);
    const lugar = codigo(asignacion.amarre);
    if (!asignacion.activa) throw new ErrorHttp(409, `El amarre ${lugar} ya se había liberado.`);

    asignacion.set({ activa: false, fechaFin: req.body?.fechaFin });
    await asignacion.validate();
    exigirFechaPosible(asignacion.fechaFin);
    await asignacion.save({ session });
    return {
      codigo: lugar,
      dejaronDeAtenderlo: await quitarDeEmpleados(asignacion.embarcacion, null, session),
    };
  });
  res.json(resultado);
}
