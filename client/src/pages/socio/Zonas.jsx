import Consulta from '../../components/Consulta.jsx';
import Datos from '../../components/Datos.jsx';
import Tarjeta from '../../components/Tarjeta.jsx';
import { formatoMetros } from '../../formato.js';

export default function ZonasSocio() {
  return (
    <Consulta titulo="Zonas del club" ruta="/socio/zonas" vacio="El club todavía no cargó sus zonas.">
      {(zonas) => (
        <ul className="tarjetas tarjetas-chicas">
          {zonas.map(({ _id, letra, tipoBarco, profundidad, anchoAmarres, amarres, ocupados }) => (
            <Tarjeta key={_id} titulo={tipoBarco} codigo={letra} queEs="Zona">
              <Datos
                filas={[
                  ['Barcos', ocupados],
                  ['Amarres libres', amarres - ocupados],
                ]}
              />
              <Datos
                chicos
                filas={[
                  ['Profundidad', formatoMetros(profundidad)],
                  ['Ancho de los amarres', formatoMetros(anchoAmarres)],
                ]}
              />
            </Tarjeta>
          ))}
        </ul>
      )}
    </Consulta>
  );
}
