import { useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation } from 'react-router';
import { AREAS } from '../areas.js';
import { useSesion } from '../sesion/SesionContext.js';
import { Aviso, SinConexion } from './Avisos.jsx';

// Marco común de las tres áreas. La web oculta lo ajeno; quien lo impide de verdad es la API.
export default function Area({ rol }) {
  const { cargando, usuario, error, salir } = useSesion();
  const [errorAlSalir, setErrorAlSalir] = useState(null);
  const { pathname } = useLocation();

  if (cargando) return <p className="cargando">Comprobando tu sesión…</p>;
  if (error) return <SinConexion />;
  if (!usuario) return <Navigate to="/ingresar" replace state={{ desde: pathname }} />;
  if (usuario.rol !== rol) return <Navigate to={AREAS[usuario.rol].ruta} replace />;

  const area = AREAS[rol];

  async function alSalir() {
    try {
      await salir();
    } catch (fallo) {
      setErrorAlSalir(fallo.message);
    }
  }

  return (
    <>
      <header className="encabezado">
        <div className="ancho encabezado-fila">
          <p className="marca">
            Club náutico <span>{area.titulo}</span>
          </p>
          <div className="cuenta">
            <span>{usuario.nombre}</span>
            <NavLink to={`${area.ruta}/clave`}>Cambiar clave</NavLink>
            <button type="button" onClick={alSalir}>
              Salir
            </button>
          </div>
        </div>
      </header>
      <nav className="pestanas" aria-label={area.titulo}>
        <ul className="ancho">
          {area.pestanas.map(({ ruta, nombre }) => (
            <li key={ruta}>
              <NavLink to={`${area.ruta}/${ruta}`}>{nombre}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="ancho contenido">
        {errorAlSalir && <Aviso>{errorAlSalir}</Aviso>}
        <Outlet />
      </main>
    </>
  );
}
