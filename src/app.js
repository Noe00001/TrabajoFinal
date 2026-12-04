const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { DatabaseConnection } = require('./config/db');
const usuariosRoutes = require('./routes/usuarios.routes');
const telefonosRoutes = require('./routes/telefonos.routes');
const redesSocialesRoutes = require('./routes/redesSociales.routes');
const perfilesSocialesRoutes = require('./routes/perfilesSociales.routes');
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
    servicio: 'gestion-personal',
    estado: 'activo',
    esquema: 'personal_management'
  });
});

app.get('/health/db', async (req, res, next) => {
  try {
    const conectado = await DatabaseConnection.getInstance().verificarConexion();
    res.json({ servicio: 'gestion-personal', bd: conectado ? 'conectada' : 'sin_respuesta' });
  } catch (err) {
    next(err);
  }
});

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/telefonos', telefonosRoutes);
app.use('/api/redes-sociales', redesSocialesRoutes);
app.use('/api/perfiles-sociales', perfilesSocialesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
