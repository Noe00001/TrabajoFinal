const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { DatabaseConnection } = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

const origenes = env.CORS_ORIGINS === '*'
  ? '*'
  : env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean);

app.use(cors({ origin: origenes }));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    servicio: 'autenticacion',
    estado: 'activo',
    esquema: 'authentication'
  });
});

app.get('/health/db', async (req, res, next) => {
  try {
    const conectado = await DatabaseConnection.getInstance().verificarConexion();
    res.json({ servicio: 'autenticacion', bd: conectado ? 'conectada' : 'sin_respuesta' });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
