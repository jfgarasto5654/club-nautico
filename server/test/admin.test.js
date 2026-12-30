// Prueba la carga de datos del administrador por HTTP. Usa la misma base aparte que las otras.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, beforeEach, describe, test } from 'node:test';
import mongoose from 'mongoose';
import { conectarBase } from '../src/config/db.js';
import * as modelos from '../src/models/index.js';
import { hashearClave } from '../src/utils/claves.js';

process.env.JWT_SECRET = randomBytes(32).toString('hex');
const { default: app } = await import('../src/app.js');

const { AsignacionAmarre, AsignacionEmpleado, Usuario } = modelos;
const passwordHash = await hashearClave('clave-de-prueba');

let servidor, base, cookie;

async function pedir(metodo, ruta, datos, galleta = cookie) {
  const respuesta = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Cookie: galleta },
    body: datos && JSON.stringify(datos),
  });
  const texto = await respuesta.text();
  return {
    estado: respuesta.status,
    cuerpo: texto ? JSON.parse(texto) : null,
    galleta: respuesta.headers.getSetCookie()[0]?.split(';')[0],
  };
}
const crear = async (recurso, datos) => {
  const { estado, cuerpo } = await pedir('POST', `/admin/${recurso}`, datos);
  assert.equal(estado, 201, JSON.stringify(cuerpo));
  return cuerpo;
};
const ingresar = (email, clave) => pedir('POST', '/auth/login', { email, clave }, '');

const SOCIO = { dni: '20.111.222', nombre: 'Ana', direccion: 'Calle 1', telefono: '1', fechaIngreso: '2020-01-01' };
const EMPLEADO = { codigo: 'e-1', nombre: 'Elena', direccion: 'Calle 2', telefono: '2', especialidad: 'Marinería' };
const ZONA = { letra: 'a', tipoBarco: 'velero', profundidad: '3', anchoAmarres: '4.5' };
const barcoDe = (socio) => ({
  matricula: 'm-1', nombre: 'Sudestada', tipo: 'velero', eslora: '9.5', manga: '3', calado: '1.5', socio: socio._id,
});

before(async () => {
  await conectarBase(process.env.MONGODB_URI, { dbName: 'club_nautico_test' });
  await new Promise((listo) => (servidor = app.listen(0, '127.0.0.1', listo)));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});
