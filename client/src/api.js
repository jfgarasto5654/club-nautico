export class ErrorApi extends Error {
  constructor(mensaje, estado, campos) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    // Un mensaje por cada dato con error, cuando la API los informa.
    this.campos = campos;
  }
}

const SIN_SERVIDOR = 'El servidor no responde. Revisá que esté en marcha y volvé a intentar.';

export async function api(ruta, { metodo = 'GET', datos, signal } = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: datos && { 'Content-Type': 'application/json' },
      body: datos && JSON.stringify(datos),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ErrorApi(SIN_SERVIDOR, 0);
  }

  if (respuesta.status === 204) return null;
  // Con la API apagada, Vite responde un error que no es JSON.
  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok || cuerpo === null) {
    throw new ErrorApi(cuerpo?.mensaje ?? SIN_SERVIDOR, respuesta.status, cuerpo?.campos);
  }
  return cuerpo;
}
