import { Link, useParams } from 'react-router';
import Consulta from '../../components/Consulta.jsx';
import Datos from '../../components/Datos.jsx';
import Tabla from '../../components/Tabla.jsx';
import { formatoMetros } from '../../formato.js';

const COLUMNAS = [
  { titulo: 'Amarre', valor: ({ codigo }) => codigo },
  { titulo: 'Barco', valor: ({ barco }) => barco ?? 'Libre' },
  {
    titulo: 'A tu cargo',
    valor: ({ barco, aCargo }) => (aCargo ? <strong>Sí</strong> : barco ? 'No' : '–'),
  },
  {
    titulo: 'Mantenimiento',
    valor: ({ mantenimiento }) => (mantenimiento ? 'Contratado' : 'No contratado'),
  },
];

const VOLVER = (
  <p>
    <Link to="/empleado/zonas">Volver a mis zonas</Link>
  </p>
);

export default function ZonaEmpleado() {
  const { id } = useParams();
  return (
    <Consulta
      titulo={(zona) => (zona ? `Zona ${zona.letra}` : 'Zona')}
      ruta={`/empleado/zonas/${encodeURIComponent(id)}`}
      antes={VOLVER}
    >
      {({ tipoBarco, profundidad, anchoAmarres, amarres }) => (
        <section className="tarjeta">
          {VOLVER}
          <Datos
            chicos
            filas={[
              ['Tipo de barco', tipoBarco],
              ['Profundidad', formatoMetros(profundidad)],
              ['Ancho de los amarres', formatoMetros(anchoAmarres)],
            ]}
          />
          {amarres.length > 0 ? (
            <Tabla columnas={COLUMNAS} filas={amarres} />
          ) : (
            <p>Esta zona todavía no tiene amarres.</p>
          )}
        </section>
      )}
    </Consulta>
  );
}
