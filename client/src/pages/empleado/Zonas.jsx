import { Link } from 'react-router';
import Consulta from '../../components/Consulta.jsx';
import Datos from '../../components/Datos.jsx';
import Tarjeta from '../../components/Tarjeta.jsx';

export default function ZonasEmpleado() {
  return (
    <Consulta
      titulo="Mis zonas"
      ruta="/empleado/zonas"
      vacio="Todavía no tenés zonas asignadas. Las asigna la administración."
    >
      {(zonas) => (
        <ul className="tarjetas tarjetas-chicas">
          {zonas.map(({ _id, letra, tipoBarco, ocupados, aCargo }) => (
            <Tarjeta key={_id} titulo={tipoBarco} codigo={letra} queEs="Zona">
              <Datos
                filas={[
                  ['A tu cargo', aCargo],
                  ['Barcos en la zona', ocupados],
                ]}
              />
              <Link to={_id} className="boton">
                Ver amarres<span className="solo-lector"> de la zona {letra}</span>
              </Link>
            </Tarjeta>
          ))}
        </ul>
      )}
    </Consulta>
  );
}
