const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const reportesRoutes = require('./routes/reportes.routes');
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
    servicio: 'reportes',
    estado: 'activo',
    dependencia_datos: 'srv-gestion (HTTPS)'
  });
});

app.use('/api/reportes', reportesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
