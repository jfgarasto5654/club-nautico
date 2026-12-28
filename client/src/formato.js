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
