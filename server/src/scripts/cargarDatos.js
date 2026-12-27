// Borra la base local y la vuelve a cargar con datos de prueba: npm run datos
import mongoose from 'mongoose';
import { conectarBase } from '../config/db.js';
import * as modelos from '../models/index.js';
import { hashearClave } from '../utils/claves.js';

const { Amarre, AsignacionAmarre, AsignacionEmpleado, Embarcacion, Empleado, Socio, Usuario, Zona } =
  modelos;

const CLAVE_DE_PRUEBA = 'nautico123';

async function cargar() {
  const [ana, bruno, carla, diego] = await Socio.create(
    [
      ['20111222', 'Ana Prueba', 'Calle Falsa 101', '11 5555-0101', '2015-03-10'],
      ['25333444', 'Bruno Prueba', 'Calle Falsa 102', '11 5555-0102', '2018-07-22'],
      ['30555666', 'Carla Prueba', 'Calle Falsa 103', '11 5555-0103', '2021-11-05'],
      ['35777888', 'Diego Prueba', 'Calle Falsa 104', '11 5555-0104', '2025-02-14'],
    ].map(([dni, nombre, direccion, telefono, fechaIngreso]) => ({
      dni,
      nombre,
      direccion,
      telefono,
      fechaIngreso,
    })),
    { ordered: true },
  );

  const [zonaA, zonaB, zonaC] = await Zona.create(
    [
      { letra: 'A', tipoBarco: 'velero', profundidad: 3, anchoAmarres: 4.5 },
      { letra: 'B', tipoBarco: 'lancha', profundidad: 2, anchoAmarres: 3 },
      { letra: 'C', tipoBarco: 'crucero', profundidad: 3.5, anchoAmarres: 5.5 },
    ],
    { ordered: true },
  );

  const [a1, a2, a3, , b1, b2, , c1] = await Amarre.create(
    [
      { zona: zonaA, numero: 1, lecturaAgua: 120, lecturaLuz: 340, mantenimiento: true, propietario: ana, fechaCompra: '2016-05-02' },
      { zona: zonaA, numero: 2, lecturaAgua: 85, lecturaLuz: 210 },
      { zona: zonaA, numero: 3, propietario: carla, fechaCompra: '2022-01-15' },
      { zona: zonaA, numero: 4 },
      { zona: zonaB, numero: 1, lecturaAgua: 40, lecturaLuz: 95, mantenimiento: true },
      { zona: zonaB, numero: 2, lecturaAgua: 22, lecturaLuz: 60, propietario: bruno, fechaCompra: '2019-09-30' },
      { zona: zonaB, numero: 3 },
      { zona: zonaC, numero: 1, lecturaAgua: 310, lecturaLuz: 890, mantenimiento: true },
      { zona: zonaC, numero: 2 },
    ],
    { ordered: true },
  );

  const [sudestada, pampero, gaviota, camalote, delta] = await Embarcacion.create(
    [
      { matricula: 'PRUEBA-001', nombre: 'Sudestada', tipo: 'velero', eslora: 9.5, manga: 3.1, calado: 1.7, socio: ana },
      { matricula: 'PRUEBA-002', nombre: 'Pampero', tipo: 'velero', eslora: 11, manga: 3.6, calado: 1.9, socio: bruno },
      { matricula: 'PRUEBA-003', nombre: 'Gaviota', tipo: 'lancha', eslora: 6.2, manga: 2.3, calado: 0.6, socio: bruno },
      { matricula: 'PRUEBA-004', nombre: 'Camalote', tipo: 'lancha', eslora: 5.8, manga: 2.2, calado: 0.5, socio: carla },
      { matricula: 'PRUEBA-005', nombre: 'Delta', tipo: 'crucero', eslora: 13, manga: 4.1, calado: 1.2, socio: ana },
      // Recién registrado: todavía no tiene amarre.
      { matricula: 'PRUEBA-006', nombre: 'Ceibo', tipo: 'velero', eslora: 8, manga: 2.8, calado: 1.5, socio: diego },
    ],
    { ordered: true },
  );

  await AsignacionAmarre.create(
    [
      // Pampero estuvo en A-3 y después se mudó a A-2.
      { embarcacion: pampero, amarre: a3, fechaAsignacion: '2019-01-10', fechaFin: '2021-12-20', activa: false },
      { embarcacion: pampero, amarre: a2, fechaAsignacion: '2021-12-20' },
      { embarcacion: sudestada, amarre: a1, fechaAsignacion: '2015-04-01' },
      { embarcacion: gaviota, amarre: b2, fechaAsignacion: '2020-02-01' },
      { embarcacion: camalote, amarre: b1, fechaAsignacion: '2022-03-12' },
      { embarcacion: delta, amarre: c1, fechaAsignacion: '2023-08-08' },
    ],
    { ordered: true },
  );

  const [elena, fabian] = await Empleado.create(
    [
      { codigo: 'E-001', nombre: 'Elena Prueba', direccion: 'Calle Falsa 201', telefono: '11 5555-0201', especialidad: 'Marinería' },
      { codigo: 'E-002', nombre: 'Fabián Prueba', direccion: 'Calle Falsa 202', telefono: '11 5555-0202', especialidad: 'Electricidad' },
    ],
    { ordered: true },
  );

  await AsignacionEmpleado.create(
    [
      { empleado: elena, zona: zonaA, embarcaciones: [sudestada] },
      { empleado: elena, zona: zonaB, embarcaciones: [gaviota, camalote] },
      { empleado: fabian, zona: zonaA, embarcaciones: [sudestada, pampero] },
      { empleado: fabian, zona: zonaC, embarcaciones: [delta] },
    ],
    { ordered: true },
  );

  const passwordHash = await hashearClave(CLAVE_DE_PRUEBA);
  await Usuario.create(
    [
      { email: 'admin@club.test', rol: 'admin', passwordHash },
      { email: 'ana@club.test', rol: 'socio', socio: ana, passwordHash },
      { email: 'bruno@club.test', rol: 'socio', socio: bruno, passwordHash },
      { email: 'elena@club.test', rol: 'empleado', empleado: elena, passwordHash },
      { email: 'fabian@club.test', rol: 'empleado', empleado: fabian, passwordHash },
    ],
    { ordered: true },
  );
}

try {
  await conectarBase(process.env.MONGODB_URI);

  // Este script borra todo, así que solo acepta una base de esta máquina.
  if (!['127.0.0.1', 'localhost'].includes(mongoose.connection.host)) {
    throw new Error('la base no es local, no se tocó nada');
  }

  for (const modelo of Object.values(modelos)) await modelo.deleteMany();
  await cargar();

  for (const modelo of Object.values(modelos)) {
    console.log(`${modelo.modelName}: ${await modelo.countDocuments()}`);
  }
  console.log('Datos de prueba cargados');
} catch (error) {
  console.error('No se pudieron cargar los datos:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
