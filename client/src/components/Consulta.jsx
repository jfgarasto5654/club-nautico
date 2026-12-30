import { useDatos } from '../sesion/useDatos.js';
import { Aviso } from './Avisos.jsx';
import Pagina from './Pagina.jsx';

// Pantalla de solo lectura. children recibe los datos cuando llegan; vacio se muestra si no hay ninguno.
export default function Consulta({ titulo, ruta, vacio, antes, children }) {
  const { datos, error } = useDatos(ruta);
  const listo = datos && datos.length !== 0;

  return (
    <Pagina titulo={typeof titulo === 'function' ? titulo(datos) : titulo}>
      {!listo && (
        <div className="tarjeta">
          {antes}
          {error && <Aviso>{error}</Aviso>}
          {!error && !datos && <p>Cargando…</p>}
          {datos && <p>{vacio}</p>}
        </div>
      )}
      {listo && children(datos)}
    </Pagina>
  );
}
