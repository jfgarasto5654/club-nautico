import Ficha from '../../components/Ficha.jsx';

const CAMPOS = [
  ['Especialidad', (empleado) => empleado.especialidad],
  ['Teléfono', (empleado) => empleado.telefono],
  ['Dirección', (empleado) => empleado.direccion],
];

const codigo = (empleado) => empleado.codigo;

export default function PerfilEmpleado() {
  return <Ficha titulo="Mi perfil" ruta="/empleado/perfil" destacado={codigo} campos={CAMPOS} />;
}
