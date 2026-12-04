const AppError = require('../utils/AppError');

module.exports = (err, req, res, next) => {
  let status = 500;
  let mensaje = 'Error interno del servidor';
  let detalles = [];

  if (err instanceof AppError) {
    status = err.status;
    mensaje = err.message;
    detalles = err.detalles;
  } else if (err && err.code === '23505') {
    status = 409;
    mensaje = 'El registro ya existe';
  } else if (err && err.code === '23503') {
    status = err.contexto === 'borrado' ? 409 : 400;
    mensaje = status === 409
      ? 'El registro tiene datos relacionados y no puede eliminarse'
      : 'La referencia indicada no existe';
  } else if (err && (err.code === '22P02' || err.code === '22007' || err.code === '22008')) {
    status = 400;
    mensaje = 'Dato con formato inválido';
  } else if (err && err.type === 'entity.parse.failed') {
    status = 400;
    mensaje = 'JSON mal formado en el cuerpo de la petición';
  }

  if (status >= 500) {
    console.error('[ERROR INTERNO srv-autenticacion]', err);
  }

  res.status(status).json({ error: mensaje, detalles });
};
