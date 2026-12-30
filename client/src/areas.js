import {
  Anchor,
  ArrowLeftRight,
  CircleUserRound,
  House,
  IdCard,
  LayoutDashboard,
  Map,
  Sailboat,
  UserRound,
  UsersRound,
} from 'lucide-react';
import Amarres from './pages/admin/Amarres.jsx';
import Asignaciones from './pages/admin/Asignaciones.jsx';
import Barcos from './pages/admin/Barcos.jsx';
import Empleados from './pages/admin/Empleados.jsx';
import InicioAdmin from './pages/admin/Inicio.jsx';
import Socios from './pages/admin/Socios.jsx';
import Usuarios from './pages/admin/Usuarios.jsx';
import Zonas from './pages/admin/Zonas.jsx';
import BarcosEmpleado from './pages/empleado/Barcos.jsx';
import PerfilEmpleado from './pages/empleado/Perfil.jsx';
import ZonaEmpleado from './pages/empleado/Zona.jsx';
import ZonasEmpleado from './pages/empleado/Zonas.jsx';
import AmarresSocio from './pages/socio/Amarres.jsx';
import BarcosSocio from './pages/socio/Barcos.jsx';
import InicioSocio from './pages/socio/Inicio.jsx';
import PerfilSocio from './pages/socio/Perfil.jsx';
import ZonasSocio from './pages/socio/Zonas.jsx';

// Las secciones de cada área, en el orden del menú. Al entrar se abre la primera.
// Detalle es la pantalla de un registro de la sección: /empleado/zonas/:id.
export const AREAS = {
  socio: {
    ruta: '/socio',
    titulo: 'Socio',
    secciones: [
      { ruta: 'inicio', nombre: 'Inicio', Icono: House, Pagina: InicioSocio },
      { ruta: 'barcos', nombre: 'Mis barcos', Icono: Sailboat, Pagina: BarcosSocio },
      { ruta: 'amarres', nombre: 'Mis amarres', Icono: Anchor, Pagina: AmarresSocio },
      { ruta: 'zonas', nombre: 'Zonas', Icono: Map, Pagina: ZonasSocio },
      { ruta: 'perfil', nombre: 'Mi perfil', Icono: UserRound, Pagina: PerfilSocio },
    ],
  },
  empleado: {
    ruta: '/empleado',
    titulo: 'Empleado',
    secciones: [
      {
        ruta: 'zonas',
        nombre: 'Mis zonas',
        Icono: Map,
        Pagina: ZonasEmpleado,
        Detalle: ZonaEmpleado,
      },
      { ruta: 'barcos', nombre: 'Barcos a mi cargo', Icono: Sailboat, Pagina: BarcosEmpleado },
      { ruta: 'perfil', nombre: 'Mi perfil', Icono: UserRound, Pagina: PerfilEmpleado },
    ],
  },
  admin: {
    ruta: '/admin',
    titulo: 'Administración',
    secciones: [
      { ruta: 'inicio', nombre: 'Inicio', Icono: LayoutDashboard, Pagina: InicioAdmin },
      { ruta: 'socios', nombre: 'Socios', Icono: UsersRound, Pagina: Socios },
      { ruta: 'barcos', nombre: 'Barcos', Icono: Sailboat, Pagina: Barcos },
      { ruta: 'zonas', nombre: 'Zonas', Icono: Map, Pagina: Zonas },
      { ruta: 'amarres', nombre: 'Amarres', Icono: Anchor, Pagina: Amarres },
      { ruta: 'empleados', nombre: 'Empleados', Icono: IdCard, Pagina: Empleados },
      { ruta: 'asignaciones', nombre: 'Asignaciones', Icono: ArrowLeftRight, Pagina: Asignaciones },
      { ruta: 'usuarios', nombre: 'Usuarios', Icono: CircleUserRound, Pagina: Usuarios },
    ],
  },
};
