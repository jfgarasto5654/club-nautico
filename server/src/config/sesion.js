import jwt from 'jsonwebtoken';

const COOKIE = 'sesion';
const DURACION_EN_SEGUNDOS = 8 * 60 * 60;

export function comprobarSecreto() {
  if ((process.env.JWT_SECRET ?? '').length < 32) {
    throw new Error('Falta JWT_SECRET en el archivo .env. Ejecutá: npm run configurar');
  }
}

// httpOnly impide que el código de la página lea la cookie; sameSite, que la use otro sitio.
const opcionesCookie = () => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/api',
});

export function abrirSesion(res, usuario) {
  const token = jwt.sign(
    { sub: usuario.id, version: usuario.versionSesion },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: DURACION_EN_SEGUNDOS },
  );
  res.cookie(COOKIE, token, { ...opcionesCookie(), maxAge: DURACION_EN_SEGUNDOS * 1000 });
}

export function cerrarSesion(res) {
  res.clearCookie(COOKIE, opcionesCookie());
}

export function leerSesion(req) {
  try {
    return jwt.verify(req.cookies[COOKIE], process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}
