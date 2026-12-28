import Gestion from '../../components/Gestion.jsx';
import { formatoMetros } from '../../formato.js';
import { TIPO_DE_BARCO } from './listas.js';

const COLUMNAS = [
  { titulo: 'Zona', valor: ({ letra }) => letra },
  { titulo: 'Tipo de barco', valor: ({ tipoBarco }) => tipoBarco },
  { titulo: 'Profundidad', valor: ({ profundidad }) => formatoMetros(profundidad) },
  { titulo: 'Ancho de los amarres', valor: ({ anchoAmarres }) => formatoMetros(anchoAmarres) },
  { titulo: 'Amarres ocupados', valor: ({ ocupados, amarres }) => `${ocupados} de ${amarres}` },
];

const CAMPOS = [
  { nombre: 'letra', etiqueta: 'Letra', ayuda: 'Una sola letra, de la A a la Z.' },
  { nombre: 'tipoBarco', etiqueta: 'Tipo de barco', ...TIPO_DE_BARCO },
  { nombre: 'profundidad', etiqueta: 'Profundidad, en metros', tipo: 'decimal' },
  { nombre: 'anchoAmarres', etiqueta: 'Ancho de los amarres, en metros', tipo: 'decimal' },
];

const QUITAR = {
  accion: 'Borrar',
  explicacion: 'Solo se puede borrar una zona sin amarres ni empleados. No se puede deshacer.',
  hecho: 'zona borrada',
};

export default function Zonas() {
  return (
    <Gestion
      titulo="Zonas"
      ruta="/admin/zonas"
      agregar="Agregar zona"
      nombreDe={({ letra }) => `Zona ${letra}`}
      buscarEn={({ letra, tipoBarco }) => `zona ${letra} ${tipoBarco}`}
      columnas={COLUMNAS}
      campos={CAMPOS}
      quitar={QUITAR}
    />
  );
}
