// Campos que se eligen de una lista de la API y se usan en más de un formulario.
const persona = ({ _id, nombre, activo }) => (activo ? { valor: _id, texto: nombre } : null);
const sinCuenta = (fila) => (fila.tieneCuenta ? null : persona(fila));

export const TIPO_DE_BARCO = {
  tipo: 'lista',
  ruta: '/admin/tipos-barco',
  opcion: (tipo) => ({ valor: tipo, texto: tipo }),
};
export const SOCIO = { tipo: 'lista', ruta: '/admin/socios', opcion: persona };
export const SOCIO_SIN_CUENTA = { ...SOCIO, opcion: sinCuenta };
export const EMPLEADO = { tipo: 'lista', ruta: '/admin/empleados', opcion: persona };
export const EMPLEADO_SIN_CUENTA = { ...EMPLEADO, opcion: sinCuenta };
export const ZONA = {
  tipo: 'lista',
  ruta: '/admin/zonas',
  opcion: ({ _id, letra, tipoBarco }) => ({ valor: _id, texto: `${letra} (${tipoBarco})` }),
};
