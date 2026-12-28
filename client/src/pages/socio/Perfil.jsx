import Ficha from '../../components/Ficha.jsx';
import { formatoDni, formatoFecha } from '../../formato.js';

const CAMPOS = [
  ['DNI', (socio) => formatoDni(socio.dni)],
  ['Teléfono', (socio) => socio.telefono],
  ['Dirección', (socio) => socio.direccion],
  ['En el club desde', (socio) => formatoFecha(socio.fechaIngreso)],
];

const anioDeIngreso = (socio) => new Date(socio.fechaIngreso).getUTCFullYear();

export default function PerfilSocio() {
  return (
    <Ficha titulo="Mi perfil" ruta="/socio/perfil" destacado={anioDeIngreso} campos={CAMPOS} />
  );
}
