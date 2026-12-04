const emailjs = require('@emailjs/nodejs');
const env = require('../config/env');
const AppError = require('./AppError');

async function enviarCodigoVerificacion({ para, nombre, codigo }) {
  if (
    !env.EMAILJS_SERVICE_ID ||
    !env.EMAILJS_TEMPLATE_ID ||
    !env.EMAILJS_PUBLIC_KEY ||
    !env.EMAILJS_PRIVATE_KEY ||
    env.EMAILJS_SERVICE_ID.startsWith('tu_')
  ) {
    throw new AppError(503, 'El servicio de envío de correos no está configurado');
  }

  return emailjs.send(
    env.EMAILJS_SERVICE_ID,
    env.EMAILJS_TEMPLATE_ID,
    {
      to_email: para,
      nombre,
      codigo
    },
    {
      publicKey: env.EMAILJS_PUBLIC_KEY,
      privateKey: env.EMAILJS_PRIVATE_KEY
    }
  );
}

module.exports = { enviarCodigoVerificacion };
