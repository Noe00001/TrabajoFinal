const AppError = require('../utils/AppError');

/**
 * Patron Adapter: transforma la respuesta cruda de la Graph API de Facebook
 * al contrato interno uniforme de perfil OAuth del dominio.
 */
class FacebookProfileAdapter {
  static adaptar(datosCrudos = {}) {
    const proveedorId = datosCrudos.id;
    if (!proveedorId) {
      throw new AppError(502, 'Facebook no devolvió un identificador de usuario válido');
    }

    const correo = typeof datosCrudos.email === 'string' && datosCrudos.email.trim()
      ? datosCrudos.email.trim().toLowerCase()
      : null;

    const nombreBase = datosCrudos.name || (correo ? correo.split('@')[0] : 'Usuario Facebook');
    const nombre = String(nombreBase).trim().slice(0, 100);

    return {
      proveedor: 'facebook',
      proveedorId: String(proveedorId),
      correo,
      nombre: nombre.length >= 2 ? nombre : 'Usuario Facebook'
    };
  }
}

module.exports = FacebookProfileAdapter;
