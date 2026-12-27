import app from './app.js';
import { conectarBase } from './config/db.js';
import { comprobarSecreto } from './config/sesion.js';
import './models/index.js';

const puerto = process.env.PORT ?? 4000;

try {
  comprobarSecreto();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

try {
  await conectarBase(process.env.MONGODB_URI);
  console.log('Base de datos conectada');
} catch (error) {
  console.error('No se pudo conectar a MongoDB:', error.message);
  console.error('Revisá que el servicio MongoDB esté en marcha y que el replica set rs0 esté iniciado.');
  process.exit(1);
}

app.listen(puerto, (error) => {
  if (error) {
    console.error(`No se pudo usar el puerto ${puerto}:`, error.message);
    process.exit(1);
  }
  console.log(`API en http://localhost:${puerto}`);
});
