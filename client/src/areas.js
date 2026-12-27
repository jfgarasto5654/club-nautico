import InicioAdmin from './pages/admin/Inicio.jsx';
import PerfilEmpleado from './pages/empleado/Perfil.jsx';
import PerfilSocio from './pages/socio/Perfil.jsx';

// Las pestañas de cada área. Las que no tienen Pagina muestran en qué etapa se construyen.
export const AREAS = {
  socio: {
    ruta: '/socio',
    titulo: 'Área de socios',
    pestanas: [
      { ruta: 'perfil', nombre: 'Mi perfil', Pagina: PerfilSocio },
      { ruta: 'barcos', nombre: 'Mis barcos', etapa: 6 },
      { ruta: 'amarres', nombre: 'Mis amarres', etapa: 6 },
      { ruta: 'zonas', nombre: 'Zonas', etapa: 6 },
    ],
  },
  empleado: {
    ruta: '/empleado',
    titulo: 'Área de empleados',
    pestanas: [
      { ruta: 'perfil', nombre: 'Mi perfil', Pagina: PerfilEmpleado },
      { ruta: 'zonas', nombre: 'Mis zonas', etapa: 6 },
      { ruta: 'barcos', nombre: 'Barcos a mi cargo', etapa: 6 },
    ],
  },
  admin: {
    ruta: '/admin',
    titulo: 'Administración',
    pestanas: [
      { ruta: 'inicio', nombre: 'Inicio', Pagina: InicioAdmin },
      { ruta: 'socios', nombre: 'Socios', etapa: 4 },
      { ruta: 'barcos', nombre: 'Barcos', etapa: 4 },
      { ruta: 'zonas', nombre: 'Zonas', etapa: 4 },
      { ruta: 'amarres', nombre: 'Amarres', etapa: 4 },
      { ruta: 'empleados', nombre: 'Empleados', etapa: 4 },
      { ruta: 'asignaciones', nombre: 'Asignaciones', etapa: 5 },
      { ruta: 'usuarios', nombre: 'Usuarios', etapa: 4 },
    ],
  },
};
