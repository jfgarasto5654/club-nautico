import Consulta from '../../components/Consulta.jsx';
import Datos from '../../components/Datos.jsx';
import Tarjeta from '../../components/Tarjeta.jsx';
import { formatoMetros } from '../../formato.js';

function Barco({ barco }) {
  const { nombre, amarre, matricula, tipo, eslora, manga, calado, titular, mantenimiento } = barco;
  return (
    <Tarjeta titulo={nombre} codigo={amarre}>
      <Datos
        filas={[
          ['Titular', titular],
          ['Mantenimiento', mantenimiento ? 'Contratado' : 'No contratado'],
        ]}
      />
      <Datos
        chicos
        filas={[
          ['Tipo', tipo],
          ['Matrícula', matricula],
          ['Eslora', formatoMetros(eslora)],
          ['Manga', formatoMetros(manga)],
          ['Calado', formatoMetros(calado)],
        ]}
      />
    </Tarjeta>
  );
}

export default function BarcosEmpleado() {
  return (
    <Consulta
      titulo="Barcos a mi cargo"
      ruta="/empleado/embarcaciones"
      vacio="Todavía no tenés barcos a cargo. Los asigna la administración."
    >
      {(barcos) => (
        <ul className="tarjetas">
          {barcos.map((barco) => (
            <Barco key={barco.id} barco={barco} />
          ))}
        </ul>
      )}
    </Consulta>
  );
}
