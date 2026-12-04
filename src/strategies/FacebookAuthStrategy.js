const env = require('../config/env');
const FacebookProfileAdapter = require('../adapters/FacebookProfileAdapter');
const AppError = require('../utils/AppError');

/**
 * Patron Strategy: estrategia concreta OAuth 2.0 Authorization Code para Facebook.
 */
class FacebookAuthStrategy {
  get redirectUri() {
    return `${env.PUBLIC_BASE_URL}/api/auth/facebook/callback`;
  }

  validarConfiguracion() {
    if (!env.FACEBOOK_APP_ID || !env.FACEBOOK_APP_SECRET || env.FACEBOOK_APP_ID.startsWith('tu_')) {
      throw new AppError(503, 'Las credenciales de Facebook OAuth 2.0 no están configuradas en el servidor');
    }
  }

  construirUrlAutorizacion(state) {
    this.validarConfiguracion();
    const params = new URLSearchParams({
      client_id: env.FACEBOOK_APP_ID,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'email,public_profile',
      state
    });
    return `https://www.facebook.com/${env.FACEBOOK_GRAPH_VERSION}/dialog/oauth?${params.toString()}`;
  }

  async obtenerPerfil(code) {
    this.validarConfiguracion();

    const tokenParams = new URLSearchParams({
      client_id: env.FACEBOOK_APP_ID,
      client_secret: env.FACEBOOK_APP_SECRET,
      redirect_uri: this.redirectUri,
      code
    });

    let tokenRes;
    try {
      tokenRes = await fetch(
        `https://graph.facebook.com/${env.FACEBOOK_GRAPH_VERSION}/oauth/access_token?${tokenParams.toString()}`,
        { signal: AbortSignal.timeout(15000) }
      );
    } catch (err) {
      throw new AppError(502, 'No fue posible comunicarse con el servidor de tokens de Facebook');
    }

    if (!tokenRes.ok) {
      throw new AppError(401, 'Código de autorización de Facebook inválido o expirado');
    }

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new AppError(502, 'Facebook no entregó un token de acceso válido');
    }

    let perfilRes;
    try {
      perfilRes = await fetch(
        `https://graph.facebook.com/${env.FACEBOOK_GRAPH_VERSION}/me?fields=id,name,email`,
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
          signal: AbortSignal.timeout(15000)
        }
      );
    } catch (err) {
      throw new AppError(502, 'No fue posible consultar el perfil del usuario en Facebook');
    }

    if (!perfilRes.ok) {
      throw new AppError(502, 'Error al obtener la información del perfil desde Facebook');
    }

    const datosCrudos = await perfilRes.json();
    const perfil = FacebookProfileAdapter.adaptar(datosCrudos);

    if (!perfil.correo) {
      throw new AppError(
        400,
        'La cuenta de Facebook no tiene un correo electrónico disponible o autorizado. Agregue un correo o ingrese con otro método.'
      );
    }

    return perfil;
  }
}

module.exports = FacebookAuthStrategy;
