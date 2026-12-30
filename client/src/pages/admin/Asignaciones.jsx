import { Link, useSearchParams } from 'react-router';
import BarcosACargo from './asignaciones/BarcosACargo.jsx';
import BarcosEnAmarres from './asignaciones/BarcosEnAmarres.jsx';

// La vista elegida queda en la dirección: se conserva al actualizar la página.
export default function Asignaciones() {
  const [parametros] = useSearchParams();
  const deEmpleados = parametros.get('ver') === 'empleados';
  const Vista = deEmpleados ? BarcosACargo : BarcosEnAmarres;

  return (
    <Vista>
      <nav className="vistas" aria-label="Asignaciones">
        <Link to="?" aria-current={deEmpleados ? undefined : 'page'}>
          Barcos en amarres
        </Link>
        <Link to="?ver=empleados" aria-current={deEmpleados ? 'page' : undefined}>
          Empleados a cargo
        </Link>
      </nav>
    </Vista>
  );
}
