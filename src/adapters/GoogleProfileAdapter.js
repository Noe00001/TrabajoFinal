const AppError = require('../utils/AppError');

/**
 * Patron Adapter: transforma la respuesta cruda de OpenID UserInfo de Google
 * al contrato interno uniforme de perfil OAuth del dominio.
 */
class GoogleProfileAdapter {
  static adaptar(datosCrudos = {}) {
    const proveedorId = datosCrudos.sub || datosCrudos.id;
    if (!proveedorId) {
      throw new AppError(502, 'Google no devolvió un identificador de usuario válido');
    }

    const correo = typeof datosCrudos.email === 'string' && datosCrudos.email.trim()
      ? datosCrudos.email.trim().toLowerCase()
      : null;

    const nombreBase = datosCrudos.name || datosCrudos.given_name || (correo ? correo.split('@')[0] : 'Usuario Google');
    const nombre = String(nombreBase).trim().slice(0, 100);

    return {
      proveedor: 'google',
      proveedorId: String(proveedorId),
      correo,
      nombre: nombre.length >= 2 ? nombre : 'Usuario Google'
    };
  }
}

module.exports = GoogleProfileAdapter;
