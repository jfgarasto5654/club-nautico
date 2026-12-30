import { useState } from 'react';
import { Aviso } from '../../../components/Avisos.jsx';
import Buscador from '../../../components/Buscador.jsx';
import Pagina from '../../../components/Pagina.jsx';
import Tabla from '../../../components/Tabla.jsx';
import { coincide, formatoFechaCorta, formatoLista } from '../../../formato.js';
import { useDatos } from '../../../sesion/useDatos.js';
import { ElegirAmarre, Historial, Liberar } from './dialogos.jsx';

const SIN_AMARRE = 'Sin amarre';
const DIALOGOS = { elegir: ElegirAmarre, liberar: Liberar, historial: Historial };

const COLUMNAS = [
  { titulo: 'Barco', valor: ({ nombre }) => nombre },
  {
    titulo: 'Amarre',
    valor: ({ actual }) => (actual ? <strong>{actual.codigo}</strong> : SIN_AMARRE),
  },
  { titulo: 'Desde', valor: ({ actual }) => (actual ? formatoFechaCorta(actual.desde) : '–') },
  { titulo: 'Titular', valor: ({ socio }) => socio.nombre },
  { titulo: 'A cargo de', valor: ({ empleados }) => formatoLista(empleados) || 'Nadie' },
];

const describir = ({ nombre, actual, socio, empleados }) =>
  [nombre, actual?.codigo ?? SIN_AMARRE, socio.nombre, ...empleados].join(' ');

// Al salir de una zona, el barco deja de estar a cargo de los empleados que lo atendían ahí.
function contarResultado({ hecho, dejaronDeAtenderlo }) {
  if (dejaronDeAtenderlo.length === 0) return hecho;
  return `${hecho} Dejó de estar a cargo de ${formatoLista(dejaronDeAtenderlo)}.`;
}

export default function BarcosEnAmarres({ children }) {
  const { datos, error, recargar } = useDatos('/admin/asignaciones-amarre');
  const [busqueda, setBusqueda] = useState('');
  const [soloSinAmarre, setSoloSinAmarre] = useState(false);
  const [abierto, setAbierto] = useState(null);
  const [aviso, setAviso] = useState(null);

  const abrir = (que, barco) => {
    setAviso(null);
    setAbierto({ que, barco });
  };
  const terminar = (resultado) => {
    setAbierto(null);
    setAviso(contarResultado(resultado));
    recargar();
  };

  const filas = (datos ?? []).filter(
    (barco) => !(soloSinAmarre && barco.actual) && coincide(describir(barco), busqueda),
  );

  const boton = (que, texto, barco) => (
    <button type="button" onClick={() => abrir(que, barco)}>
      {texto}
      <span className="solo-lector"> {barco.nombre}</span>
    </button>
  );
  const acciones = (barco) => (
    <>
      {boton('elegir', barco.actual ? 'Mudar' : 'Asignar amarre', barco)}
      {barco.actual && boton('liberar', 'Liberar', barco)}
      {barco.historial.length > 0 && boton('historial', 'Historial', barco)}
    </>
  );

  const Dialogo = abierto && DIALOGOS[abierto.que];

  return (
    <Pagina titulo="Asignaciones">
      <section className="tarjeta">
        {children}
        <div className="herramientas">
          <Buscador valor={busqueda} alCambiar={setBusqueda} />
          <label className="casilla">
            <input
              type="checkbox"
              checked={soloSinAmarre}
              onChange={(evento) => setSoloSinAmarre(evento.target.checked)}
            />
            Ver solo los que no tienen amarre
          </label>
        </div>

        {aviso && <Aviso tipo="ok">{aviso}</Aviso>}
        {error && <Aviso>{error}</Aviso>}
        {!error && !datos && <p>Cargando…</p>}
        {datos?.length === 0 && <p>Todavía no hay barcos. Cargá el primero desde la sección Barcos.</p>}
        {datos?.length > 0 && filas.length === 0 && <p>No hay barcos que coincidan.</p>}
        {filas.length > 0 && <Tabla columnas={COLUMNAS} filas={filas} acciones={acciones} />}
      </section>
      {Dialogo && (
        <Dialogo barco={abierto.barco} alTerminar={terminar} alCerrar={() => setAbierto(null)} />
      )}
    </Pagina>
  );
}
