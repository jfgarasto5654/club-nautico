import cookieParser from 'cookie-parser';
import express from 'express';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';
import empleadoRoutes from './routes/empleado.routes.js';
import saludRoutes from './routes/salud.routes.js';
import socioRoutes from './routes/socio.routes.js';
import { ErrorHttp } from './utils/ErrorHttp.js';
import { describirErrorDeDatos } from './utils/erroresDeDatos.js';

const app = express();

app.use(express.json());
app.use(cookieParser());

// Las respuestas tienen datos personales: el navegador no las guarda.
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api/salud', saludRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/socio', socioRoutes);
app.use('/api/empleado', empleadoRoutes);

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Express reconoce el manejador de errores por sus cuatro parámetros.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ErrorHttp) {
    return res.status(error.status).json({ mensaje: error.message });
  }
  const errorDeDatos = describirErrorDeDatos(error);
  if (errorDeDatos) {
    const { status, ...detalle } = errorDeDatos;
    return res.status(status).json(detalle);
  }

  const estado = error.status ?? 500;
  if (estado >= 500) console.error(error);
  res.status(estado).json({
    mensaje: estado >= 500 ? 'Error interno del servidor' : 'La solicitud no es válida',
  });
});

export default app;
