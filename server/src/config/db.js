import mongoose from 'mongoose';

export async function conectarBase(uri, opciones = {}) {
  if (!uri) {
    throw new Error('falta MONGODB_URI en el archivo .env');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, ...opciones });
  // Espera a que existan los índices: son los que rechazan los duplicados.
  await Promise.all(Object.values(mongoose.models).map((modelo) => modelo.init()));
}

export function baseConectada() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}
