class AppError extends Error {
  constructor(status, mensaje, detalles = []) {
    super(mensaje);
    this.name = 'AppError';
    this.status = status;
    this.detalles = Array.isArray(detalles) ? detalles : [];
    this.esOperacional = true;
  }
}

module.exports = AppError;
