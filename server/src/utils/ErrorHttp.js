// Error con un mensaje pensado para que lo lea la persona que usa el sistema.
export class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.name = 'ErrorHttp';
    this.status = status;
  }
}
