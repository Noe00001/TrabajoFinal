const crypto = require('crypto');
const env = require('../config/env');
const AuthStrategyFactory = require('../strategies/AuthStrategyFactory');
const OAuthRepository = require('../repositories/OAuthRepository');
const CuentaRepository = require('../repositories/CuentaRepository');
const passwordUtil = require('../utils/password');
const jwtUtil = require('../utils/jwt');
const AppError = require('../utils/AppError');

const ESQUEMAS_DEEP_LINK_PERMITIDOS = ['miapp:', 'appstart:', 'exp:', 'exps:'];
const REGEX_PKCE_TOKEN = /^[A-Za-z0-9\-._~]{43,128}$/;

function validarRedirectUriCliente(redirectUriRaw) {
  if (redirectUriRaw === undefined || redirectUriRaw === null || redirectUriRaw === '') {
    return null;
  }
  const limpia = String(redirectUriRaw).trim();
  if (limpia.length > 500) {
    throw new AppError(400, 'Datos inválidos', [
      { campo: 'redirect_uri', mensaje: 'El redirect_uri excede la longitud máxima permitida' }
    ]);
  }

  if (limpia === env.APP_REDIRECT_URL) {
    return limpia;
  }

  let parsed;
  try {
    parsed = new URL(limpia);
  } catch (_) {
    throw new AppError(400, 'Datos inválidos', [
      { campo: 'redirect_uri', mensaje: 'El redirect_uri no tiene un formato de URI válido' }
    ]);
  }

  if (ESQUEMAS_DEEP_LINK_PERMITIDOS.includes(parsed.protocol)) {
    return limpia;
  }

  if (
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
  ) {
    return limpia;
  }

  throw new AppError(400, 'Datos inválidos', [
    { campo: 'redirect_uri', mensaje: 'El esquema o dominio de redirect_uri no está autorizado' }
  ]);
}

function validarParametrosPkce(query = {}) {
  const challengeRaw = query.code_challenge;
  if (challengeRaw === undefined || challengeRaw === null || challengeRaw === '') {
    return { codeChallenge: null, codeChallengeMethod: null };
  }

  const codeChallenge = String(challengeRaw).trim();
  const metodo = String(query.code_challenge_method || 'S256').trim().toUpperCase();

  if (metodo !== 'S256') {
    throw new AppError(400, 'Datos inválidos', [
      { campo: 'code_challenge_method', mensaje: 'Solo se admite el método PKCE S256' }
    ]);
  }

  if (!REGEX_PKCE_TOKEN.test(codeChallenge)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo: 'code_challenge', mensaje: 'El code_challenge PKCE debe tener entre 43 y 128 caracteres base64url' }
    ]);
  }

  return { codeChallenge, codeChallengeMethod: 'S256' };
}

function calcularPkceS256(codeVerifier) {
  return crypto.createHash('sha256').update(String(codeVerifier), 'ascii').digest('base64url');
}

