import { Aviso } from '../../components/Avisos.jsx';
import Pagina from '../../components/Pagina.jsx';
import { useDatos } from '../../sesion/useDatos.js';

const sumar = (zonas, campo) => zonas.reduce((total, zona) => total + zona[campo], 0);

function Zona({ letra, tipoBarco, amarres, ocupados }) {
  const datos = [
    ['Libres', amarres - ocupados],
    ['Ocupados', ocupados],
    ['Amarres', amarres],
  ];
  return (
    <li className="tarjeta">
      <div className="tarjeta-titulo">
        <h2 className="inicial-mayuscula">{tipoBarco}</h2>
        <p className="tarjeta-codigo">
          <span className="solo-lector">Zona </span>
          {letra}
        </p>
      </div>
      <dl className="tarjeta-datos">
        {datos.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </li>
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
