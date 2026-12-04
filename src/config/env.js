require('dotenv').config();

const env = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGINS: process.env.CORS_ORIGINS || '*',

  JWT_SECRET: process.env.JWT_SECRET || '',

  DB_HOST: process.env.DB_HOST || '',
  DB_PORT: Number(process.env.DB_PORT) || 5432,
  DB_USER: process.env.DB_USER || '',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'postgres'
};

function validarEntornoCritico() {
  const faltantes = ['JWT_SECRET', 'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME']
    .filter((clave) => !env[clave]);

  if (faltantes.length > 0) {
    console.warn(`[WARN] Variables de entorno pendientes por configurar: ${faltantes.join(', ')}`);
  }
}

validarEntornoCritico();

module.exports = env;
