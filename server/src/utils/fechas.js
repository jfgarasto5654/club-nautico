// Las fechas se guardan sin hora, como medianoche UTC del día elegido.
const ZONA_HORARIA = 'America/Argentina/Buenos_Aires';

// El día de hoy en Argentina, aunque el servidor esté en otro país.
export const hoy = () =>
  new Date(new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_HORARIA }).format(new Date()));

export const enTexto = (fecha) => fecha.toLocaleDateString('es-AR', { timeZone: 'UTC' });
