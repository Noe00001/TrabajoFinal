const env = require('../config/env');
const Cuenta = require('../models/Cuenta');
const CuentaRepository = require('../repositories/CuentaRepository');
const VerificacionRepository = require('../repositories/VerificacionRepository');
const AuthStrategyFactory = require('../strategies/AuthStrategyFactory');
const authEventBus = require('../events');
const passwordUtil = require('../utils/password');
const jwtUtil = require('../utils/jwt');
const AppError = require('../utils/AppError');
const {
  normalizarCorreo,
  validarRegistroBody,
  validarVerificacionBody,
  validarLoginBody
} = require('../utils/validators');

const MAX_INTENTOS_VERIFICACION = 5;

class AuthService {
  async registrar(datos) {
    const { correo, nombre, password } = validarRegistroBody(datos);

    // Validar reglas de dominio mediante el modelo encapsulado
    const borrador = new Cuenta({ correo, nombre, verificada: false });

    const existente = await CuentaRepository.buscarPorCorreo(borrador.correo);
    if (existente) {
      throw new AppError(409, 'El correo electrónico ya se encuentra registrado');
    }

    const passwordHash = await passwordUtil.hash(password);
    const cuenta = await CuentaRepository.crearConPassword({
      correo: borrador.correo,
      nombre: borrador.nombre,
      passwordHash
    });

    const codigo = passwordUtil.generarCodigoNumerico6();
    const codigoHash = passwordUtil.hashSha256(codigo);
    const expiraEn = new Date(Date.now() + env.VERIFY_CODE_TTL_MIN * 60 * 1000);

    await VerificacionRepository.crearCodigo({
      cuentaId: cuenta.id,
      codigoHash,
      expiraEn,
      invalidarPrevios: true
    });

    let correoEnviado = true;
    let aviso = null;
    try {
      await authEventBus.notificar('verificacion:codigo_generado', {
        correo: cuenta.correo,
        nombre: cuenta.nombre,
        codigo
      });
    } catch (err) {
      correoEnviado = false;
      aviso = 'La cuenta fue creada, pero no fue posible enviar el correo de verificación. Solicite el reenvío del código.';
      console.error('[WARN EmailJS registro]', err.message);
    }

    const respuesta = {
      mensaje: correoEnviado
        ? 'Cuenta registrada. Revise su correo electrónico para ingresar el código de verificación.'
        : aviso,
      correoEnviado,
      cuenta: cuenta.toPublic()
    };

    return respuesta;
  }

  async verificarCorreo(datos) {
    const { correo, codigo } = validarVerificacionBody(datos);

    const cuenta = await CuentaRepository.buscarPorCorreo(correo);
    if (!cuenta) {
      throw new AppError(400, 'Código de verificación inválido o expirado');
    }

    if (cuenta.verificada) {
      throw new AppError(400, 'La cuenta ya se encuentra verificada');
    }

    const registro = await VerificacionRepository.obtenerUltimoActivo(cuenta.id);
    if (!registro) {
      throw new AppError(400, 'Código de verificación inválido o expirado');
    }

    if (registro.intentos >= MAX_INTENTOS_VERIFICACION) {
      await VerificacionRepository.marcarUsado(registro.id);
      throw new AppError(400, 'El código fue bloqueado tras alcanzar el máximo de intentos permitidos');
    }

    if (registro.vencido || new Date(registro.expira_en).getTime() <= Date.now()) {
      await VerificacionRepository.marcarUsado(registro.id);
      throw new AppError(400, 'El código de verificación ha expirado');
    }

    const hashIngresado = passwordUtil.hashSha256(codigo);
    const esValido = passwordUtil.compararHashSeguro(hashIngresado, registro.codigo_hash);

    if (!esValido) {
      const actualizado = await VerificacionRepository.registrarIntentoFallido(
        registro.id,
        MAX_INTENTOS_VERIFICACION
      );
      if (actualizado && actualizado.intentos >= MAX_INTENTOS_VERIFICACION) {
        throw new AppError(400, 'Código incorrecto. Se alcanzó el límite de 5 intentos y el código fue anulado.');
      }
      throw new AppError(400, 'Código de verificación incorrecto');
    }

    await VerificacionRepository.confirmarCuentaYCodigo({
      cuentaId: cuenta.id,
      verificacionId: registro.id
    });

    return {
      mensaje: 'Cuenta verificada correctamente. Ya puede iniciar sesión.'
    };
  }

  async reenviarVerificacion(datos = {}) {
    const correo = normalizarCorreo(datos.correo, 'correo');
    const mensajeGenerico = {
      mensaje: 'Si el correo está registrado y pendiente de verificación, se ha enviado un nuevo código.'
    };

    const cuenta = await CuentaRepository.buscarPorCorreo(correo);
    if (!cuenta || cuenta.verificada) {
      return mensajeGenerico;
    }

    const codigo = passwordUtil.generarCodigoNumerico6();
    const codigoHash = passwordUtil.hashSha256(codigo);
    const expiraEn = new Date(Date.now() + env.VERIFY_CODE_TTL_MIN * 60 * 1000);

    await VerificacionRepository.crearCodigo({
      cuentaId: cuenta.id,
      codigoHash,
      expiraEn,
      invalidarPrevios: true
    });

    try {
      await authEventBus.notificar('verificacion:codigo_generado', {
        correo: cuenta.correo,
        nombre: cuenta.nombre,
        codigo
      });
    } catch (err) {
      console.error('[WARN EmailJS reenvio]', err.message);
      throw new AppError(503, 'No fue posible enviar el correo de verificación en este momento');
    }

    return mensajeGenerico;
  }

  async login(datos) {
    const { correo, password } = validarLoginBody(datos);
    const estrategia = AuthStrategyFactory.crear('correo');
    const cuenta = await estrategia.autenticar({ correo, password });
    const token = jwtUtil.firmar(cuenta);

    return {
      token,
      cuenta: cuenta.toPublic()
    };
  }

  async obtenerPerfil(usuarioId) {
    const cuenta = await CuentaRepository.buscarPorId(usuarioId);
    if (!cuenta) {
      throw new AppError(404, 'Cuenta no encontrada');
    }
    return cuenta.toPublic();
  }
}

module.exports = new AuthService();
