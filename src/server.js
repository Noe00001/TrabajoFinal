const app = require('./app');
const env = require('./config/env');

process.on('unhandledRejection', (err) => {
  console.error('[unhandledRejection srv-gestion]', err);
});

process.on('uncaughtException', (err) => {
  console.error('[uncaughtException srv-gestion]', err);
});

if (require.main === module) {
  app.listen(env.PORT, () => {
    console.log(`[srv-gestion] Servicio escuchando en el puerto ${env.PORT}`);
  });
}

module.exports = app;
