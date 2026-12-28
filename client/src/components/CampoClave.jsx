import { useId, useState } from 'react';

// Campo de clave con un botón para ver lo que se escribió.
export default function CampoClave({ etiqueta, ...propiedades }) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-clave">
        <input id={id} type={visible ? 'text' : 'password'} required {...propiedades} />
        <button
          type="button"
          aria-label={visible ? 'Ocultar clave' : 'Mostrar clave'}
          onClick={() => setVisible(!visible)}
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
    </div>
  );
}
