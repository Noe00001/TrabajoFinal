const env = require('../config/env');
const GoogleProfileAdapter = require('../adapters/GoogleProfileAdapter');
const AppError = require('../utils/AppError');

/**
 * Patron Strategy: estrategia concreta OAuth 2.0 Authorization Code para Google.
 */
class GoogleAuthStrategy {
  get redirectUri() {
    return `${env.PUBLIC_BASE_URL}/api/auth/google/callback`;
  }

  validarConfiguracion() {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || env.GOOGLE_CLIENT_ID.startsWith('tu_')) {
      throw new AppError(503, 'Las credenciales de Google OAuth 2.0 no están configuradas en el servidor');
    }
  }

  construirUrlAutorizacion(state) {
    this.validarConfiguracion();
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account'
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async obtenerPerfil(code) {
    this.validarConfiguracion();

    let tokenRes;
    try {
      tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: this.redirectUri,
          grant_type: 'authorization_code'
        }).toString(),
        signal: AbortSignal.timeout(15000)
      });
    } catch (err) {
      throw new AppError(502, 'No fue posible comunicarse con el servidor de tokens de Google');
    }

    if (!tokenRes.ok) {
      throw new AppError(401, 'Código de autorización de Google inválido o expirado');
    }

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new AppError(502, 'Google no entregó un token de acceso válido');
    }

    let perfilRes;
    try {
      perfilRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        signal: AbortSignal.timeout(15000)
      });
    } catch (err) {
      throw new AppError(502, 'No fue posible consultar el perfil del usuario en Google');
    }

    if (!perfilRes.ok) {
      throw new AppError(502, 'Error al obtener la información del perfil desde Google');
    }

    const datosCrudos = await perfilRes.json();
    const perfil = GoogleProfileAdapter.adaptar(datosCrudos);

    if (!perfil.correo) {
      throw new AppError(400, 'El proveedor Google no entregó un correo electrónico asociado a la cuenta');
    }

    return perfil;
  }
}

module.exports = GoogleAuthStrategy;
