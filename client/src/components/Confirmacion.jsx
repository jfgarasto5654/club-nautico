import { useState } from 'react';
import { Aviso } from './Avisos.jsx';
import Dialogo from './Dialogo.jsx';

// Pregunta antes de una acción. Si la API la rechaza, muestra el motivo ahí mismo.
export default function Confirmacion({ titulo, texto, accion, confirmar, alCerrar }) {
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function alConfirmar() {
    setError(null);
    setEnviando(true);
    try {
      await confirmar();
    } catch (fallo) {
      setError(fallo.message);
      setEnviando(false);
    }
  }

  return (
    <Dialogo titulo={titulo} alCerrar={alCerrar}>
      <p>{texto}</p>
      {error && <Aviso>{error}</Aviso>}
      <div className="botones">
        <button type="button" className="boton" onClick={alConfirmar} disabled={enviando}>
          {accion}
        </button>
        <button type="button" className="boton boton-secundario" onClick={alCerrar}>
          Cancelar
        </button>
      </div>
    </Dialogo>
  );
}
