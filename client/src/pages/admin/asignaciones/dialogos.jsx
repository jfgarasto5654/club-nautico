import { api } from '../../../api.js';
import { Aviso } from '../../../components/Avisos.jsx';
import Dialogo from '../../../components/Dialogo.jsx';
import Formulario from '../../../components/Formulario.jsx';
import Tabla from '../../../components/Tabla.jsx';
import { formatoFecha, formatoFechaCorta, formatoLista, formatoMetros, hoy } from '../../../formato.js';
import { useDatos } from '../../../sesion/useDatos.js';

const RUTA = '/admin/asignaciones-amarre';

function deQuien({ propietario, esDeOtro }) {
  if (!propietario) return 'del club';
  return esDeOtro ? `de ${propietario}` : 'del titular del barco';
}

function BotonCerrar({ alCerrar }) {
  return (
    <div className="botones">
      <button type="button" className="boton boton-secundario" onClick={alCerrar}>
        Cerrar
      </button>
    </div>
  );
}

// Sirve para asignar el primer amarre y para mudar. La API solo ofrece amarres donde el barco entra.
export function ElegirAmarre({ barco, alTerminar, alCerrar }) {
  const { datos: libres, error } = useDatos(`${RUTA}/libres/${barco._id}`);
  const { nombre, actual } = barco;
  const deOtros = new Set(libres?.filter(({ esDeOtro }) => esDeOtro).map(({ _id }) => _id));

  const campos = [
    {
      nombre: 'amarre',
      etiqueta: 'Amarre libre',
      tipo: 'opciones',
      opciones: libres?.map((amarre) => [amarre._id, `${amarre.codigo}, ${deQuien(amarre)}`]),
    },
    { nombre: 'fechaAsignacion', etiqueta: 'Desde', tipo: 'date', max: hoy() },
    {
      nombre: 'autorizado',
      etiqueta: 'El propietario autoriza a este barco a usar su amarre',
      tipo: 'casilla',
      obligatoria: true,
      si: ({ amarre }) => deOtros.has(amarre),
    },
  ];

  async function guardar(valores) {
    const { codigo, dejaronDeAtenderlo } = await api(RUTA, {
      metodo: 'POST',
      datos: { ...valores, embarcacion: barco._id },
    });
    alTerminar({ hecho: `${nombre} quedó en el amarre ${codigo}.`, dejaronDeAtenderlo });
  }

  return (
    <Dialogo titulo={`${actual ? 'Mudar' : 'Asignar amarre'}: ${nombre}`} alCerrar={alCerrar}>
      {actual && (
        <p>
          Está en {actual.codigo} desde el {formatoFecha(actual.desde)}. Al mudarlo, ese amarre queda
          libre.
        </p>
      )}
      {error && <Aviso>{error}</Aviso>}
      {!error && !libres && <p>Buscando amarres libres…</p>}
      {libres?.length === 0 && (
        <p>
          No hay amarres libres donde entre. Necesita uno para {barco.tipo}, con{' '}
          {formatoMetros(barco.manga)} de ancho y {formatoMetros(barco.calado)} de profundidad como
          mínimo.
        </p>
      )}
      {libres?.length > 0 ? (
        <Formulario
          campos={campos}
          inicial={{ fechaAsignacion: hoy() }}
          guardar={guardar}
          alCancelar={alCerrar}
          accion={actual ? 'Mudar' : 'Asignar'}
        />
      ) : (
        <BotonCerrar alCerrar={alCerrar} />
      )}
    </Dialogo>
  );
}

export function Liberar({ barco: { nombre, actual, empleados }, alTerminar, alCerrar }) {
  async function guardar(valores) {
    const { codigo, dejaronDeAtenderlo } = await api(`${RUTA}/${actual._id}/liberar`, {
      metodo: 'POST',
      datos: valores,
    });
    alTerminar({ hecho: `El amarre ${codigo} quedó libre y ${nombre}, sin amarre.`, dejaronDeAtenderlo });
  }

  return (
    <Dialogo titulo={`Liberar: ${actual.codigo}`} alCerrar={alCerrar}>
      <p>
        {nombre} se queda sin amarre
        {empleados.length > 0 && ` y deja de estar a cargo de ${formatoLista(empleados)}`}.
      </p>
      <Formulario
        campos={[{ nombre: 'fechaFin', etiqueta: 'Lo dejó el', tipo: 'date', max: hoy() }]}
        inicial={{ fechaFin: hoy() }}
        guardar={guardar}
        alCancelar={alCerrar}
        accion="Liberar"
      />
    </Dialogo>
  );
}

const COLUMNAS = [
  { titulo: 'Amarre', valor: ({ codigo }) => codigo },
  { titulo: 'Desde', valor: ({ desde }) => formatoFechaCorta(desde) },
  { titulo: 'Hasta', valor: ({ hasta }) => (hasta ? formatoFechaCorta(hasta) : 'Hoy sigue ahí') },
];

export function Historial({ barco, alCerrar }) {
  return (
    <Dialogo titulo={`Historial: ${barco.nombre}`} alCerrar={alCerrar}>
      <Tabla columnas={COLUMNAS} filas={barco.historial} />
      <BotonCerrar alCerrar={alCerrar} />
    </Dialogo>
  );
}
