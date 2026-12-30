// Prueba lo que consultan el socio y el empleado, y que no vean nada de los demás.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, beforeEach, describe, test } from 'node:test';
import mongoose from 'mongoose';
import { conectarBase } from '../src/config/db.js';
import * as modelos from '../src/models/index.js';
import { hashearClave } from '../src/utils/claves.js';

process.env.JWT_SECRET = randomBytes(32).toString('hex');
const { default: app } = await import('../src/app.js');

const { Amarre, AsignacionAmarre, AsignacionEmpleado, Embarcacion, Empleado, Socio, Usuario, Zona } =
  modelos;
const passwordHash = await hashearClave('clave-de-prueba');

let servidor, base, comoAna, comoElena;
let ana, bruno, elena, fabian, zonaA, zonaB, zonaC;

async function ingresar(email) {
  const respuesta = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, clave: 'clave-de-prueba' }),
  });
  return respuesta.headers.getSetCookie()[0].split(';')[0];
}
async function ver(ruta, cookie, metodo = 'GET') {
  const respuesta = await fetch(base + ruta, { method: metodo, headers: { Cookie: cookie } });
  return { estado: respuesta.status, cuerpo: await respuesta.json() };
}

before(async () => {
  await conectarBase(process.env.MONGODB_URI, { dbName: 'club_nautico_test' });
  await new Promise((listo) => (servidor = app.listen(0, '127.0.0.1', listo)));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});
