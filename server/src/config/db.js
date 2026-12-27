import mongoose from 'mongoose';

export async function conectarBase(uri) {
  if (!uri) {
    throw new Error('falta MONGODB_URI en el archivo .env');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

export function baseConectada() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}
