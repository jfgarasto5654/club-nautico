import Ficha from '../../components/Ficha.jsx';
import { formatoDni, formatoFecha } from '../../formato.js';

const CAMPOS = [
  ['Nombre', (socio) => socio.nombre],
  ['DNI', (socio) => formatoDni(socio.dni)],
  ['Dirección', (socio) => socio.direccion],
  ['Teléfono', (socio) => socio.telefono],
  ['Ingreso al club', (socio) => formatoFecha(socio.fechaIngreso)],
];

export default function PerfilSocio() {
  return <Ficha titulo="Mi perfil" ruta="/socio/perfil" campos={CAMPOS} />;
}
