import Consulta from '../../components/Consulta.jsx';
import Datos from '../../components/Datos.jsx';
import Tarjeta from '../../components/Tarjeta.jsx';
import { formatoFecha, formatoMetros } from '../../formato.js';
import { lecturasDe, queHay } from './puestos.js';

function Amarre({ amarre }) {
  const { codigo, zona, fechaCompra, ocupado, barcoPropio } = amarre;
  return (
    <Tarjeta titulo={barcoPropio ?? queHay(ocupado)} codigo={codigo}>
      <Datos filas={lecturasDe(amarre)} />
      <Datos
        chicos
        filas={[
          ['Fecha de compra', formatoFecha(fechaCompra)],
          ['Admite barcos de tipo', zona.tipoBarco],
          ['Ancho', formatoMetros(zona.anchoAmarres)],
          ['Profundidad', formatoMetros(zona.profundidad)],
        ]}
      />
    </Tarjeta>
  );
}

export default function AmarresSocio() {
  return (
    <Consulta
      titulo="Mis amarres"
      ruta="/socio/amarres"
      vacio="No compraste ningún amarre. El que usa tu barco es del club o de otro socio."
    >
      {(amarres) => (
        <ul className="tarjetas">
          {amarres.map((amarre) => (
            <Amarre key={amarre.codigo} amarre={amarre} />
          ))}
        </ul>
      )}
    </Consulta>
  );
}