beforeEach(async () => {
  for (const modelo of Object.values(modelos)) await modelo.deleteMany();
  const persona = {
    direccion: 'Dirección privada', telefono: '555-privado', fechaIngreso: '2020-01-01', especialidad: 'Marinería',
  };
  ana = await Socio.create({ ...persona, dni: '20111222', nombre: 'Ana' });
  bruno = await Socio.create({ ...persona, dni: '25333444', nombre: 'Bruno' });
  elena = await Empleado.create({ ...persona, codigo: 'E-1', nombre: 'Elena' });
  fabian = await Empleado.create({ ...persona, codigo: 'E-2', nombre: 'Fabián' });
  await Usuario.create([
    { email: 'ana@club.test', rol: 'socio', socio: ana, passwordHash },
    { email: 'elena@club.test', rol: 'empleado', empleado: elena, passwordHash },
  ]);

  const zona = (letra) => Zona.create({ letra, tipoBarco: 'velero', profundidad: 3, anchoAmarres: 4 });
  zonaA = await zona('A');
  zonaB = await zona('B');
  zonaC = await zona('C');
  const compra = (propietario) => ({ propietario, fechaCompra: '2022-01-01' });
  const a1 = await Amarre.create({ zona: zonaA, numero: 1, mantenimiento: true, ...compra(ana) });
  const a2 = await Amarre.create({ zona: zonaA, numero: 2, ...compra(ana) });
  const a10 = await Amarre.create({ zona: zonaA, numero: 10, lecturaAgua: 7, ...compra(ana) });
  const b1 = await Amarre.create({ zona: zonaB, numero: 1, ...compra(bruno) });
  const c1 = await Amarre.create({ zona: zonaC, numero: 1 });

  const barco = (nombre, socio, cambios) =>
    Embarcacion.create({
      matricula: nombre, nombre, tipo: 'velero', eslora: 9, manga: 3, calado: 1, socio, ...cambios,
    });
  const ceibo = await barco('Ceibo', ana);
  await barco('Delta', ana);
  await barco('Hundido', ana, { activo: false });
  const pampero = await barco('Pampero', bruno);
  const zorzal = await barco('Zorzal', bruno);

  const asignar = (embarcacion, amarre, fechaAsignacion, fechaFin) =>
    AsignacionAmarre.create({ embarcacion, amarre, fechaAsignacion, fechaFin, activa: !fechaFin });
  await asignar(ceibo, b1, '2020-01-01', '2021-01-01');
  await asignar(ceibo, c1, '2021-01-01', '2022-01-01');
  await asignar(ceibo, a1, '2022-01-01');
  await asignar(pampero, a2, '2023-01-01');
  await asignar(zorzal, c1, '2023-01-01');

  await AsignacionEmpleado.create([
    { empleado: elena, zona: zonaA, embarcaciones: [pampero] },
    { empleado: elena, zona: zonaB },
    { empleado: fabian, zona: zonaA, embarcaciones: [ceibo] },
    { empleado: fabian, zona: zonaC, embarcaciones: [zorzal] },
  ]);
  comoAna = await ingresar('ana@club.test');
  comoElena = await ingresar('elena@club.test');
});
after(async () => {
  servidor.closeAllConnections();
  servidor.close();
  if (mongoose.connection.name === 'club_nautico_test') await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('socio', () => {
  test('ve sus barcos activos, dónde están y dónde estuvieron', async () => {
    const { cuerpo } = await ver('/socio/embarcaciones', comoAna);
    assert.deepEqual(
      cuerpo.map(({ nombre, amarre, anteriores }) => [nombre, amarre?.codigo, anteriores.map((a) => a.codigo)]),
      [['Ceibo', 'A-1', ['C-1', 'B-1']], ['Delta', undefined, []]],
    );
  });

  test('ve los amarres que compró, sin saber qué barco ajeno los ocupa', async () => {
    const { cuerpo } = await ver('/socio/amarres', comoAna);
    assert.deepEqual(
      cuerpo.map(({ codigo, barcoPropio, ocupado, lecturaAgua }) => [codigo, barcoPropio, ocupado, lecturaAgua]),
      [['A-1', 'Ceibo', true, 0], ['A-2', null, true, 0], ['A-10', null, false, 7]],
    );
  });

  test('ve la ocupación de las zonas, y en ninguna consulta hay datos de otros socios', async () => {
    const { cuerpo } = await ver('/socio/zonas', comoAna);
    assert.deepEqual(
      cuerpo.map(({ letra, amarres, ocupados }) => [letra, amarres, ocupados]),
      [['A', 3, 2], ['B', 1, 0], ['C', 1, 1]],
    );
    for (const ruta of ['perfil', 'embarcaciones', 'amarres', 'zonas']) {
      const texto = JSON.stringify((await ver(`/socio/${ruta}`, comoAna)).cuerpo);
      assert.doesNotMatch(texto, /Bruno|Pampero|Zorzal/, ruta);
      assert.ok(!texto.includes(bruno.id), ruta);
    }
  });
});

describe('empleado', () => {
  test('ve solo sus zonas y cuántos barcos tiene a cargo en cada una', async () => {
    const { cuerpo } = await ver('/empleado/zonas', comoElena);
    assert.deepEqual(
      cuerpo.map(({ letra, aCargo, ocupados, amarres }) => [letra, aCargo, ocupados, amarres]),
      [['A', 1, 2, 3], ['B', 0, 0, 1]],
    );
  });

  test('en una zona suya ve todos los amarres y cuáles atiende', async () => {
    const { cuerpo } = await ver(`/empleado/zonas/${zonaA.id}`, comoElena);
    assert.deepEqual(
      cuerpo.amarres.map(({ codigo, barco, aCargo, mantenimiento }) => [codigo, barco, aCargo, mantenimiento]),
      [['A-1', 'Ceibo', false, true], ['A-2', 'Pampero', true, false], ['A-10', null, false, false]],
    );
  });

  test('no puede abrir la zona de otro empleado', async () => {
    for (const id of [zonaC.id, '64b000000000000000000000', 'cualquiera']) {
      assert.equal((await ver(`/empleado/zonas/${id}`, comoElena)).estado, 404);
    }
  });

  test('ve los barcos que atiende y, del titular, solo el nombre', async () => {
    const { cuerpo } = await ver('/empleado/embarcaciones', comoElena);
    assert.deepEqual(cuerpo.map(({ nombre, amarre, titular }) => [nombre, amarre, titular]), [
      ['Pampero', 'A-2', 'Bruno'],
    ]);
    assert.doesNotMatch(JSON.stringify(cuerpo), /privad|25333444/);
  });
});

test('ninguno de los dos entra al área del otro ni puede escribir', async () => {
  const delSocio = ['/socio/perfil', '/socio/embarcaciones', '/socio/amarres', '/socio/zonas'];
  const delEmpleado = ['/empleado/perfil', '/empleado/zonas', `/empleado/zonas/${zonaA.id}`, '/empleado/embarcaciones'];
  for (const [propias, ajenas, cookie] of [
    [delSocio, delEmpleado, comoAna],
    [delEmpleado, delSocio, comoElena],
  ]) {
    for (const ruta of ajenas) assert.equal((await ver(ruta, cookie)).estado, 403, ruta);
    for (const ruta of propias) {
      assert.equal((await ver(ruta, cookie)).estado, 200, ruta);
      for (const metodo of ['POST', 'PATCH', 'DELETE']) {
        assert.equal((await ver(ruta, cookie, metodo)).estado, 404, `${metodo} ${ruta}`);
      }
    }
    assert.equal((await ver('/admin/asignaciones-amarre', cookie)).estado, 403);
    assert.equal((await ver('/admin/asignaciones-amarre', cookie, 'POST')).estado, 403);
  }
});
