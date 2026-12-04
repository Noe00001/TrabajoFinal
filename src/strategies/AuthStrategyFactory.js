const CorreoAuthStrategy = require('./CorreoAuthStrategy');
const AppError = require('../utils/AppError');

/**
 * Patron Factory Method: instancia la estrategia de autenticacion correspondiente
 * al metodo solicitado ('correo', y en Fase 3: 'google' y 'facebook').
 */
class AuthStrategyFactory {
  static crear(metodo) {
    switch (metodo) {
      case 'correo':
        return new CorreoAuthStrategy();
      default:
        throw new AppError(400, `Método de autenticación no soportado: ${metodo}`);
    }
  }
}

module.exports = AuthStrategyFactory;
