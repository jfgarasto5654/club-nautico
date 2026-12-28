import { Aviso } from '../../components/Avisos.jsx';
import Pagina from '../../components/Pagina.jsx';
import { formatoFecha, formatoMetros, formatoNumero } from '../../formato.js';
import { useDatos } from '../../sesion/useDatos.js';
import { armarPuestos } from './puestos.js';

function Datos({ amarre, barco }) {
  if (!amarre) {
    return (
      <p className="tarjeta-datos">
        Pedile a la administración un amarre para {barco.tipo}, con {formatoMetros(barco.manga)} de
        ancho y {formatoMetros(barco.calado)} de profundidad como mínimo.
      </p>
    );
  }
  const datos = [
    ['Agua', formatoNumero(amarre.lecturaAgua)],
    ['Luz', formatoNumero(amarre.lecturaLuz)],
    ['Mantenimiento', amarre.mantenimiento ? 'Contratado' : 'No contratado'],
  ];
  return (
    <dl className="tarjeta-datos">
      {datos.map(([nombre, valor]) => (
        <div key={nombre}>
          <dt>{nombre}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

function Detalles({ amarre, barco }) {
  const filas = [
    amarre?.desde && ['En el amarre desde', formatoFecha(amarre.desde)],
    amarre?.fechaCompra && ['Compraste el amarre', formatoFecha(amarre.fechaCompra)],
    barco && ['Tipo', barco.tipo],
    barco && ['Matrícula', barco.matricula],
    barco && ['Eslora', formatoMetros(barco.eslora)],
    barco && ['Manga', formatoMetros(barco.manga)],
    barco && ['Calado', formatoMetros(barco.calado)],
    amarre && !barco && ['Admite barcos de tipo', amarre.zona.tipoBarco],
    amarre && ['Ancho del amarre', formatoMetros(amarre.zona.anchoAmarres)],
    amarre && ['Profundidad del amarre', formatoMetros(amarre.zona.profundidad)],
  ].filter(Boolean);

  return (
    <details className="detalles">
      <summary>Ver detalles</summary>
      <dl>
        {filas.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function Puesto({ puesto }) {
  return (
    <li className="tarjeta">
      <div className="tarjeta-titulo">
        <h2>{puesto.nombre}</h2>
        {puesto.codigo ? (
          <p className="tarjeta-codigo">
            <span className="solo-lector">Amarre </span>
            {puesto.codigo}
          </p>
        ) : (
          <p className="tarjeta-falta">Sin amarre</p>
        )}
      </div>
      <div>
        <Datos {...puesto} />
        <Detalles {...puesto} />
      </div>
    </li>
  );
}

function Listado({ datos }) {
  const puestos = armarPuestos(datos);
  if (puestos.length === 0) {
    return (
      <p className="tarjeta">
        No tenés barcos ni amarres registrados. Pedile a la administración que registre tu barco y le
        asigne un amarre.
      </p>
    );
  }
  return (
    <ul className="tarjetas">
      {puestos.map((puesto) => (
        <Puesto key={puesto.id} puesto={puesto} />
      ))}
    </ul>
  );
}

export default function InicioSocio() {
  const { datos, error } = useDatos('/socio/perfil');

  return (
    <Pagina titulo="Tus barcos en el club" alta>
      {error && (
        <div className="tarjeta">
          <Aviso>{error}</Aviso>
        </div>
      )}
      {!error && !datos && <p className="tarjeta">Cargando tus barcos…</p>}
      {datos && <Listado datos={datos} />}
    </Pagina>
  );
}
