const env = require('../config/env');
const GestionClient = require('../clients/GestionClient');
const ConReintentosDecorator = require('../clients/ConReintentosDecorator');
const PersonaReporte = require('../models/PersonaReporte');
const PdfGenerator = require('../generators/PdfGenerator');

function formatearFechaHoraColombia(fecha = new Date()) {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      timeZone: 'America/Bogota',
      dateStyle: 'medium',
      timeStyle: 'medium'
    }).format(fecha);
  } catch (_) {
    return fecha.toISOString();
  }
}

/**
 * Patron Facade: expone una interfaz simple (generarReportePersonas) que oculta
 * la comunicacion resiliente con srv-gestion, la transformacion al modelo de dominio
 * y la renderizacion paginada del PDF en memoria.
 */
class ReporteFacade {
  #clienteGestion;

  constructor() {
    const clienteBase = new GestionClient({
      baseUrl: env.GESTION_URL,
      timeoutMs: env.GESTION_TIMEOUT_MS
    });
    this.#clienteGestion = new ConReintentosDecorator(clienteBase, {
      maxReintentos: env.GESTION_RETRIES,
      esperaMs: 1500
    });
  }

  async generarReportePersonas({ token, correoSolicitante }) {
    const filasCrudas = await this.#clienteGestion.obtenerPersonasCompletas(token);
    const personas = filasCrudas.map((fila) => new PersonaReporte(fila));

    const ahora = new Date();
    const fechaGeneracion = formatearFechaHoraColombia(ahora);
    const buffer = await PdfGenerator.generarBuffer(personas, {
      correoSolicitante: correoSolicitante || 'Usuario autenticado',
      fechaGeneracion
    });

    const fechaArchivo = ahora.toISOString().slice(0, 10);
    return {
      buffer,
      nombreArchivo: `reporte_personas_${fechaArchivo}.pdf`
    };
  }
}

module.exports = new ReporteFacade();
