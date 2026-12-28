import { useEffect, useId, useRef } from 'react';

// Ventana sobre la página. El navegador se ocupa del foco y de cerrarla con Escape.
export default function Dialogo({ titulo, alCerrar, children }) {
  const dialogo = useRef(null);
  const id = useId();

  useEffect(() => {
    const elemento = dialogo.current;
    elemento.showModal();
    return () => elemento.close();
  }, []);

  function alCancelar(evento) {
    evento.preventDefault();
    alCerrar();
  }

  return (
    <dialog ref={dialogo} className="dialogo" aria-labelledby={id} onCancel={alCancelar}>
      <h2 id={id}>{titulo}</h2>
      {children}
    </dialog>
  );
}
