// Las fechas se guardan sin hora. Mostrarlas en UTC evita que en Argentina aparezca el día anterior.
const fecha = new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeZone: 'UTC' });
const fechaCorta = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const numero = new Intl.NumberFormat('es-AR');

export const formatoFecha = (valor) => fecha.format(new Date(valor));
export const formatoFechaCorta = (valor) => fechaCorta.format(new Date(valor));
export const formatoNumero = (valor) => numero.format(valor);
export const formatoMetros = (valor) => `${numero.format(valor)}\u00a0m`;
export const formatoDni = (valor) => numero.format(Number(valor));

// La fecha de hoy como la usan los campos de fecha: 2026-12-30.
export const hoy = () => new Intl.DateTimeFormat('en-CA').format(new Date());

const lista = new Intl.ListFormat('es-AR');
export const formatoLista = (nombres) => lista.format(nombres);

// Para que "Nuñez" aparezca al buscar "nunez".
const simplificar = (texto) =>
  texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
export const coincide = (texto, busqueda) =>
  simplificar(texto).includes(simplificar(busqueda.trim()));
