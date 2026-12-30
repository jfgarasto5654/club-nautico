import { useDatos } from '../sesion/useDatos.js';
import { Aviso } from './Avisos.jsx';
import Datos from './Datos.jsx';
import Pagina from './Pagina.jsx';

// Muestra los datos de una persona. campos es una lista de [título, función que obtiene el valor].
export default function Ficha({ titulo, ruta, destacado, campos }) {
  const { datos, error } = useDatos(ruta);

  return (
    <Pagina titulo={titulo}>
      <section className="tarjeta">
        {error && <Aviso>{error}</Aviso>}
        {!error && !datos && <p>Cargando tus datos…</p>}
        {datos && (
          <>
            <div className="tarjeta-titulo">
              <h2>{datos.nombre}</h2>
              <p className="tarjeta-codigo">{destacado(datos)}</p>
            </div>
            <Datos filas={campos.map(([nombre, obtener]) => [nombre, obtener(datos)])} />
            <p>Si algún dato cambió, avisale a la administración.</p>
          </>
        )}
      </section>
    </Pagina>
  );
}
