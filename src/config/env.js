require('dotenv').config();

const env = {
  PORT: Number(process.env.PORT) || 3002,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGINS: process.env.CORS_ORIGINS || '*',

  JWT_SECRET: process.env.JWT_SECRET || '',

  GESTION_URL: (process.env.GESTION_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  GESTION_TIMEOUT_MS: Number(process.env.GESTION_TIMEOUT_MS) || 65000,
  GESTION_RETRIES: Number(process.env.GESTION_RETRIES ?? 1)
};

function validarEntornoCritico() {
  const faltantes = ['JWT_SECRET', 'GESTION_URL']
    .filter((clave) => !env[clave]);

  if (faltantes.length > 0) {
    console.warn(`[WARN] Variables de entorno pendientes por configurar: ${faltantes.join(', ')}`);
  }
}

validarEntornoCritico();

module.exports = env;
