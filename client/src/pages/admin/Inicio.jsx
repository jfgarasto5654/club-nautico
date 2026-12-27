import { Aviso } from '../../components/Avisos.jsx';
import Bandera from '../../components/Bandera.jsx';
import { useDatos } from '../../sesion/useDatos.js';

function Zona({ letra, tipoBarco, amarres, ocupados }) {
  return (
    <li className="zona">
      <Bandera letra={letra} lado={48} />
      <div>
        <h2>Zona {letra}</h2>
        <p>Tipo de barco: {tipoBarco}</p>
      </div>
      <div className="ocupacion">
        <p>{amarres === 0 ? 'Sin amarres cargados' : `${ocupados} de ${amarres} amarres ocupados`}</p>
        <div className="lugares" aria-hidden="true">
          {Array.from({ length: amarres }, (_, i) => (
            <span key={i} className={i < ocupados ? 'lugar lugar-ocupado' : 'lugar'} />
          ))}
        </div>
      </div>
    </li>
  );
}

export default function InicioAdmin() {
  const { datos, error } = useDatos('/admin/resumen');

  return (
    <>
      <h1>Ocupación por zona</h1>
      {error && <Aviso>{error}</Aviso>}
      {!error && !datos && <p>Cargando las zonas…</p>}
      {datos?.zonas.length === 0 && (
        <p>Todavía no hay zonas. Para cargar datos de prueba, ejecutá npm run datos en la carpeta server.</p>
      )}
      {datos?.zonas.length > 0 && (
        <ul className="zonas">
          {datos.zonas.map((zona) => (
            <Zona key={zona._id} {...zona} />
          ))}
        </ul>
      )}
    </>
  );
}
