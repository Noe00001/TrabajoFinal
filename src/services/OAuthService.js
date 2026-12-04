const crypto = require('crypto');
const env = require('../config/env');
const AuthStrategyFactory = require('../strategies/AuthStrategyFactory');
const OAuthRepository = require('../repositories/OAuthRepository');
const CuentaRepository = require('../repositories/CuentaRepository');
const passwordUtil = require('../utils/password');
const jwtUtil = require('../utils/jwt');
const AppError = require('../utils/AppError');

class OAuthService {
  async iniciarFlujo(proveedor) {
    const estrategia = AuthStrategyFactory.crear(proveedor);
    estrategia.validarConfiguracion();

    const state = crypto.randomBytes(24).toString('hex');
    const ttlMin = Math.max(1, Math.min(Number(env.OAUTH_STATE_TTL_MIN) || 10, 15));
    const expiraEn = new Date(Date.now() + ttlMin * 60 * 1000);

    await OAuthRepository.guardarState({ state, proveedor, expiraEn });
    return estrategia.construirUrlAutorizacion(state);
  }

  async procesarCallback(proveedor, query = {}) {
    if (query.error) {
      if (typeof query.state === 'string' && query.state.trim()) {
        await OAuthRepository.consumirState({ state: query.state.trim(), proveedor }).catch(() => {});
      }
      const cancelado = query.error === 'access_denied';
      throw new AppError(
        400,
        cancelado
          ? `Inicio de sesión con ${proveedor} cancelado por el usuario`
          : `El proveedor ${proveedor} rechazó la autorización`
      );
    }

    const code = typeof query.code === 'string' ? query.code.trim() : '';
    const state = typeof query.state === 'string' ? query.state.trim() : '';

    if (!code || !state) {
      throw new AppError(400, 'Parámetros OAuth incompletos', [
        ...(!code ? [{ campo: 'code', mensaje: 'El código de autorización es obligatorio' }] : []),
        ...(!state ? [{ campo: 'state', mensaje: 'El parámetro state es obligatorio' }] : [])
      ]);
    }

    const stateValido = await OAuthRepository.consumirState({ state, proveedor });
    if (!stateValido) {
      throw new AppError(400, 'El parámetro state de seguridad es inválido, expiró o ya fue utilizado');
    }

    const estrategia = AuthStrategyFactory.crear(proveedor);
    const perfil = await estrategia.obtenerPerfil(code);

    const cuenta = await OAuthRepository.resolverCuentaOAuth(perfil);

    const codigoTemporal = crypto.randomBytes(24).toString('hex');
    const codigoHash = passwordUtil.hashSha256(codigoTemporal);
    const ttlCodigoMin = Math.max(1, Math.min(Number(env.OAUTH_CODE_TTL_MIN) || 5, 5));
    const expiraEn = new Date(Date.now() + ttlCodigoMin * 60 * 1000);

    await OAuthRepository.guardarCodigoCanje({
      codigoHash,
      cuentaId: cuenta.id,
      expiraEn
    });

    const separador = env.APP_REDIRECT_URL.includes('?') ? '&' : '?';
    return `${env.APP_REDIRECT_URL}${separador}codigo=${encodeURIComponent(codigoTemporal)}`;
  }

  async canjearCodigo(body = {}) {
    const codigo = typeof body.codigo === 'string' ? body.codigo.trim() : '';
    if (!codigo) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'codigo', mensaje: 'El código temporal OAuth es obligatorio' }
      ]);
    }

    const codigoHash = passwordUtil.hashSha256(codigo);
    const cuentaId = await OAuthRepository.consumirCodigoCanje(codigoHash);

    if (!cuentaId) {
      throw new AppError(401, 'Código OAuth inválido, expirado o ya utilizado');
    }

    const cuenta = await CuentaRepository.buscarPorId(cuentaId);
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
