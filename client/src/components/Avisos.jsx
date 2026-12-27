import { useSesion } from '../sesion/SesionContext.js';

export function Aviso({ tipo = 'error', children }) {
  return (
    <p className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}

export function SinConexion() {
  const { error, reintentar } = useSesion();
  return (
    <main className="ancho contenido">
      <h1>Sin conexión</h1>
      <Aviso>{error}</Aviso>
      <button type="button" className="boton" onClick={reintentar}>
        Volver a intentar
      </button>
    </main>
  );
}
