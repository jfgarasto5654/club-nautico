import Ficha from '../../components/Ficha.jsx';

const CAMPOS = [
  ['Nombre', (empleado) => empleado.nombre],
  ['Código', (empleado) => empleado.codigo],
  ['Especialidad', (empleado) => empleado.especialidad],
  ['Dirección', (empleado) => empleado.direccion],
  ['Teléfono', (empleado) => empleado.telefono],
];

export default function PerfilEmpleado() {
  return <Ficha titulo="Mi perfil" ruta="/empleado/perfil" campos={CAMPOS} />;
}
