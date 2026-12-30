import { Aviso } from '../../components/Avisos.jsx';
import Datos from '../../components/Datos.jsx';
import Pagina from '../../components/Pagina.jsx';
import Tarjeta from '../../components/Tarjeta.jsx';
import { formatoFecha, formatoMetros } from '../../formato.js';
import { useDatos } from '../../sesion/useDatos.js';
import { armarPuestos, lecturasDe } from './puestos.js';

function Lecturas({ amarre, barco }) {
  if (!amarre) {
    return (
      <p className="tarjeta-datos">
        Pedile a la administración un amarre para {barco.tipo}, con {formatoMetros(barco.manga)} de
        ancho y {formatoMetros(barco.calado)} de profundidad como mínimo.
      </p>
    );
  }
  return <Datos filas={lecturasDe(amarre)} />;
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
      <Datos filas={filas} chicos />
    </details>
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
        <Tarjeta key={puesto.id} titulo={puesto.nombre} codigo={puesto.codigo}>
          <Lecturas {...puesto} />
          <Detalles {...puesto} />
        </Tarjeta>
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
