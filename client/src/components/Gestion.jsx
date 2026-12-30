import { useState } from 'react';
import { api } from '../api.js';
import { coincide } from '../formato.js';
import { useDatos } from '../sesion/useDatos.js';
import { Aviso } from './Avisos.jsx';
import Buscador from './Buscador.jsx';
import Confirmacion from './Confirmacion.jsx';
import Dialogo from './Dialogo.jsx';
import Formulario from './Formulario.jsx';
import Pagina from './Pagina.jsx';
import Tabla from './Tabla.jsx';

function ClaveTemporal({ email, clave, alCerrar }) {
  return (
    <Dialogo titulo="Clave temporal" alCerrar={alCerrar}>
      <p>
        Pasale esta clave a <strong>{email}</strong>. No se vuelve a mostrar.
      </p>
      <p className="clave-temporal">{clave}</p>
      <p>Pedile que la cambie desde Cambiar clave cuando entre.</p>
      <div className="botones">
        <button type="button" className="boton" onClick={alCerrar}>
          Ya la anoté
        </button>
      </div>
    </Dialogo>
  );
}

// Pantalla para cargar, editar y quitar registros. Cada sección pasa su configuración: ver pages/admin.
export default function Gestion({
  titulo,
  ruta,
  agregar,
  nombreDe,
  buscarEn,
  columnas,
  campos,
  valoresDe = (fila) => fila,
  quitar,
  conClave = false,
  children,
}) {
  const { datos, error, recargar } = useDatos(ruta);
  const [busqueda, setBusqueda] = useState('');
  const [verBajas, setVerBajas] = useState(false);
  const [abierto, setAbierto] = useState(null);
  const [aviso, setAviso] = useState(null);

  const cerrar = () => setAbierto(null);
  const abrir = (cual) => {
    setAviso(null);
    setAbierto(cual);
  };
  const terminar = (mensaje, siguiente = null) => {
    setAbierto(siguiente);
    setAviso(mensaje);
    recargar();
  };

  async function guardar(valores) {
    const fila = abierto.fila;
    const respuesta = fila
      ? await api(`${ruta}/${fila._id}`, { metodo: 'PATCH', datos: valores })
      : await api(ruta, { metodo: 'POST', datos: valores });
    terminar(
      'Los datos se guardaron.',
      respuesta.claveTemporal && {
        que: 'clave',
        email: respuesta.email,
        clave: respuesta.claveTemporal,
      },
    );
  }

  async function confirmarQuitar() {
    await api(`${ruta}/${abierto.fila._id}`, { metodo: 'DELETE' });
    terminar(`${nombreDe(abierto.fila)}: ${quitar.hecho}.`);
  }

  async function reactivar(fila) {
    setAviso(null);
    try {
      await api(`${ruta}/${fila._id}`, { metodo: 'PATCH', datos: { activo: true } });
      terminar(`${nombreDe(fila)} está activo de nuevo.`);
    } catch (fallo) {
      setAviso(fallo);
    }
  }

  async function restablecer() {
    const { claveTemporal } = await api(`${ruta}/${abierto.fila._id}/restablecer-clave`, {
      metodo: 'POST',
    });
    setAbierto({ que: 'clave', email: abierto.fila.email, clave: claveTemporal });
  }

  const filas = (datos ?? []).filter(
    (fila) => (verBajas || fila.activo !== false) && coincide(buscarEn(fila), busqueda),
  );
  const hayBajas = datos?.some(({ activo }) => activo === false);

  const acciones = (fila) =>
    fila.activo === false ? (
      <button type="button" onClick={() => reactivar(fila)}>
        Reactivar<span className="solo-lector"> {nombreDe(fila)}</span>
      </button>
    ) : (
      <>
        <button type="button" onClick={() => abrir({ que: 'formulario', fila })}>
          Editar<span className="solo-lector"> {nombreDe(fila)}</span>
        </button>
        {conClave && !fila.soyYo && (
          <button type="button" onClick={() => abrir({ que: 'restablecer', fila })}>
            Nueva clave<span className="solo-lector"> para {nombreDe(fila)}</span>
          </button>
        )}
        {!fila.soyYo && (
          <button type="button" onClick={() => abrir({ que: 'quitar', fila })}>
            {quitar.accion}
            <span className="solo-lector"> {nombreDe(fila)}</span>
          </button>
        )}
      </>
    );

  return (
    <Pagina titulo={titulo}>
      <section className="tarjeta">
        {children}
        <div className="herramientas">
          <Buscador valor={busqueda} alCambiar={setBusqueda} />
          {hayBajas && (
            <label className="casilla">
              <input
                type="checkbox"
                checked={verBajas}
                onChange={(evento) => setVerBajas(evento.target.checked)}
              />
              Ver dados de baja
            </label>
          )}
          <button type="button" className="boton" onClick={() => abrir({ que: 'formulario' })}>
            {agregar}
          </button>
        </div>

        {aviso && (
          <Aviso tipo={aviso instanceof Error ? 'error' : 'ok'}>{aviso.message ?? aviso}</Aviso>
        )}
        {error && <Aviso>{error}</Aviso>}
        {!error && !datos && <p>Cargando…</p>}
        {datos && filas.length === 0 && (
          <p>{busqueda ? `No hay resultados para "${busqueda}".` : 'Todavía no hay nada cargado.'}</p>
        )}
        {filas.length > 0 && <Tabla columnas={columnas} filas={filas} acciones={acciones} />}
      </section>

      {abierto?.que === 'formulario' && (
        <Dialogo
          titulo={abierto.fila ? `Editar: ${nombreDe(abierto.fila)}` : agregar}
          alCerrar={cerrar}
        >
          <Formulario
            campos={campos.filter(({ soloAlta }) => !soloAlta || !abierto.fila)}
            inicial={abierto.fila && valoresDe(abierto.fila)}
            guardar={guardar}
            alCancelar={cerrar}
          />
        </Dialogo>
      )}
      {abierto?.que === 'quitar' && (
        <Confirmacion
          titulo={`${quitar.accion}: ${nombreDe(abierto.fila)}`}
          texto={quitar.explicacion}
          accion={quitar.accion}
          confirmar={confirmarQuitar}
          alCerrar={cerrar}
        />
      )}
      {abierto?.que === 'restablecer' && (
        <Confirmacion
          titulo={`Nueva clave: ${nombreDe(abierto.fila)}`}
          texto="La clave actual deja de funcionar y se cierran sus sesiones."
          accion="Generar clave"
          confirmar={restablecer}
          alCerrar={cerrar}
        />
      )}
      {abierto?.que === 'clave' && <ClaveTemporal {...abierto} alCerrar={cerrar} />}
    </Pagina>
  );
}
