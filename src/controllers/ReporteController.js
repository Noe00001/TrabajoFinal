const ReporteService = require('../services/ReporteService');

class ReporteController {
  async descargarReportePersonas(req, res, next) {
    try {
      const { buffer, nombreArchivo } = await ReporteService.generarReportePersonas({
        token: req.token,
        correoSolicitante: req.usuario && req.usuario.correo
      });

      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
        'Content-Length': String(buffer.length)
      });
      res.status(200).end(buffer);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ReporteController();
