// Usa una base aparte (club_nautico_test) que se borra al terminar.
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import mongoose from 'mongoose';
import { conectarBase } from '../src/config/db.js';
import * as modelos from '../src/models/index.js';
import { compararClave, hashearClave } from '../src/utils/claves.js';

const { Amarre, AsignacionAmarre, AsignacionEmpleado, Embarcacion, Empleado, Socio, Usuario, Zona } =
  modelos;

const duplicado = { code: 11000 };
const invalido = (campo) => (error) => {
  assert.equal(error.name, 'ValidationError');
  assert.ok(error.errors[campo], `se esperaba un error en ${campo}`);
  return true;
};

let numero = 0;
const siguiente = () => ++numero;

const datosSocio = (cambios) => ({
  dni: String(20000000 + siguiente()),
  nombre: 'Socio',
  direccion: 'Calle 1',
  telefono: '123',
  fechaIngreso: '2020-01-01',
  ...cambios,
});
const datosEmpleado = (cambios) => ({
  codigo: `E-${siguiente()}`,
  nombre: 'Empleado',
  direccion: 'Calle 2',
  telefono: '456',
  especialidad: 'Marinería',
  ...cambios,
});
const datosZona = (cambios) => ({
  letra: 'A',
  tipoBarco: 'velero',
  profundidad: 3,
  anchoAmarres: 4,
  ...cambios,
});
const datosBarco = (socio, cambios) => ({
  matricula: `M-${siguiente()}`,
  nombre: 'Barco',
  tipo: 'velero',
  eslora: 9,
  manga: 3,
  calado: 1.5,
  socio,
  ...cambios,
});

