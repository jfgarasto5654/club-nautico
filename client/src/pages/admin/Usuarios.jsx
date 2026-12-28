import Gestion from '../../components/Gestion.jsx';
import { EMPLEADO_SIN_CUENTA, SOCIO_SIN_CUENTA } from './listas.js';

const ROLES = [
  ['socio', 'Socio'],
  ['empleado', 'Empleado'],
  ['admin', 'Administración'],
];
const nombreDelRol = Object.fromEntries(ROLES);

const COLUMNAS = [
  { titulo: 'Correo', valor: ({ email, soyYo }) => (soyYo ? `${email} (tu cuenta)` : email) },
  { titulo: 'Rol', valor: ({ rol }) => nombreDelRol[rol] },
  { titulo: 'Persona', valor: ({ persona }) => persona ?? 'Sin vincular' },
];

const CAMPOS = [
  { nombre: 'email', etiqueta: 'Correo', tipo: 'email' },
  { nombre: 'rol', etiqueta: 'Rol', tipo: 'opciones', opciones: ROLES, soloAlta: true },
  {
    nombre: 'socio',
    etiqueta: 'Socio',
    ...SOCIO_SIN_CUENTA,
    soloAlta: true,
    ayuda: 'Aparecen los socios activos que no tienen cuenta.',
    si: ({ rol }) => rol === 'socio',
  },
  {
    nombre: 'empleado',
    etiqueta: 'Empleado',
    ...EMPLEADO_SIN_CUENTA,
    soloAlta: true,
    ayuda: 'Aparecen los empleados activos que no tienen cuenta.',
    si: ({ rol }) => rol === 'empleado',
  },
];

const QUITAR = {
  accion: 'Dar de baja',
  explicacion: 'La persona ya no puede entrar al sistema. Se puede reactivar.',
  hecho: 'baja registrada',
};

export default function Usuarios() {
  return (
    <Gestion
      titulo="Usuarios"
      ruta="/admin/usuarios"
      agregar="Crear cuenta"
      nombreDe={({ email }) => email}
      buscarEn={({ email, rol, persona }) => `${email} ${nombreDelRol[rol]} ${persona ?? ''}`}
      columnas={COLUMNAS}
      campos={CAMPOS}
      quitar={QUITAR}
      conClave
    />
  );
}
