import { useState } from 'react';
import { api } from '../api.js';
import { Aviso } from '../components/Avisos.jsx';
import { useSesion } from '../sesion/SesionContext.js';

export default function CambiarClave() {
  const { reintentar } = useSesion();
  const [resultado, setResultado] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function alEnviar(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const { actual, nueva, repetida } = Object.fromEntries(new FormData(formulario));
    if (nueva !== repetida) {
      setResultado({ tipo: 'error', mensaje: 'Las dos claves nuevas no coinciden' });
      return;
    }

    setResultado(null);
    setEnviando(true);
    try {
      await api('/auth/clave', { metodo: 'PATCH', datos: { actual, nueva } });
      formulario.reset();
      setResultado({ tipo: 'ok', mensaje: 'Clave cambiada. Se cerraron tus otras sesiones.' });
    } catch (error) {
      if (error.estado === 401) reintentar();
      else setResultado({ tipo: 'error', mensaje: error.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1>Cambiar clave</h1>
      <form className="formulario" onSubmit={alEnviar}>
        <label>
          Clave actual
          <input name="actual" type="password" autoComplete="current-password" required />
        </label>
        <label>
          Clave nueva, de 8 caracteres o más
          <input name="nueva" type="password" autoComplete="new-password" minLength={8} required />
        </label>
        <label>
          Repetí la clave nueva
          <input name="repetida" type="password" autoComplete="new-password" minLength={8} required />
        </label>
        {resultado && <Aviso tipo={resultado.tipo}>{resultado.mensaje}</Aviso>}
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? 'Cambiando…' : 'Cambiar clave'}
        </button>
      </form>
    </>
  );
}
