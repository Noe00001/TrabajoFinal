const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('./AppError');

function firmar(cuenta) {
  if (!env.JWT_SECRET) {
    throw new AppError(500, 'Configuración de seguridad incompleta en el servidor');
  }

  return jwt.sign(
    {
      sub: String(cuenta.id),
      correo: cuenta.correo
    },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.JWT_EXPIRES_IN || '2h'
    }
  );
}

module.exports = { firmar };
