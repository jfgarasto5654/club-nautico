import Consulta from '../../components/Consulta.jsx';
import Datos from '../../components/Datos.jsx';
import Tabla from '../../components/Tabla.jsx';
import Tarjeta from '../../components/Tarjeta.jsx';
import { formatoFecha, formatoFechaCorta, formatoMetros } from '../../formato.js';

const ANTERIORES = [
  { titulo: 'Amarre', valor: ({ codigo }) => codigo },
  { titulo: 'Desde', valor: ({ desde }) => formatoFechaCorta(desde) },
  { titulo: 'Hasta', valor: ({ hasta }) => formatoFechaCorta(hasta) },
];

function Barco({ nombre, matricula, tipo, eslora, manga, calado, amarre, anteriores }) {
  return (
    <Tarjeta titulo={nombre} codigo={amarre?.codigo}>
      <Datos
        filas={[
          ['Eslora', formatoMetros(eslora)],
          ['Manga', formatoMetros(manga)],
          ['Calado', formatoMetros(calado)],
        ]}
      />
      <Datos
        chicos
        filas={[
          ['Tipo', tipo],
          ['Matrícula', matricula],
          ['En el amarre desde', amarre ? formatoFecha(amarre.desde) : 'Todavía no tiene amarre'],
        ]}
      />
      {anteriores.length > 0 && (
        <details className="detalles">
          <summary>Ver amarres anteriores</summary>
          <Tabla columnas={ANTERIORES} filas={anteriores} />
        </details>
      )}
    </Tarjeta>
  );
}

export default function BarcosSocio() {
  return (
    <Consulta
      titulo="Mis barcos"
      ruta="/socio/embarcaciones"
      vacio="No tenés barcos registrados. Para sumar uno, hablá con la administración."
    >
      {(barcos) => (
        <ul className="tarjetas">
          {barcos.map((barco) => (
            <Barco key={barco.id} {...barco} />
          ))}
        </ul>
      )}
    </Consulta>
  );
}
