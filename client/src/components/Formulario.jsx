import { useId, useState } from 'react';
import { useDatos } from '../sesion/useDatos.js';
import { Aviso } from './Avisos.jsx';

// Lista desplegable con opciones que vienen de la API.
function Lista({ ruta, opcion, vacio = 'Elegí una opción', ...propiedades }) {
  const { datos, error } = useDatos(ruta);
  if (error) return <Aviso>{error}</Aviso>;
  if (!datos) {
    return (
      <select disabled id={propiedades.id}>
        <option>Cargando…</option>
      </select>
    );
  }
  // La key obliga a crear la lista de nuevo: si no, React no marca el valor inicial.
  return (
    <select key="cargada" {...propiedades}>
      <option value="">{vacio}</option>
      {datos
        .map(opcion)
        .filter(Boolean)
        .map(({ valor, texto }) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
    </select>
  );
}

// Varias opciones para marcar, que vienen de la API y pueden depender de otro campo del formulario.
function Casillas({ campo, inicial = [], valores, error }) {
  const id = useId();
  const { datos, error: sinDatos } = useDatos(campo.ruta);
  const opciones = datos?.map((fila) => campo.opcion(fila, valores)).filter(Boolean);

  return (
    <fieldset className="campo casillas" aria-describedby={error ? `${id}-nota` : undefined}>
      <legend>{campo.etiqueta}</legend>
      {sinDatos && <Aviso>{sinDatos}</Aviso>}
      {!sinDatos && !datos && <p>Cargando…</p>}
      {opciones?.length === 0 && <p>{campo.vacio}</p>}
      {opciones?.map(({ valor, texto }) => (
        <label key={valor} className="casilla">
          <input
            type="checkbox"
            name={campo.nombre}
            value={valor}
            defaultChecked={inicial.includes(valor)}
          />
          {texto}
        </label>
      ))}
      {error && (
        <p id={`${id}-nota`} className="campo-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Campo({ campo, inicial, error }) {
  const id = useId();
  const { nombre, etiqueta, tipo = 'text', ayuda, ruta, opcion, opciones, vacio, opcional, max } =
    campo;
  const comunes = {
    id,
    name: nombre,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || ayuda ? `${id}-nota` : undefined,
  };

  if (tipo === 'casilla') {
    return (
      <label className="casilla">
        <input
          {...comunes}
          type="checkbox"
          required={campo.obligatoria}
          defaultChecked={inicial ?? false}
        />
        {etiqueta}
      </label>
    );
  }

  let control;
  if (tipo === 'lista') {
    control = (
      <Lista
        {...comunes}
        ruta={ruta}
        opcion={opcion}
        vacio={vacio}
        required={!opcional}
        defaultValue={inicial ?? ''}
      />
    );
  } else if (tipo === 'opciones') {
    control = (
      <select {...comunes} required defaultValue={inicial ?? ''}>
        <option value="">Elegí una opción</option>
        {opciones.map(([valor, texto]) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </select>
    );
  } else {
    const numero = tipo === 'decimal' || tipo === 'entero';
    control = (
      <input
        {...comunes}
        type={numero ? 'number' : tipo}
        step={tipo === 'decimal' ? '0.01' : undefined}
        min={numero ? 0 : undefined}
        max={max}
        required={!opcional}
        defaultValue={(tipo === 'date' ? inicial?.slice(0, 10) : inicial) ?? ''}
      />
    );
  }

  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {control}
      {(error || ayuda) && (
        <p id={`${id}-nota`} className={error ? 'campo-error' : undefined}>
          {error ?? ayuda}
        </p>
      )}
    </div>
  );
}

// Los campos vacíos viajan como null: así se puede borrar un dato opcional.
function leer(formulario, campos) {
  const datos = new FormData(formulario);
  const valorDe = ({ nombre, tipo }) => {
    if (tipo === 'casilla') return datos.has(nombre);
    if (tipo === 'casillas') return datos.getAll(nombre);
    return datos.get(nombre) || null;
  };
  return Object.fromEntries(campos.map((campo) => [campo.nombre, valorDe(campo)]));
}

// inicial: valores de cada campo. guardar: función que envía los datos y puede fallar con ErrorApi.
export default function Formulario({
  campos,
  inicial = {},
  guardar,
  alCancelar,
  accion = 'Guardar',
}) {
  const [valores, setValores] = useState(inicial);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const visibles = campos.filter(({ si }) => !si || si(valores));

  async function alEnviar(evento) {
    evento.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      // Lo que dejó de corresponder, como la fecha de compra sin propietario, se envía vacío.
      await guardar(leer(evento.currentTarget, campos));
    } catch (fallo) {
      setError(fallo);
      setEnviando(false);
    }
  }

  // Si el error es de un campo que no está a la vista, se muestra el mensaje general.
  const enCampos = error?.campos && visibles.some(({ nombre }) => error.campos[nombre]);

  return (
    <form
      className="formulario"
      onSubmit={alEnviar}
      onChange={(evento) => setValores({ ...inicial, ...leer(evento.currentTarget, visibles) })}
    >
      <div className="campos">
        {visibles.map((campo) => {
          const Control = campo.tipo === 'casillas' ? Casillas : Campo;
          return (
            <Control
              key={campo.nombre}
              campo={campo}
              inicial={inicial[campo.nombre]}
              valores={valores}
              error={error?.campos?.[campo.nombre]}
            />
          );
        })}
      </div>
      {error && <Aviso>{enCampos ? 'Revisá los datos marcados' : error.message}</Aviso>}
      <div className="botones">
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? 'Guardando…' : accion}
        </button>
        <button type="button" className="boton boton-secundario" onClick={alCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
