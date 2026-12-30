// Prueba las asignaciones por HTTP: amarres de los barcos y barcos a cargo de los empleados.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, beforeEach, describe, test } from 'node:test';
import mongoose from 'mongoose';
import { conectarBase } from '../src/config/db.js';
import * as modelos from '../src/models/index.js';
import { hashearClave } from '../src/utils/claves.js';
import { hoy } from '../src/utils/fechas.js';

process.env.JWT_SECRET = randomBytes(32).toString('hex');
const { default: app } = await import('../src/app.js');

const { Amarre, AsignacionAmarre, AsignacionEmpleado, Embarcacion, Empleado, Socio, Usuario, Zona } =
  modelos;
const passwordHash = await hashearClave('clave-de-prueba');

let servidor, base, cookie;
let ana, bruno, zonaA, zonaB, a1, a2, a3, b1, velero, otroVelero, lancha, elena, fabian;

async function pedir(metodo, ruta, datos) {
  const respuesta = await fetch(`${base}/admin/${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: datos && JSON.stringify(datos),
  });
  const texto = await respuesta.text();
  return { estado: respuesta.status, cuerpo: texto ? JSON.parse(texto) : null };
}
const asignar = (barco, amarre, fechaAsignacion = '2024-01-01', otros) =>
  pedir('POST', 'asignaciones-amarre', { embarcacion: barco.id, amarre: amarre.id, fechaAsignacion, ...otros });
const activaDe = (barco) => AsignacionAmarre.findOne({ embarcacion: barco, activa: true });
const liberar = async (barco, fechaFin) =>
  pedir('POST', `asignaciones-amarre/${(await activaDe(barco)).id}/liberar`, { fechaFin });
const barcosDe = async (empleado, zona) =>
  (await AsignacionEmpleado.findOne({ empleado, zona })).embarcaciones.map(String);
const rechaza = ({ estado, cuerpo }, motivo) => {
  assert.equal(estado, 409, JSON.stringify(cuerpo));
  assert.match(cuerpo.mensaje, motivo);
};

before(async () => {
  await conectarBase(process.env.MONGODB_URI, { dbName: 'club_nautico_test' });
  await new Promise((listo) => (servidor = app.listen(0, '127.0.0.1', listo)));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});
beforeEach(async () => {
  for (const modelo of Object.values(modelos)) await modelo.deleteMany();
  await Usuario.create({ email: 'admin@club.test', rol: 'admin', passwordHash });
  const ingreso = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@club.test', clave: 'clave-de-prueba' }),
  });
  cookie = ingreso.headers.getSetCookie()[0].split(';')[0];

  const persona = { direccion: 'Calle 1', telefono: '1', fechaIngreso: '2020-01-01', especialidad: 'Marinería' };
  ana = await Socio.create({ ...persona, dni: '20111222', nombre: 'Ana' });
  bruno = await Socio.create({ ...persona, dni: '25333444', nombre: 'Bruno' });
  elena = await Empleado.create({ ...persona, codigo: 'E-1', nombre: 'Elena' });
  fabian = await Empleado.create({ ...persona, codigo: 'E-2', nombre: 'Fabián' });
  // Las dos zonas son de veleros para poder mudar un barco de una a otra.
  zonaA = await Zona.create({ letra: 'A', tipoBarco: 'velero', profundidad: 3, anchoAmarres: 4 });
  zonaB = await Zona.create({ letra: 'B', tipoBarco: 'velero', profundidad: 2, anchoAmarres: 3.5 });
  a1 = await Amarre.create({ zona: zonaA, numero: 1 });
  a2 = await Amarre.create({ zona: zonaA, numero: 2 });
  a3 = await Amarre.create({ zona: zonaA, numero: 3, propietario: bruno, fechaCompra: '2022-01-01' });
  b1 = await Amarre.create({ zona: zonaB, numero: 1 });
  const medidas = { eslora: 9, manga: 3, calado: 1.5, socio: ana };
  velero = await Embarcacion.create({ ...medidas, matricula: 'M-1', nombre: 'Sudestada', tipo: 'velero' });
  otroVelero = await Embarcacion.create({ ...medidas, matricula: 'M-2', nombre: 'Pampero', tipo: 'velero', calado: 2.5 });
  lancha = await Embarcacion.create({ ...medidas, matricula: 'M-3', nombre: 'Gaviota', tipo: 'lancha' });
});
after(async () => {
  servidor.closeAllConnections();
  servidor.close();
  if (mongoose.connection.name === 'club_nautico_test') await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('asignar y mudar', () => {
  test('mudar cierra la asignación anterior y deja el historial', async () => {
    assert.equal((await asignar(velero, a1)).estado, 201);
    assert.equal((await asignar(velero, a2, '2024-06-01')).cuerpo.codigo, 'A-2');

    const { cuerpo } = await pedir('GET', 'asignaciones-amarre');
    const barco = cuerpo.find(({ nombre }) => nombre === 'Sudestada');
    assert.equal(barco.actual.codigo, 'A-2');
    assert.deepEqual(
      barco.historial.map(({ codigo, desde, hasta }) => [codigo, desde.slice(0, 10), hasta?.slice(0, 10)]),
      [['A-2', '2024-06-01', undefined], ['A-1', '2024-01-01', '2024-06-01']],
    );
    // El amarre que dejó queda disponible.
    assert.equal((await asignar(otroVelero, a1, '2024-06-01')).estado, 201);
  });

  test('al cambiar de zona lo pierden los empleados de la zona vieja, y solo ese barco', async () => {
    await asignar(velero, a1);
    await asignar(otroVelero, a2);
    await AsignacionEmpleado.create([
      { empleado: elena, zona: zonaA, embarcaciones: [velero, otroVelero] },
      { empleado: fabian, zona: zonaA, embarcaciones: [velero] },
    ]);

    const { cuerpo } = await asignar(velero, b1, '2024-06-01');
    assert.deepEqual(cuerpo.dejaronDeAtenderlo, ['Elena', 'Fabián']);
    assert.deepEqual(await barcosDe(elena, zonaA), [otroVelero.id]);
    assert.deepEqual(await barcosDe(fabian, zonaA), []);
  });

  test('dentro de la misma zona los empleados lo siguen atendiendo', async () => {
    await asignar(velero, a1);
    await AsignacionEmpleado.create({ empleado: elena, zona: zonaA, embarcaciones: [velero] });
    assert.deepEqual((await asignar(velero, a2, '2024-06-01')).cuerpo.dejaronDeAtenderlo, []);
    assert.deepEqual(await barcosDe(elena, zonaA), [velero.id]);
  });

  test('un fallo en el último paso no deja nada guardado', async (t) => {
    await asignar(velero, a1);
    await AsignacionEmpleado.create({ empleado: elena, zona: zonaA, embarcaciones: [velero] });
    t.mock.method(console, 'error', () => {});
    t.mock.method(AsignacionEmpleado, 'updateMany', () => Promise.reject(new Error('falla a propósito')));

    assert.equal((await asignar(velero, b1, '2024-06-01')).estado, 500);
    assert.equal(await AsignacionAmarre.countDocuments(), 1);
    assert.equal(String((await activaDe(velero)).amarre), a1.id);
    assert.deepEqual(await barcosDe(elena, zonaA), [velero.id]);

    assert.equal((await liberar(velero, '2024-06-01')).estado, 500);
    assert.ok(await activaDe(velero));
  });

  test('dos pedidos a la vez por el mismo amarre: entra uno solo', async () => {
    const respuestas = await Promise.all([asignar(velero, a1), asignar(otroVelero, a1)]);
    assert.deepEqual(respuestas.map(({ estado }) => estado).sort(), [201, 409]);
    assert.equal(await AsignacionAmarre.countDocuments({ amarre: a1, activa: true }), 1);
  });

  test('se rechaza con el motivo si no entra, está ocupado o el barco está de baja', async () => {
    rechaza(await asignar(lancha, a1), /es para barcos de tipo velero/);
    rechaza(await asignar(otroVelero, b1), /2,5 m de calado/);
    await asignar(velero, a1);
    rechaza(await asignar(otroVelero, a1, '2024-06-01'), /ocupado por Sudestada/);
    await otroVelero.set({ activo: false }).save();
    rechaza(await asignar(otroVelero, a2), /dado de baja/);
    assert.equal(await AsignacionAmarre.countDocuments(), 1);
  });

  test('el amarre de otro socio necesita confirmación; el propio, no', async () => {
    rechaza(await asignar(velero, a3), /A-3 es de Bruno/);
    assert.equal((await asignar(velero, a3, '2024-01-01', { autorizado: true })).estado, 201);

    const propio = await Amarre.create({ zona: zonaA, numero: 4, propietario: ana, fechaCompra: '2022-01-01' });
    assert.equal((await asignar(otroVelero, propio)).estado, 201);
  });

  test('las fechas no se superponen ni son futuras', async () => {
    const manana = new Date(hoy().getTime() + 24 * 60 * 60 * 1000).toISOString();
    rechaza(await asignar(velero, a1, manana), /posterior a hoy/);
    assert.equal((await asignar(velero, a1, hoy().toISOString())).estado, 201);
    await AsignacionAmarre.deleteMany();

    await asignar(velero, a1, '2024-01-01');
    rechaza(await asignar(velero, a2, '2023-12-31'), /último movimiento de Sudestada es del 1\/1\/2024/);
    await liberar(velero, '2024-06-01');
    rechaza(await asignar(otroVelero, a1, '2024-05-31'), /estuvo ocupado hasta el 1\/6\/2024/);
    rechaza(await asignar(velero, a2, '2024-05-31'), /último movimiento/);
    assert.equal((await asignar(velero, a2, '2024-06-01')).estado, 201);
    // Mudarse dos veces el mismo día también vale.
    assert.equal((await asignar(velero, a1, '2024-06-01')).estado, 201);
    assert.equal((await asignar(velero, b1, '2024-06-01')).estado, 201);
    rechaza(await asignar(velero, a2, '2024-05-31'), /ocupado hasta|último movimiento/);
  });

  test('faltan datos o no existen', async () => {
    const { estado, cuerpo } = await pedir('POST', 'asignaciones-amarre', {});
    assert.equal(estado, 400);
    assert.deepEqual(Object.keys(cuerpo.campos).sort(), ['amarre', 'embarcacion', 'fechaAsignacion']);
    assert.equal((await asignar(ana, a1)).estado, 404);
  });

  test('los amarres libres son solo los que le sirven al barco', async () => {
    await asignar(velero, a1);
    const libres = async (barco) => (await pedir('GET', `asignaciones-amarre/libres/${barco.id}`)).cuerpo;
    assert.deepEqual(
      (await libres(velero)).map(({ codigo, propietario, esDeOtro }) => [codigo, propietario, esDeOtro]),
      [['A-2', null, false], ['A-3', 'Bruno', true], ['B-1', null, false]],
    );
    assert.deepEqual((await libres(otroVelero)).map(({ codigo }) => codigo), ['A-2', 'A-3']);
    assert.deepEqual(await libres(lancha), []);
  });
});

test('liberar deja libre el amarre, saca al barco de los empleados y no se repite', async () => {
  await asignar(velero, a1);
  await AsignacionEmpleado.create({ empleado: elena, zona: zonaA, embarcaciones: [velero] });
  const { id } = await activaDe(velero);

  assert.ok((await liberar(velero, null)).cuerpo.campos.fechaFin);
  assert.ok((await liberar(velero, '2023-01-01')).cuerpo.campos.fechaFin);
  const { estado, cuerpo } = await liberar(velero, '2024-06-01');
  assert.deepEqual([estado, cuerpo.codigo, cuerpo.dejaronDeAtenderlo], [200, 'A-1', ['Elena']]);
  assert.deepEqual(await barcosDe(elena, zonaA), []);
  rechaza(await pedir('POST', `asignaciones-amarre/${id}/liberar`, { fechaFin: '2024-07-01' }), /ya se había liberado/);
  assert.equal((await pedir('DELETE', `embarcaciones/${velero.id}`)).estado, 204);
});

test('a un empleado se le eligen solo barcos amarrados en su zona', async () => {
  await asignar(velero, a1);
  await asignar(otroVelero, a2);
  const datos = { empleado: elena.id, zona: zonaA.id, embarcaciones: [velero.id] };

  rechaza(await pedir('POST', 'asignaciones-empleado', { ...datos, zona: zonaB.id }), /no está amarrado en esa zona/);
  rechaza(await pedir('POST', 'asignaciones-empleado', { ...datos, embarcaciones: [lancha.id] }), /no está amarrado/);
  const creada = await pedir('POST', 'asignaciones-empleado', datos);
  assert.equal(creada.estado, 201);
  rechaza(await pedir('POST', 'asignaciones-empleado', datos), /ya tiene esa zona/);

  const ruta = `asignaciones-empleado/${creada.cuerpo._id}`;
  const repetido = await pedir('PATCH', ruta, { embarcaciones: [velero.id, velero.id] });
  assert.ok(repetido.cuerpo.campos.embarcaciones);
  await pedir('PATCH', ruta, { embarcaciones: [velero.id, otroVelero.id], zona: zonaB.id });

  const [enLista] = (await pedir('GET', 'asignaciones-empleado')).cuerpo;
  assert.deepEqual(enLista.embarcaciones.map(({ nombre }) => nombre), ['Pampero', 'Sudestada']);
  assert.deepEqual([enLista.empleado.nombre, enLista.zona.letra, enLista.cantidadBarcos], ['Elena', 'A', 2]);

  assert.equal((await pedir('DELETE', ruta)).estado, 204);
  await pedir('DELETE', `empleados/${elena.id}`);
  rechaza(await pedir('POST', 'asignaciones-empleado', datos), /activo/);
});
