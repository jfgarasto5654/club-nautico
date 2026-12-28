import { KeyRound, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation } from 'react-router';
import { AREAS } from '../areas.js';
import { useSesion } from '../sesion/SesionContext.js';
import { Aviso, SinConexion } from './Avisos.jsx';

// Marco común de las tres áreas. La web oculta lo ajeno; quien lo impide de verdad es la API.
export default function Area({ rol }) {
  const { cargando, usuario, error, salir } = useSesion();
  const [errorAlSalir, setErrorAlSalir] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { pathname } = useLocation();

  if (cargando) return <p className="cargando">Comprobando tu sesión…</p>;
  if (error) return <SinConexion />;
  if (!usuario) return <Navigate to="/ingresar" replace state={{ desde: pathname }} />;
  if (usuario.rol !== rol) return <Navigate to={AREAS[usuario.rol].ruta} replace />;

  const area = AREAS[rol];
  const cerrarMenu = () => setMenuAbierto(false);

  async function alSalir() {
    try {
      await salir();
    } catch (fallo) {
      cerrarMenu();
      setErrorAlSalir(fallo.message);
    }
  }

  return (
    <div className="area">
      <header className="lateral">
        <div className="lateral-cabecera">
          <p className="marca">Club náutico</p>
          {/* Solo se ve en pantallas chicas */}
          <button
            type="button"
            className="boton-menu"
            aria-expanded={menuAbierto}
            aria-controls="menu"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            {menuAbierto ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
        <div id="menu" className={menuAbierto ? 'menu menu-abierto' : 'menu'}>
          <nav aria-label="Secciones">
            <ul>
              {area.secciones.map(({ ruta, nombre, Icono }) => (
                <li key={ruta}>
                  <NavLink to={`${area.ruta}/${ruta}`} className="enlace" onClick={cerrarMenu}>
                    <Icono size={20} aria-hidden="true" />
                    {nombre}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="cuenta">
            <div className="cuenta-datos">
              <strong>{usuario.nombre}</strong>
              <span>{area.titulo}</span>
            </div>
            <NavLink to={`${area.ruta}/clave`} className="enlace" onClick={cerrarMenu}>
              <KeyRound size={20} aria-hidden="true" />
              Cambiar clave
            </NavLink>
            <button type="button" className="enlace" onClick={alSalir}>
              <LogOut size={20} aria-hidden="true" />
              Salir
            </button>
          </div>
        </div>
      </header>
      <main className="contenido">
        {errorAlSalir && <Aviso>{errorAlSalir}</Aviso>}
        <Outlet />
      </main>
    </div>
  );
}
