import Gestion from '../../../components/Gestion.jsx';
import { EMPLEADO, ZONA } from '../listas.js';

const nombres = ({ embarcaciones }) => embarcaciones.map(({ nombre }) => nombre).join(', ');

const COLUMNAS = [
  { titulo: 'Empleado', valor: ({ empleado }) => empleado.nombre },
  { titulo: 'Zona', valor: ({ zona }) => zona.letra },
  { titulo: 'Cantidad', valor: ({ cantidadBarcos }) => cantidadBarcos },
  { titulo: 'Barcos a cargo', valor: (asignacion) => nombres(asignacion) || 'Ninguno' },
];

// Solo se ofrecen los barcos amarrados en la zona elegida.
const barcoDeLaZona = ({ _id, nombre, actual }, { zona }) =>
  actual?.zona === zona ? { valor: _id, texto: `${nombre}, en ${actual.codigo}` } : null;

const CAMPOS = [
  { nombre: 'empleado', etiqueta: 'Empleado', soloAlta: true, ...EMPLEADO },
  { nombre: 'zona', etiqueta: 'Zona', soloAlta: true, ...ZONA },
  {
    nombre: 'embarcaciones',
    etiqueta: 'Barcos a cargo',
    tipo: 'casillas',
    ruta: '/admin/asignaciones-amarre',
    opcion: barcoDeLaZona,
    vacio: 'En esta zona no hay barcos amarrados.',
    si: ({ zona }) => Boolean(zona),
  },
];

const QUITAR = {
  accion: 'Quitar zona',
  explicacion: 'Deja de tener a cargo los barcos de esta zona. Los barcos siguen en sus amarres.',
  hecho: 'zona quitada',
};

export default function BarcosACargo({ children }) {
  return (
    <Gestion
      titulo="Asignaciones"
      ruta="/admin/asignaciones-empleado"
      agregar="Asignar zona a un empleado"
      nombreDe={({ empleado, zona }) => `${empleado.nombre}, zona ${zona.letra}`}
      buscarEn={(asignacion) =>
        `${asignacion.empleado.nombre} zona ${asignacion.zona.letra} ${nombres(asignacion)}`
      }
      columnas={COLUMNAS}
      campos={CAMPOS}
      valoresDe={({ zona, embarcaciones }) => ({
        zona: zona._id,
        embarcaciones: embarcaciones.map(({ _id }) => _id),
      })}
      quitar={QUITAR}
    >
      {children}
    </Gestion>
  );
}
