const DE_BAJA = 'Si no aparece en la lista, buscalo entre los dados de baja.';

const DUPLICADOS = {
  dni: `Ya hay un socio con ese DNI. ${DE_BAJA}`,
  matricula: `Ya hay un barco con esa matrícula. ${DE_BAJA}`,
  codigo: `Ya hay un empleado con ese código. ${DE_BAJA}`,
  letra: 'Ya hay una zona con esa letra',
  numero: 'Ya hay un amarre con ese número en la zona',
  email: 'Ya hay una cuenta con ese correo',
  socio: 'Ese socio ya tiene una cuenta',
  empleado: 'Ese empleado ya tiene una cuenta',
  zona: 'Ese empleado ya tiene esa zona. Editá los barcos desde la lista.',
  amarre: 'Ese amarre se acaba de ocupar. Elegí otro.',
  embarcacion: 'Ese barco acaba de cambiar de amarre. Volvé a abrir la lista.',
};

// Traduce los errores de Mongoose a un mensaje por campo. Si no es uno de ellos, devuelve null.
export function describirErrorDeDatos(error) {
  if (error.name === 'ValidationError') {
    const campos = Object.fromEntries(
      Object.entries(error.errors).map(([campo, detalle]) => [
        campo,
        detalle.name === 'CastError' ? 'El valor no es válido' : detalle.message,
      ]),
    );
    return { status: 400, mensaje: 'Revisá los datos marcados', campos };
  }
  if (error.code === 11000) {
    const campo = Object.keys(error.keyPattern).at(-1);
    const mensaje = DUPLICADOS[campo] ?? 'Ese dato ya está registrado';
    return { status: 409, mensaje, campos: { [campo]: mensaje } };
  }
  // Un identificador mal escrito en la dirección o en el pedido.
  if (error.name === 'CastError') return { status: 404, mensaje: 'No encontramos ese registro' };
  return null;
}
