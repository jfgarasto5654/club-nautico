import { rateLimit } from 'express-rate-limit';
import { leerSesion } from '../config/sesion.js';
import { Usuario } from '../models/index.js';
import { ErrorHttp } from '../utils/ErrorHttp.js';

// La cookie solo dice quién es. El rol y el estado de la cuenta se leen siempre de la base.
export async function requiereSesion(req, res, next) {
  const sesion = leerSesion(req);
  const usuario = sesion && (await Usuario.findById(sesion.sub).populate(['socio', 'empleado']));

  if (!usuario?.activo || usuario.versionSesion !== sesion.version) {
    throw new ErrorHttp(401, 'Ingresá con tu cuenta para continuar');
  }
  req.usuario = usuario;
  next();
}

export const requiereRol = (rol) => (req, res, next) => {
  if (req.usuario.rol !== rol) {
    throw new ErrorHttp(403, 'Tu cuenta no tiene permiso para ver esta información');
  }
  next();
};

// Frena a quien prueba claves al azar. Los intentos correctos no cuentan.
export const limiteDeIntentos = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { mensaje: 'Hubo demasiados intentos. Esperá 15 minutos y volvé a probar.' },
});
