const AppError = require('../utils/AppError');

module.exports = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let mensaje = 'Error interno del servidor';
  let detalles = [];

  if (err instanceof AppError) {
    status = err.status;
    mensaje = err.message;
    detalles = err.detalles;
  } else if (err && err.type === 'entity.parse.failed') {
    status = 400;
    mensaje = 'JSON mal formado en el cuerpo de la petición';
  }

  if (status >= 500 && status !== 502 && status !== 503) {
    console.error('[ERROR INTERNO srv-reportes]', err);
  } else if (status === 502 || status === 503) {
    console.error('[ERROR COMUNICACION srv-reportes]', err.message);
  }

  res.status(status).json({ error: mensaje, detalles });
};
