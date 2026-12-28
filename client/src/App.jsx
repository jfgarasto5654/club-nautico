import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AREAS } from './areas.js';
import Area from './components/Area.jsx';
import CambiarClave from './pages/CambiarClave.jsx';
import Ingreso from './pages/Ingreso.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import Pendiente from './pages/Pendiente.jsx';
import Portada from './pages/Portada.jsx';
import SesionProvider from './sesion/SesionProvider.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <SesionProvider>
        <Routes>
          <Route path="/" element={<Portada />} />
          <Route path="/ingresar" element={<Ingreso />} />
          {Object.entries(AREAS).map(([rol, area]) => (
            <Route key={rol} path={area.ruta} element={<Area rol={rol} />}>
              <Route index element={<Navigate to={area.secciones[0].ruta} replace />} />
              {area.secciones.map(({ ruta, nombre, Pagina, etapa }) => (
                <Route
                  key={ruta}
                  path={ruta}
                  element={Pagina ? <Pagina /> : <Pendiente nombre={nombre} etapa={etapa} />}
                />
              ))}
              <Route path="clave" element={<CambiarClave />} />
            </Route>
          ))}
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </SesionProvider>
    </BrowserRouter>
  );
}
