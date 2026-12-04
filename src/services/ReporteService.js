const ReporteFacade = require('../facade/ReporteFacade');

class ReporteService {
  async generarReportePersonas({ token, correoSolicitante }) {
    return ReporteFacade.generarReportePersonas({ token, correoSolicitante });
  }
}

module.exports = new ReporteService();
