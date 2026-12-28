import Gestion from '../../components/Gestion.jsx';
import { formatoNumero } from '../../formato.js';
import { SOCIO, TIPO_DE_BARCO } from './listas.js';

const COLUMNAS = [
  { titulo: 'Barco', valor: ({ nombre }) => nombre },
  { titulo: 'Amarre', valor: ({ amarre }) => (amarre ? <strong>{amarre}</strong> : 'Sin amarre') },
  { titulo: 'Titular', valor: ({ socio }) => socio.nombre },
  { titulo: 'Tipo', valor: ({ tipo }) => tipo },
  { titulo: 'Matrícula', valor: ({ matricula }) => matricula },
  {
    titulo: 'Eslora, manga y calado',
    valor: ({ eslora, manga, calado }) =>
      `${[eslora, manga, calado].map(formatoNumero).join(' × ')} m`,
  },
];

const CAMPOS = [
  { nombre: 'nombre', etiqueta: 'Nombre del barco' },
  { nombre: 'matricula', etiqueta: 'Matrícula' },
  { nombre: 'tipo', etiqueta: 'Tipo', ...TIPO_DE_BARCO },
  { nombre: 'socio', etiqueta: 'Titular', ...SOCIO },
  { nombre: 'eslora', etiqueta: 'Eslora, en metros', tipo: 'decimal' },
  { nombre: 'manga', etiqueta: 'Manga, en metros', tipo: 'decimal' },
  { nombre: 'calado', etiqueta: 'Calado, en metros', tipo: 'decimal' },
];

const QUITAR = {
  accion: 'Dar de baja',
  explicacion: 'Deja de aparecer en las listas y conserva su historial de amarres. Se puede reactivar.',
  hecho: 'baja registrada',
};

export default function Barcos() {
  return (
    <Gestion
      titulo="Barcos"
      ruta="/admin/embarcaciones"
      agregar="Agregar barco"
      nombreDe={({ nombre }) => nombre}
      buscarEn={({ nombre, matricula, socio, amarre, tipo }) =>
        `${nombre} ${matricula} ${socio.nombre} ${amarre ?? 'sin amarre'} ${tipo}`
      }
      columnas={COLUMNAS}
      campos={CAMPOS}
      valoresDe={(barco) => ({ ...barco, socio: barco.socio._id })}
      quitar={QUITAR}
    />
  );
}
