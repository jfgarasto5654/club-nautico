import Gestion from '../../components/Gestion.jsx';
import { formatoNumero } from '../../formato.js';
import { SOCIO, ZONA } from './listas.js';

const COLUMNAS = [
  { titulo: 'Amarre', valor: ({ codigo }) => codigo },
  { titulo: 'Barco', valor: ({ barco }) => barco ?? 'Libre' },
  { titulo: 'Propietario', valor: ({ propietario }) => propietario?.nombre ?? 'El club' },
  { titulo: 'Agua', valor: ({ lecturaAgua }) => formatoNumero(lecturaAgua) },
  { titulo: 'Luz', valor: ({ lecturaLuz }) => formatoNumero(lecturaLuz) },
  {
    titulo: 'Mantenimiento',
    valor: ({ mantenimiento }) => (mantenimiento ? 'Contratado' : 'No contratado'),
  },
];

const CAMPOS = [
  { nombre: 'zona', etiqueta: 'Zona', soloAlta: true, ...ZONA },
  { nombre: 'numero', etiqueta: 'Número', tipo: 'entero' },
  { nombre: 'lecturaAgua', etiqueta: 'Lectura del contador de agua', tipo: 'decimal' },
  { nombre: 'lecturaLuz', etiqueta: 'Lectura del contador de luz', tipo: 'decimal' },
  {
    nombre: 'propietario',
    etiqueta: 'Propietario',
    ...SOCIO,
    vacio: 'El club',
    opcional: true,
  },
  {
    nombre: 'fechaCompra',
    etiqueta: 'Fecha de compra',
    tipo: 'date',
    si: ({ propietario }) => Boolean(propietario),
  },
  { nombre: 'mantenimiento', etiqueta: 'Tiene mantenimiento contratado', tipo: 'casilla' },
];

const QUITAR = {
  accion: 'Borrar',
  explicacion: 'Solo se puede borrar un amarre del club que nunca tuvo barcos. No se puede deshacer.',
  hecho: 'amarre borrado',
};

export default function Amarres() {
  return (
    <Gestion
      titulo="Amarres"
      ruta="/admin/amarres"
      agregar="Agregar amarre"
      nombreDe={({ codigo }) => `Amarre ${codigo}`}
      buscarEn={({ codigo, barco, propietario }) =>
        `${codigo} ${barco ?? 'libre'} ${propietario?.nombre ?? 'el club'}`
      }
      columnas={COLUMNAS}
      campos={CAMPOS}
      valoresDe={(amarre) => ({ ...amarre, propietario: amarre.propietario?._id })}
      quitar={QUITAR}
    />
  );
}
