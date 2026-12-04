const CuentaRepository = require('../repositories/CuentaRepository');
const passwordUtil = require('../utils/password');
const AppError = require('../utils/AppError');

const MENSAJE_CREDENCIALES_INVALIDAS = 'Credenciales incorrectas';

/**
 * Patron Strategy: estrategia concreta de autenticacion mediante correo y contrasena.
 */
class CorreoAuthStrategy {
  async autenticar({ correo, password }) {
    const cuenta = await CuentaRepository.buscarPorCorreo(correo);

    if (!cuenta || !cuenta.tienePassword()) {
      throw new AppError(401, MENSAJE_CREDENCIALES_INVALIDAS);
    }

    const coincide = await passwordUtil.verify(password, cuenta.passwordHash);
    if (!coincide) {
      throw new AppError(401, MENSAJE_CREDENCIALES_INVALIDAS);
    }

    if (!cuenta.verificada) {
      throw new AppError(403, 'La cuenta aún no ha sido verificada por correo electrónico');
    }

    return cuenta;
  }
}

module.exports = CorreoAuthStrategy;
