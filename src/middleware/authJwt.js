const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const env = require('../config/env');

module.exports = (req, res, next) => {
  try {
    if (!env.JWT_SECRET) {
      throw new AppError(500, 'Configuración de seguridad incompleta en el servidor');
    }

    const encabezado = req.headers.authorization || '';
    const partes = encabezado.split(' ');

    if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
      throw new AppError(401, 'Token de autenticación requerido');
    }

    const token = partes[1].trim();
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });

    req.usuario = {
      id: Number(payload.sub),
      correo: payload.correo
    };
    req.token = token;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    return next(new AppError(401, 'Token inválido o expirado'));
  }
};