beforeEach(async () => {
  for (const modelo of Object.values(modelos)) await modelo.deleteMany();
  await Usuario.create({ email: 'admin@club.test', rol: 'admin', passwordHash });
  cookie = (await ingresar('admin@club.test', 'clave-de-prueba')).galleta;
});
after(async () => {
  servidor.closeAllConnections();
  servidor.close();
  if (mongoose.connection.name === 'club_nautico_test') await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('ninguna ruta de administración atiende a un socio', async () => {
  const socio = await crear('socios', SOCIO);
  const { claveTemporal } = await crear('usuarios', { email: 'ana@club.test', rol: 'socio', socio: socio._id });
  const { galleta } = await ingresar('ana@club.test', claveTemporal);
  const recursos = ['socios', 'embarcaciones', 'zonas', 'amarres', 'empleados', 'usuarios'];
  for (const recurso of [...recursos, 'asignaciones-amarre', 'asignaciones-empleado']) {
    assert.equal((await pedir('GET', `/admin/${recurso}`, null, galleta)).estado, 403);
    assert.equal((await pedir('POST', `/admin/${recurso}`, {}, galleta)).estado, 403);
    assert.equal((await pedir('DELETE', `/admin/${recurso}/${socio._id}`, null, galleta)).estado, 403);
  }
});

test('los errores dicen qué campo corregir', async () => {
  const vacio = await pedir('POST', '/admin/socios', {});
  assert.equal(vacio.estado, 400);
  assert.equal(vacio.cuerpo.campos.dni, 'Falta el DNI');
  const raro = await pedir('POST', '/admin/zonas', { ...ZONA, profundidad: 'mucha' });
  assert.equal(raro.cuerpo.campos.profundidad, 'El valor no es válido');

  await crear('socios', SOCIO);
  const repetido = await pedir('POST', '/admin/socios', { ...SOCIO, dni: '20111222' });
  assert.equal(repetido.estado, 409);
  assert.match(repetido.cuerpo.campos.dni, /Ya hay un socio con ese DNI/);

  assert.equal((await pedir('PATCH', '/admin/socios/cualquiera', {})).estado, 404);
  assert.equal((await pedir('DELETE', '/admin/socios/64b000000000000000000000')).estado, 404);
});

describe('socios', () => {
  test('se cargan, se editan y se dan de baja con su cuenta', async () => {
    const socio = await crear('socios', { ...SOCIO, activo: false });
    assert.equal(socio.activo, true);
    const { _id, claveTemporal } = await crear('usuarios', { email: 'ana@club.test', rol: 'socio', socio: socio._id });

    const ruta = `/admin/socios/${socio._id}`;
    assert.equal((await pedir('PATCH', ruta, { telefono: '99', activo: false })).cuerpo.telefono, '99');
    const [enLista] = (await pedir('GET', '/admin/socios')).cuerpo;
    assert.deepEqual([enLista.activo, enLista.tieneCuenta], [true, true]);

    assert.equal((await pedir('DELETE', ruta)).estado, 204);
    assert.equal((await ingresar('ana@club.test', claveTemporal)).estado, 401);
    assert.equal((await pedir('PATCH', `/admin/usuarios/${_id}`, { activo: true })).estado, 409);

    assert.equal((await pedir('PATCH', ruta, { activo: true })).cuerpo.activo, true);
    assert.equal((await pedir('PATCH', `/admin/usuarios/${_id}`, { activo: true })).estado, 200);
    assert.equal((await ingresar('ana@club.test', claveTemporal)).estado, 200);
  });

  test('no se dan de baja con barcos o amarres', async () => {
    const socio = await crear('socios', SOCIO);
    const barco = await crear('embarcaciones', barcoDe(socio));
    assert.match((await pedir('DELETE', `/admin/socios/${socio._id}`)).cuerpo.mensaje, /tiene barcos/);
    await pedir('DELETE', `/admin/embarcaciones/${barco._id}`);

    const zona = await crear('zonas', ZONA);
    await crear('amarres', { zona: zona._id, numero: 1, propietario: socio._id, fechaCompra: '2022-01-01' });
    assert.match((await pedir('DELETE', `/admin/socios/${socio._id}`)).cuerpo.mensaje, /propietario de un amarre/);
  });
});

describe('barcos, zonas y amarres', () => {
  let socio, zona, amarre, barco;
  beforeEach(async () => {
    socio = await crear('socios', SOCIO);
    zona = await crear('zonas', ZONA);
    amarre = await crear('amarres', { zona: zona._id, numero: 1 });
    barco = await crear('embarcaciones', barcoDe(socio));
    await AsignacionAmarre.create({ embarcacion: barco._id, amarre: amarre._id, fechaAsignacion: '2024-01-01' });
  });

  test('las listas muestran quién ocupa cada amarre', async () => {
    assert.equal((await pedir('GET', '/admin/embarcaciones')).cuerpo[0].amarre, 'A-1');
    const [enLista] = (await pedir('GET', '/admin/amarres')).cuerpo;
    assert.deepEqual([enLista.codigo, enLista.barco], ['A-1', 'Sudestada']);
    const [enZonas] = (await pedir('GET', '/admin/zonas')).cuerpo;
    assert.deepEqual([enZonas.amarres, enZonas.ocupados, enZonas.profundidad], [1, 1, 3]);
  });

  test('un cambio de medidas no puede dejar al barco fuera de su amarre', async () => {
    const ancho = await pedir('PATCH', `/admin/embarcaciones/${barco._id}`, { manga: 5 });
    assert.equal(ancho.estado, 409);
    assert.match(ancho.cuerpo.mensaje, /A-1.*5 m de manga/);
    assert.equal((await pedir('PATCH', `/admin/zonas/${zona._id}`, { profundidad: 1 })).estado, 409);
    assert.equal((await pedir('PATCH', `/admin/zonas/${zona._id}`, { tipoBarco: 'lancha' })).estado, 409);
    assert.equal((await pedir('PATCH', `/admin/zonas/${zona._id}`, { profundidad: 2 })).estado, 200);
  });

  test('no se quita lo que está en uso o tiene historial', async () => {
    assert.match((await pedir('DELETE', `/admin/embarcaciones/${barco._id}`)).cuerpo.mensaje, /ocupa un amarre/);
    assert.match((await pedir('DELETE', `/admin/amarres/${amarre._id}`)).cuerpo.mensaje, /historial/);
    assert.match((await pedir('DELETE', `/admin/zonas/${zona._id}`)).cuerpo.mensaje, /tiene amarres/);

    const nueva = await crear('zonas', { ...ZONA, letra: 'B' });
    const libre = await crear('amarres', { zona: nueva._id, numero: 1 });
    assert.equal((await pedir('DELETE', `/admin/amarres/${libre._id}`)).estado, 204);
    assert.equal((await pedir('DELETE', `/admin/zonas/${nueva._id}`)).estado, 204);
  });

  test('el propietario se carga con su fecha, se quita, y la zona del amarre no cambia', async () => {
    const ruta = `/admin/amarres/${amarre._id}`;
    const sinFecha = await pedir('PATCH', ruta, { propietario: socio._id });
    assert.ok(sinFecha.cuerpo.campos.fechaCompra);
    assert.equal((await pedir('PATCH', ruta, { propietario: socio._id, fechaCompra: '2022-01-01' })).estado, 200);
    assert.equal((await pedir('PATCH', ruta, { propietario: null, fechaCompra: null })).cuerpo.propietario, null);

    const otra = await crear('zonas', { ...ZONA, letra: 'B' });
    assert.equal((await pedir('PATCH', ruta, { zona: otra._id })).cuerpo.zona, zona._id);
  });

  test('un socio de baja no puede ser titular ni propietario', async () => {
    const otro = await crear('socios', { ...SOCIO, dni: '30111222' });
    await pedir('DELETE', `/admin/socios/${otro._id}`);
    assert.equal((await pedir('PATCH', `/admin/embarcaciones/${barco._id}`, { socio: otro._id })).estado, 409);
    const datos = { propietario: otro._id, fechaCompra: '2022-01-01' };
    assert.equal((await pedir('PATCH', `/admin/amarres/${amarre._id}`, datos)).estado, 409);
  });
});

test('un empleado con zonas asignadas no se da de baja', async () => {
  const empleado = await crear('empleados', EMPLEADO);
  const zona = await crear('zonas', ZONA);
  const asignacion = await AsignacionEmpleado.create({ empleado: empleado._id, zona: zona._id });
  assert.deepEqual((await pedir('GET', '/admin/empleados')).cuerpo[0].zonas, ['A']);
  assert.equal((await pedir('DELETE', `/admin/empleados/${empleado._id}`)).estado, 409);
  await asignacion.deleteOne();
  assert.equal((await pedir('DELETE', `/admin/empleados/${empleado._id}`)).estado, 204);
});

test('las cuentas: clave temporal, restablecer y la propia no se toca', async () => {
  const sinSocio = await pedir('POST', '/admin/usuarios', { email: 'x@club.test', rol: 'socio' });
  assert.ok(sinSocio.cuerpo.campos.socio);

  const cuenta = await crear('usuarios', { email: 'otro@club.test', rol: 'admin' });
  assert.equal(cuenta.passwordHash, undefined);
  const { galleta } = await ingresar('otro@club.test', cuenta.claveTemporal);

  const { cuerpo } = await pedir('POST', `/admin/usuarios/${cuenta._id}/restablecer-clave`);
  assert.equal((await pedir('GET', '/auth/me', null, galleta)).estado, 401);
  assert.equal((await ingresar('otro@club.test', cuerpo.claveTemporal)).estado, 200);

  const yo = (await pedir('GET', '/admin/usuarios')).cuerpo.find(({ soyYo }) => soyYo);
  assert.equal(yo.email, 'admin@club.test');
  assert.equal((await pedir('DELETE', `/admin/usuarios/${yo._id}`)).estado, 409);
  assert.equal((await pedir('POST', `/admin/usuarios/${yo._id}/restablecer-clave`)).estado, 409);
});
