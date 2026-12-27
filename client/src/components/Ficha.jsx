import { useDatos } from '../sesion/useDatos.js';
import { Aviso } from './Avisos.jsx';

// Muestra los datos de una persona. campos es una lista de [título, función que obtiene el valor].
export default function Ficha({ titulo, ruta, campos }) {
  const { datos, error } = useDatos(ruta);

  return (
    <>
      <h1>{titulo}</h1>
      {error && <Aviso>{error}</Aviso>}
      {!error && !datos && <p>Cargando tus datos…</p>}
      {datos && (
        <>
          <dl className="ficha">
            {campos.map(([nombre, obtener]) => (
              <div key={nombre}>
                <dt>{nombre}</dt>
                <dd>{obtener(datos)}</dd>
              </div>
            ))}
          </dl>
          <p className="nota">Si algún dato cambió, avisale a la administración del club.</p>
        </>
      )}
    </>
  );
}
