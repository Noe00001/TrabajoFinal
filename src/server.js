const app = require('./app');
const env = require('./config/env');

process.on('unhandledRejection', (err) => {
  console.error('[unhandledRejection srv-reportes]', err);
});

process.on('uncaughtException', (err) => {
  console.error('[uncaughtException srv-reportes]', err);
});

if (require.main === module) {
  app.listen(env.PORT, () => {
    console.log(`[srv-reportes] Servicio escuchando en el puerto ${env.PORT}`);
  });
}

module.exports = app;
