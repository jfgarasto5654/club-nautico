import express from 'express';
import saludRoutes from './routes/salud.routes.js';

const app = express();

app.use(express.json());

app.use('/api/salud', saludRoutes);

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Express reconoce el manejador de errores por sus cuatro parámetros.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  const estado = error.status ?? 500;
  if (estado >= 500) console.error(error);
  res.status(estado).json({
    mensaje: estado >= 500 ? 'Error interno del servidor' : 'La solicitud no es válida',
  });
});

export default app;
