import Gestion from '../../components/Gestion.jsx';
import { formatoDni, formatoFechaCorta } from '../../formato.js';

const COLUMNAS = [
  { titulo: 'Nombre', valor: ({ nombre }) => nombre },
  { titulo: 'DNI', valor: ({ dni }) => formatoDni(dni) },
  { titulo: 'Teléfono', valor: ({ telefono }) => telefono },
  { titulo: 'En el club desde', valor: ({ fechaIngreso }) => formatoFechaCorta(fechaIngreso) },
  { titulo: 'Cuenta', valor: ({ tieneCuenta }) => (tieneCuenta ? 'Sí' : 'No') },
];

const CAMPOS = [
  { nombre: 'nombre', etiqueta: 'Nombre y apellido' },
  { nombre: 'dni', etiqueta: 'DNI' },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'direccion', etiqueta: 'Dirección' },
  { nombre: 'fechaIngreso', etiqueta: 'Fecha de ingreso', tipo: 'date' },
];

const QUITAR = {
  accion: 'Dar de baja',
  explicacion: 'Deja de aparecer en las listas y, si tiene cuenta, ya no puede entrar. Se puede reactivar.',
  hecho: 'baja registrada',
};

export default function Socios() {
  return (
    <Gestion
      titulo="Socios"
      ruta="/admin/socios"
      agregar="Agregar socio"
      nombreDe={({ nombre }) => nombre}
      buscarEn={({ nombre, dni }) => `${nombre} ${dni} ${formatoDni(dni)}`}
      columnas={COLUMNAS}
      campos={CAMPOS}
      quitar={QUITAR}
    />
  );
}
