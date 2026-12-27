import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { AREAS } from '../areas.js';
import { Aviso, SinConexion } from '../components/Avisos.jsx';
import Bandera from '../components/Bandera.jsx';
import { useSesion } from '../sesion/SesionContext.js';

export default function Ingreso() {
  const { cargando, usuario, error: errorDeSesion, ingresar } = useSesion();
  const { state } = useLocation();
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (cargando) return <p className="cargando">Comprobando tu sesión…</p>;
  if (errorDeSesion) return <SinConexion />;
  if (usuario) {
    const { ruta } = AREAS[usuario.rol];
    // Vuelve a la pantalla que se quiso abrir, si es de su área.
    const destino = state?.desde?.startsWith(`${ruta}/`) ? state.desde : ruta;
    return <Navigate to={destino} replace />;
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    setError(null);
    setEnviando(true);
    try {
      await ingresar(formulario.get('email'), formulario.get('clave'));
    } catch (fallo) {
      setError(fallo.message);
      setEnviando(false);
    }
  }

  return (
    <div className="ingreso">
      <div className="driza" aria-hidden="true">
        {['C', 'L', 'U', 'B'].map((letra) => (
          <Bandera key={letra} letra={letra} lado={88} />
        ))}
      </div>
      <main>
        <h1>Club náutico</h1>
        <p>Ingresá con la cuenta que te dio la administración.</p>
        <form className="formulario" onSubmit={alEnviar}>
          <label>
            Correo
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Clave
            <input name="clave" type="password" autoComplete="current-password" required />
          </label>
          {error && <Aviso>{error}</Aviso>}
          <button type="submit" className="boton" disabled={enviando}>
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </main>
    </div>
  );
}
