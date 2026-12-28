// Prueba la API completa por HTTP. Usa la misma base aparte que las otras pruebas.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import { conectarBase } from '../src/config/db.js';
import * as modelos from '../src/models/index.js';
import { hashearClave } from '../src/utils/claves.js';

process.env.JWT_SECRET = randomBytes(32).toString('hex');
const { default: app } = await import('../src/app.js');

const { Amarre, AsignacionAmarre, Embarcacion, Empleado, Socio, Usuario, Zona } = modelos;
const CLAVE = 'clave-de-prueba';
const passwordHash = await hashearClave(CLAVE);

let servidor, base;

async function pedir(ruta, { metodo = 'GET', datos, cookie } = {}) {
  const respuesta = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: datos && JSON.stringify(datos),
  });
  const texto = await respuesta.text();
  return {
    estado: respuesta.status,
    cuerpo: texto ? JSON.parse(texto) : null,
    galleta: respuesta.headers.getSetCookie()[0],
  };
}

const ingresar = (email, clave = CLAVE) =>
  pedir('/auth/login', { metodo: 'POST', datos: { email, clave } });

async function sesionDe(email, clave) {
  const { galleta } = await ingresar(email, clave);
  return galleta.split(';')[0];
}

before(async () => {
  await conectarBase(process.env.MONGODB_URI, { dbName: 'club_nautico_test' });
  await new Promise((listo) => (servidor = app.listen(0, '127.0.0.1', listo)));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

beforeEach(async () => {
  for (const modelo of Object.values(modelos)) await modelo.deleteMany();
  const persona = { nombre: 'Ana', direccion: 'Calle 1', telefono: '123' };
  const socio = await Socio.create({ ...persona, dni: '20111222', fechaIngreso: '2020-01-01' });
  const empleado = await Empleado.create({ ...persona, nombre: 'Elena', codigo: 'E-1', especialidad: 'Marinería' });
  await Usuario.create([
    { email: 'admin@club.test', rol: 'admin', passwordHash },
    { email: 'socio@club.test', rol: 'socio', socio, passwordHash },
    { email: 'empleado@club.test', rol: 'empleado', empleado, passwordHash },
    { email: 'baja@club.test', rol: 'admin', activo: false, passwordHash },
  ]);
});

after(async () => {
  servidor.closeAllConnections();
  servidor.close();
  if (mongoose.connection.name === 'club_nautico_test') await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('ingresa, reconoce la sesión y nunca devuelve la clave', async () => {
  const { estado, cuerpo, galleta } = await ingresar(' SOCIO@club.test ');
  assert.equal(estado, 200);
  assert.deepEqual(cuerpo, { email: 'socio@club.test', rol: 'socio', nombre: 'Ana' });
  assert.match(galleta, /HttpOnly/);
  assert.match(galleta, /SameSite=Strict/);

  const yo = await pedir('/auth/me', { cookie: galleta.split(';')[0] });
  assert.deepEqual(yo.cuerpo, cuerpo);
});

test('rechaza claves incorrectas, cuentas inexistentes o de baja con el mismo mensaje', async () => {
  const intentos = [
    await ingresar('socio@club.test', 'otra-clave'),
    await ingresar('nadie@club.test'),
    await ingresar('baja@club.test'),
  ];
  for (const { estado, cuerpo } of intentos) {
    assert.equal(estado, 401);
    assert.equal(cuerpo.mensaje, 'El correo o la clave no son correctos');
  }
  assert.equal((await ingresar({ $ne: null })).estado, 400);
});

test('cada rol entra solo a su área', async () => {
  const rutas = { admin: '/admin/resumen', socio: '/socio/perfil', empleado: '/empleado/perfil' };

  for (const rol of Object.keys(rutas)) {
    const cookie = await sesionDe(`${rol}@club.test`);
    for (const [area, ruta] of Object.entries(rutas)) {
      const { estado } = await pedir(ruta, { cookie });
      assert.equal(estado, area === rol ? 200 : 403, `${rol} en ${ruta}`);
    }
  }
  for (const ruta of Object.values(rutas)) {
    assert.equal((await pedir(ruta)).estado, 401);
    assert.equal((await pedir(ruta, { cookie: 'sesion=inventada' })).estado, 401);
  }
});

test('el socio ve sus barcos y amarres, y nada de los demás', async () => {
  const socio = await Socio.findOne();
  const otro = await Socio.create({
    dni: '30999888', nombre: 'Otro', direccion: 'Calle 9', telefono: '9', fechaIngreso: '2020-01-01',
  });
  const zona = await Zona.create({ letra: 'A', tipoBarco: 'velero', profundidad: 3, anchoAmarres: 4 });
  const amarre = (numero, propietario) =>
    Amarre.create({ zona, numero, propietario, fechaCompra: propietario && '2021-05-05' });
  const barco = (nombre, titular, cambios) =>
    Embarcacion.create({
      matricula: nombre, nombre, tipo: 'velero', eslora: 9, manga: 3, calado: 1, socio: titular, ...cambios,
    });
  const asignar = (embarcacion, destino, cambios) =>
    AsignacionAmarre.create({ embarcacion, amarre: destino, fechaAsignacion: '2024-01-01', ...cambios });

  const [propio, ajeno, alquilado, libre] = await Promise.all([
    amarre(1, socio), amarre(2, otro), amarre(3, socio), amarre(4, socio),
  ]);
  const [a, b, visita] = await Promise.all([
    barco('A', socio), barco('B', socio), barco('Visita', otro), barco('C', socio), barco('D', socio, { activo: false }),
  ]);
  await asignar(a, libre, { activa: false, fechaFin: '2024-01-01', fechaAsignacion: '2023-01-01' });
  await asignar(a, propio);
  await asignar(b, ajeno);
  await asignar(visita, alquilado);

  const { cuerpo } = await pedir('/socio/perfil', { cookie: await sesionDe('socio@club.test') });
  assert.equal(cuerpo.nombre, 'Ana');
  assert.deepEqual(
    cuerpo.barcos.map(({ nombre, amarre }) => [nombre, amarre?.codigo, Boolean(amarre?.fechaCompra)]),
    [['A', 'A-1', true], ['B', 'A-2', false], ['C', undefined, false]],
  );
  assert.deepEqual(
    cuerpo.otrosAmarres.map(({ codigo, ocupado }) => [codigo, ocupado]).sort(),
    [['A-3', true], ['A-4', false]],
  );
  assert.ok(!JSON.stringify(cuerpo).includes(otro.id));
  assert.ok(!JSON.stringify(cuerpo).includes('Visita'));

  const plano = await pedir('/socio/plano', { cookie: await sesionDe('socio@club.test') });
  assert.deepEqual(plano.cuerpo, {
    zonas: [{ letra: 'A', tipoBarco: 'velero', amarres: [1, 2, 3, 4] }],
  });
});

test('una cuenta dada de baja pierde la sesión en el momento', async () => {
  const cookie = await sesionDe('socio@club.test');
  await Usuario.updateOne({ email: 'socio@club.test' }, { activo: false });
  assert.equal((await pedir('/socio/perfil', { cookie })).estado, 401);
});

test('al cambiar la clave se cierran las otras sesiones', async () => {
  const cambiar = (cookie, actual, nueva) =>
    pedir('/auth/clave', { metodo: 'PATCH', cookie, datos: { actual, nueva } });
  const otra = await sesionDe('socio@club.test');
  const esta = await sesionDe('socio@club.test');

  assert.equal((await cambiar(esta, 'incorrecta', 'clave-nueva')).estado, 400);
  assert.equal((await cambiar(esta, CLAVE, 'corta')).estado, 400);

  const { estado, galleta } = await cambiar(esta, CLAVE, 'clave-nueva');
  assert.equal(estado, 204);
  assert.equal((await pedir('/auth/me', { cookie: galleta.split(';')[0] })).estado, 200);
  assert.equal((await pedir('/auth/me', { cookie: otra })).estado, 401);
  assert.equal((await ingresar('socio@club.test', 'clave-nueva')).estado, 200);
});

test('el resumen cuenta solo las asignaciones activas', async () => {
  const socio = await Socio.findOne();
  const zona = await Zona.create({ letra: 'A', tipoBarco: 'velero', profundidad: 3, anchoAmarres: 4 });
  await Zona.create({ letra: 'B', tipoBarco: 'lancha', profundidad: 2, anchoAmarres: 3 });
  const amarre = await Amarre.create({ zona, numero: 1 });
  const vacio = await Amarre.create({ zona, numero: 2 });
  const embarcacion = await Embarcacion.create({
    matricula: 'M-1', nombre: 'Barco', tipo: 'velero', eslora: 9, manga: 3, calado: 1, socio,
  });
  await AsignacionAmarre.create({ embarcacion, amarre, fechaAsignacion: '2024-01-01' });
  await AsignacionAmarre.create({
    embarcacion, amarre: vacio, fechaAsignacion: '2023-01-01', fechaFin: '2024-01-01', activa: false,
  });

  const { cuerpo } = await pedir('/admin/resumen', { cookie: await sesionDe('admin@club.test') });
  assert.deepEqual(
    cuerpo.zonas.map(({ letra, amarres, ocupados }) => [letra, amarres, ocupados]),
    [['A', 2, 1], ['B', 0, 0]],
  );
});

// Va última: después de esto, el límite bloquea los ingresos que siguen.
test('frena los intentos repetidos', async () => {
  let ultimo;
  for (let i = 0; i < 11; i++) ultimo = await ingresar('socio@club.test', 'otra-clave');
  assert.equal(ultimo.estado, 429);
  assert.match(ultimo.cuerpo.mensaje, /demasiados intentos/);
});
