import { Aviso } from '../../components/Avisos.jsx';
import Datos from '../../components/Datos.jsx';
import Pagina from '../../components/Pagina.jsx';
import Tarjeta from '../../components/Tarjeta.jsx';
import { useDatos } from '../../sesion/useDatos.js';

const sumar = (zonas, campo) => zonas.reduce((total, zona) => total + zona[campo], 0);

function Zona({ letra, tipoBarco, amarres, ocupados }) {
  return (
    <Tarjeta titulo={tipoBarco} codigo={letra} queEs="Zona">
      <Datos
        filas={[
          ['Libres', amarres - ocupados],
          ['Ocupados', ocupados],
          ['Amarres', amarres],
        ]}
      />
    </Tarjeta>
  );
}

export default function InicioAdmin() {
  const { datos, error } = useDatos('/admin/resumen');
  const zonas = datos?.zonas ?? [];
  const amarres = sumar(zonas, 'amarres');

  return (
    <Pagina titulo="Ocupación por zona">
      {(error || !datos || zonas.length === 0) && (
        <div className="tarjeta">
          {error && <Aviso>{error}</Aviso>}
          {!error && !datos && <p>Cargando las zonas…</p>}
          {datos && <p>Todavía no hay zonas. Cargá la primera desde la sección Zonas.</p>}
        </div>
      )}
      {zonas.length > 0 && (
        <>
          <ul className="tarjetas tarjetas-chicas">
            {zonas.map((zona) => (
              <Zona key={zona._id} {...zona} />
            ))}
          </ul>
          <p>
            En todo el club hay {amarres - sumar(zonas, 'ocupados')} amarres libres de {amarres}.
          </p>
        </>
      )}
    </Pagina>
  );
}
