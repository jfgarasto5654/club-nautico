import { NavLink, useParams } from 'react-router';
import { Aviso } from '../../../components/Avisos.jsx';
import { useDatos } from '../../../sesion/useDatos.js';
import Carteles from './Carteles.jsx';
import { armarPuestos } from './comun.jsx';
import Foto from './Foto.jsx';
import Plano from './Plano.jsx';
import './pruebas.css';

const VERSIONES = {
  a: ['A: carteles', Carteles],
  b: ['B: plano', Plano],
  c: ['C: foto', Foto],
};

function Contenido({ version, datos }) {
  const puestos = armarPuestos(datos);
  if (puestos.length === 0) {
    return (
      <>
        <h1>Tus barcos en el club</h1>
        <p>
          No tenés barcos ni amarres registrados. Pedile a la administración que registre tu barco y le
          asigne un amarre.
        </p>
      </>
    );
  }
  const [, Version] = VERSIONES[version] ?? VERSIONES.a;
  return <Version puestos={puestos} />;
}

// Páginas de prueba para elegir el inicio del socio. Al elegir una, esta carpeta se descarta.
export default function Prueba() {
  const { version } = useParams();
  const { datos, error } = useDatos('/socio/perfil');

  return (
    <div className="prueba">
      <nav className="prueba-selector" aria-label="Versiones de prueba">
        {Object.entries(VERSIONES).map(([letra, [nombre]]) => (
          <NavLink key={letra} to={`/socio/inicio/${letra}`}>
            {nombre}
          </NavLink>
        ))}
      </nav>
      {error && <Aviso>{error}</Aviso>}
      {!error && !datos && <p>Cargando tus barcos…</p>}
      {datos && <Contenido version={version} datos={datos} />}
    </div>
  );
}
