import { Link } from 'react-router';
import { AREAS } from '../areas.js';
import Suelta from '../components/Suelta.jsx';
import { useSesion } from '../sesion/SesionContext.js';

const CONSULTAS = [
  'Qué amarre ocupa cada barco y desde cuándo',
  'La última lectura de agua y de luz',
  'Si el amarre tiene mantenimiento contratado',
  'Las medidas del barco y las del amarre',
];

export default function Portada() {
  const { usuario } = useSesion();

  return (
    <Suelta titulo="Barcos y amarres del club" alta>
      <div className="portada">
        <div>
          <p>
            Este es el sistema del club para socios, empleados y administración. Entrá con la cuenta que
            te dio la administración.
          </p>
          <Link to={usuario ? AREAS[usuario.rol].ruta : '/ingresar'} className="boton">
            {usuario ? 'Ir a mi área' : 'Ingresar'}
          </Link>
        </div>
        <div>
          <h2>Si sos socio, podés consultar</h2>
          <ul>
            {CONSULTAS.map((consulta) => (
              <li key={consulta}>{consulta}</li>
            ))}
          </ul>
        </div>
      </div>
    </Suelta>
  );
}
