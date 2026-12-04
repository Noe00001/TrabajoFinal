const CorreoAuthStrategy = require('./CorreoAuthStrategy');
const GoogleAuthStrategy = require('./GoogleAuthStrategy');
const FacebookAuthStrategy = require('./FacebookAuthStrategy');
const AppError = require('../utils/AppError');

/**
 * Patron Factory Method: instancia la estrategia de autenticacion correspondiente
 * al metodo solicitado ('correo', 'google', 'facebook').
 */
class AuthStrategyFactory {
  static crear(metodo) {
    switch (metodo) {
      case 'correo':
        return new CorreoAuthStrategy();
      case 'google':
        return new GoogleAuthStrategy();
      case 'facebook':
        return new FacebookAuthStrategy();
      default:
        throw new AppError(400, `Método de autenticación no soportado: ${metodo}`);
    }
  }
}

module.exports = AuthStrategyFactory;
