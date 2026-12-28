import Gestion from '../../components/Gestion.jsx';

const COLUMNAS = [
  { titulo: 'Nombre', valor: ({ nombre }) => nombre },
  { titulo: 'Código', valor: ({ codigo }) => codigo },
  { titulo: 'Especialidad', valor: ({ especialidad }) => especialidad },
  { titulo: 'Teléfono', valor: ({ telefono }) => telefono },
  { titulo: 'Zonas', valor: ({ zonas }) => zonas.join(', ') || 'Ninguna' },
  { titulo: 'Cuenta', valor: ({ tieneCuenta }) => (tieneCuenta ? 'Sí' : 'No') },
];

const CAMPOS = [
  { nombre: 'nombre', etiqueta: 'Nombre y apellido' },
  { nombre: 'codigo', etiqueta: 'Código' },
  { nombre: 'especialidad', etiqueta: 'Especialidad' },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'direccion', etiqueta: 'Dirección' },
];

const QUITAR = {
  accion: 'Dar de baja',
  explicacion: 'Deja de aparecer en las listas y, si tiene cuenta, ya no puede entrar. Se puede reactivar.',
  hecho: 'baja registrada',
};

export default function Empleados() {
  return (
    <Gestion
      titulo="Empleados"
      ruta="/admin/empleados"
      agregar="Agregar empleado"
      nombreDe={({ nombre }) => nombre}
      buscarEn={({ nombre, codigo, especialidad }) => `${nombre} ${codigo} ${especialidad}`}
      columnas={COLUMNAS}
      campos={CAMPOS}
      quitar={QUITAR}
    />
  );
}