function compararTextoSeguro(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

class OAuthService {
  async iniciarFlujo(proveedor, query = {}) {
    const estrategia = AuthStrategyFactory.crear(proveedor);
    estrategia.validarConfiguracion();

    const { codeChallenge, codeChallengeMethod } = validarParametrosPkce(query);
    const redirectUri = validarRedirectUriCliente(query.redirect_uri);

    const state = crypto.randomBytes(24).toString('hex');
    const ttlMin = Math.max(1, Math.min(Number(env.OAUTH_STATE_TTL_MIN) || 10, 15));
    const expiraEn = new Date(Date.now() + ttlMin * 60 * 1000);

    await OAuthRepository.guardarState({
      state,
      proveedor,
      expiraEn,
      codeChallenge,
      codeChallengeMethod,
      redirectUri
    });

    return estrategia.construirUrlAutorizacion(state);
  }

  async procesarCallback(proveedor, query = {}) {
    if (query.error) {
      let redirectCancel = null;
      if (typeof query.state === 'string' && query.state.trim()) {
        const st = await OAuthRepository.consumirState({ state: query.state.trim(), proveedor }).catch(() => null);
        if (st && st.redirectUri) {
          redirectCancel = st.redirectUri;
        }
      }
      const cancelado = query.error === 'access_denied';
      const mensajeError = cancelado
        ? `Inicio de sesión con ${proveedor} cancelado por el usuario`
        : `El proveedor ${proveedor} rechazó la autorización`;

      if (redirectCancel) {
        const sep = redirectCancel.includes('?') ? '&' : '?';
        return `${redirectCancel}${sep}error=${encodeURIComponent(mensajeError)}`;
      }
      throw new AppError(400, mensajeError);
    }

    const code = typeof query.code === 'string' ? query.code.trim() : '';
    const state = typeof query.state === 'string' ? query.state.trim() : '';

    if (!code || !state) {
      throw new AppError(400, 'Parámetros OAuth incompletos', [
        ...(!code ? [{ campo: 'code', mensaje: 'El código de autorización es obligatorio' }] : []),
        ...(!state ? [{ campo: 'state', mensaje: 'El parámetro state es obligatorio' }] : [])
      ]);
    }

    const registroState = await OAuthRepository.consumirState({ state, proveedor });
    if (!registroState) {
      throw new AppError(400, 'El parámetro state de seguridad es inválido, expiró o ya fue utilizado');
    }

    const estrategia = AuthStrategyFactory.crear(proveedor);
    const perfil = await estrategia.obtenerPerfil(code);

    const cuenta = await OAuthRepository.resolverCuentaOAuth(perfil);

    // El JWT NUNCA se coloca en la URL: se emite un codigo opaco de un solo uso ligado al desafio PKCE
    const codigoTemporal = crypto.randomBytes(24).toString('hex');
    const codigoHash = passwordUtil.hashSha256(codigoTemporal);
    const ttlCodigoMin = Math.max(1, Math.min(Number(env.OAUTH_CODE_TTL_MIN) || 5, 5));
    const expiraEn = new Date(Date.now() + ttlCodigoMin * 60 * 1000);

    await OAuthRepository.guardarCodigoCanje({
      codigoHash,
      cuentaId: cuenta.id,
      expiraEn,
      codeChallenge: registroState.codeChallenge,
      codeChallengeMethod: registroState.codeChallengeMethod
    });

    const destinoBase = registroState.redirectUri || env.APP_REDIRECT_URL;
    const separador = destinoBase.includes('?') ? '&' : '?';
    return `${destinoBase}${separador}codigo=${encodeURIComponent(codigoTemporal)}`;
  }

  async canjearCodigo(body = {}) {
    const codigo = typeof body.codigo === 'string' ? body.codigo.trim() : '';
    if (!codigo) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'codigo', mensaje: 'El código temporal OAuth es obligatorio' }
      ]);
    }

    const codigoHash = passwordUtil.hashSha256(codigo);
    const registroCodigo = await OAuthRepository.consumirCodigoCanje(codigoHash);

    if (!registroCodigo) {
      throw new AppError(401, 'Código OAuth inválido, expirado o ya utilizado');
    }

    if (registroCodigo.codeChallenge) {
      const verifierRaw = body.code_verifier ?? body.codeVerifier;
      const codeVerifier = typeof verifierRaw === 'string' ? verifierRaw.trim() : '';

      if (!codeVerifier || !REGEX_PKCE_TOKEN.test(codeVerifier)) {
        throw new AppError(401, 'Se requiere un code_verifier PKCE válido para canjear este código');
      }

      const challengeCalculado = calcularPkceS256(codeVerifier);
      if (!compararTextoSeguro(challengeCalculado, registroCodigo.codeChallenge)) {
        throw new AppError(401, 'La verificación criptográfica PKCE (S256) falló');
      }
    }

    const cuenta = await CuentaRepository.buscarPorId(registroCodigo.cuentaId);
    if (!cuenta) {
      throw new AppError(401, 'La cuenta asociada al código OAuth no existe');
    }

    const token = jwtUtil.firmar(cuenta);
    return {
      token,
      cuenta: cuenta.toPublic()
    };
  }
}

module.exports = new OAuthService();