before(() => conectarBase(process.env.MONGODB_URI, { dbName: 'club_nautico_test' }));
beforeEach(async () => {
  for (const modelo of Object.values(modelos)) await modelo.deleteMany();
});
after(async () => {
  if (mongoose.connection.name === 'club_nautico_test') await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('duplicados', () => {
  test('dos socios con el mismo DNI, aunque uno tenga puntos', async () => {
    await Socio.create(datosSocio({ dni: '30123456' }));
    await assert.rejects(Socio.create(datosSocio({ dni: '30.123.456' })), duplicado);
  });

  test('dos barcos con la misma matrícula, aunque cambien las mayúsculas', async () => {
    const socio = await Socio.create(datosSocio());
    await Embarcacion.create(datosBarco(socio, { matricula: 'ABC-1' }));
    await assert.rejects(Embarcacion.create(datosBarco(socio, { matricula: 'abc-1' })), duplicado);
  });

  test('dos zonas con la misma letra y dos empleados con el mismo código', async () => {
    await Zona.create(datosZona());
    await assert.rejects(Zona.create(datosZona({ letra: 'a' })), duplicado);
    await Empleado.create(datosEmpleado({ codigo: 'E-X' }));
    await assert.rejects(Empleado.create(datosEmpleado({ codigo: 'E-X' })), duplicado);
  });

  test('el número de amarre se repite entre zonas, pero no en la misma', async () => {
    const a = await Zona.create(datosZona());
    const b = await Zona.create(datosZona({ letra: 'B' }));
    await Amarre.create({ zona: a, numero: 12 });
    await Amarre.create({ zona: b, numero: 12 });
    await assert.rejects(Amarre.create({ zona: a, numero: 12 }), duplicado);
  });
});

describe('asignación de amarres', () => {
  let barco, otroBarco, amarre, otroAmarre;

  beforeEach(async () => {
    const socio = await Socio.create(datosSocio());
    const zona = await Zona.create(datosZona());
    barco = await Embarcacion.create(datosBarco(socio));
    otroBarco = await Embarcacion.create(datosBarco(socio));
    amarre = await Amarre.create({ zona, numero: 1 });
    otroAmarre = await Amarre.create({ zona, numero: 2 });
  });

  const asignar = (embarcacion, destino, cambios) =>
    AsignacionAmarre.create({ embarcacion, amarre: destino, fechaAsignacion: '2024-01-01', ...cambios });

  test('un barco no ocupa dos amarres a la vez', async () => {
    await asignar(barco, amarre);
    await assert.rejects(asignar(barco, otroAmarre), duplicado);
  });

  test('un amarre no aloja dos barcos a la vez', async () => {
    await asignar(barco, amarre);
    await assert.rejects(asignar(otroBarco, amarre), duplicado);
  });

  test('al cerrar una asignación, el barco y el amarre quedan libres', async () => {
    const primera = await asignar(barco, amarre);
    primera.set({ activa: false, fechaFin: '2024-06-01' });
    await primera.save();
    await asignar(barco, otroAmarre);
    await asignar(otroBarco, amarre);
    assert.equal(await AsignacionAmarre.countDocuments({ embarcacion: barco }), 2);
  });

  test('la fecha de fin tiene que ser coherente', async () => {
    await assert.rejects(asignar(barco, amarre, { activa: false }), invalido('fechaFin'));
    await assert.rejects(asignar(barco, amarre, { fechaFin: '2024-02-01' }), invalido('fechaFin'));
    await assert.rejects(
      asignar(barco, amarre, { activa: false, fechaFin: '2023-01-01' }),
      invalido('fechaFin'),
    );
  });

  test('la base permite transacciones y deshace todo si algo falla', async () => {
    await assert.rejects(
      mongoose.connection.transaction(async (session) => {
        await AsignacionAmarre.create([{ embarcacion: barco, amarre, fechaAsignacion: '2024-01-01' }], { session });
        throw new Error('falla a propósito');
      }),
      /falla a propósito/,
    );
    assert.equal(await AsignacionAmarre.countDocuments(), 0);
  });
});

describe('reglas de cada modelo', () => {
  test('propietario y fecha de compra van juntos', async () => {
    const socio = await Socio.create(datosSocio());
    const zona = await Zona.create(datosZona());
    await assert.rejects(Amarre.create({ zona, numero: 1, propietario: socio }), invalido('fechaCompra'));
    await assert.rejects(Amarre.create({ zona, numero: 1, fechaCompra: '2024-01-01' }), invalido('propietario'));
    await Amarre.create({ zona, numero: 1, propietario: socio, fechaCompra: '2024-01-01' });
  });

  test('se rechazan tipos de barco y medidas que no valen', async () => {
    const socio = await Socio.create(datosSocio());
    await assert.rejects(Embarcacion.create(datosBarco(socio, { tipo: 'avión' })), invalido('tipo'));
    await assert.rejects(Embarcacion.create(datosBarco(socio, { manga: 0 })), invalido('manga'));
  });

  test('la cantidad de barcos de un empleado sale de la lista', async () => {
    const socio = await Socio.create(datosSocio());
    const zona = await Zona.create(datosZona());
    const empleado = await Empleado.create(datosEmpleado());
    const barco = await Embarcacion.create(datosBarco(socio));
    await assert.rejects(
      AsignacionEmpleado.create({ empleado, zona, embarcaciones: [barco, barco] }),
      invalido('embarcaciones'),
    );
    const asignacion = await AsignacionEmpleado.create({ empleado, zona, embarcaciones: [barco] });
    assert.equal(asignacion.toJSON().cantidadBarcos, 1);
    await assert.rejects(AsignacionEmpleado.create({ empleado, zona }), duplicado);
  });
});

describe('usuarios', () => {
  test('la cuenta se vincula según el rol, y una sola vez por socio', async () => {
    const socio = await Socio.create(datosSocio());
    const cuenta = (email, cambios) => Usuario.create({ email, passwordHash: 'x', ...cambios });
    await assert.rejects(cuenta('a@club.test', { rol: 'socio' }), invalido('socio'));
    await assert.rejects(cuenta('a@club.test', { rol: 'admin', socio }), invalido('socio'));
    await cuenta('a@club.test', { rol: 'socio', socio });
    await assert.rejects(cuenta('b@club.test', { rol: 'socio', socio }), duplicado);
    await cuenta('c@club.test', { rol: 'admin' });
    await cuenta('d@club.test', { rol: 'admin' });
  });

  test('la clave no se guarda ni se muestra', async () => {
    const passwordHash = await hashearClave('secreta');
    assert.ok(!passwordHash.includes('secreta'));
    assert.equal(await compararClave('secreta', passwordHash), true);
    assert.equal(await compararClave('otra', passwordHash), false);

    const creado = await Usuario.create({ email: 'a@club.test', rol: 'admin', passwordHash });
    assert.equal(creado.toJSON().passwordHash, undefined);
    assert.equal((await Usuario.findById(creado)).passwordHash, undefined);
  });
});
