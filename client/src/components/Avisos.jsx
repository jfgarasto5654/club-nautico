import { useSesion } from '../sesion/SesionContext.js';
import Suelta from './Suelta.jsx';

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
    <Suelta titulo="Sin conexión">
      <Aviso>{error}</Aviso>
      <button type="button" className="boton" onClick={reintentar}>
        Volver a intentar
      </button>
    </Suelta>
  );
}
