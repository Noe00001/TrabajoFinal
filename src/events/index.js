const AuthEventBus = require('./AuthEventBus');
const { enviarCodigoVerificacion } = require('../utils/mailer');

const authEventBus = new AuthEventBus();

authEventBus.suscribir('verificacion:codigo_generado', async ({ correo, nombre, codigo }) => {
  await enviarCodigoVerificacion({
    para: correo,
    nombre,
    codigo
  });
});

module.exports = authEventBus;
