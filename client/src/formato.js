// Las fechas se guardan sin hora. Mostrarlas en UTC evita que en Argentina aparezca el día anterior.
const fecha = new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeZone: 'UTC' });
const numero = new Intl.NumberFormat('es-AR');

export const formatoFecha = (valor) => fecha.format(new Date(valor));
export const formatoDni = (valor) => numero.format(Number(valor));
