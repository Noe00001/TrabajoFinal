const AppError = require('./AppError');

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizarCorreo(valor, campo = 'correo') {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'El correo electrónico es obligatorio' }
    ]);
  }
  const limpio = valor.trim().toLowerCase();
  if (limpio.length > 150 || !REGEX_CORREO.test(limpio)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'El correo electrónico no tiene un formato válido' }
    ]);
  }
  return limpio;
}

function validarNombre(valor, campo = 'nombre', max = 100) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El campo ${campo} es obligatorio` }
    ]);
  }
  const limpio = valor.trim().replace(/\s+/g, ' ');
  if (limpio.length < 2 || limpio.length > max) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El campo ${campo} debe tener entre 2 y ${max} caracteres` }
    ]);
  }
  return limpio;
}

function validarRegistroBody(body = {}) {
  const detalles = [];

  let correo = '';
  if (typeof body.correo !== 'string' || !body.correo.trim()) {
    detalles.push({ campo: 'correo', mensaje: 'El correo electrónico es obligatorio' });
  } else {
    correo = body.correo.trim().toLowerCase();
    if (correo.length > 150 || !REGEX_CORREO.test(correo)) {
      detalles.push({ campo: 'correo', mensaje: 'El correo electrónico no tiene un formato válido' });
    }
  }

  let nombre = '';
  if (typeof body.nombre !== 'string' || !body.nombre.trim()) {
    detalles.push({ campo: 'nombre', mensaje: 'El nombre es obligatorio' });
  } else {
    nombre = body.nombre.trim().replace(/\s+/g, ' ');
    if (nombre.length < 2 || nombre.length > 100) {
      detalles.push({ campo: 'nombre', mensaje: 'El nombre debe tener entre 2 y 100 caracteres' });
    }
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    detalles.push({ campo: 'password', mensaje: 'La contraseña es obligatoria' });
  } else {
    if (password.length < 8 || password.length > 128) {
      detalles.push({ campo: 'password', mensaje: 'La contraseña debe tener entre 8 y 128 caracteres' });
    }
    if (!/[A-Z]/.test(password)) {
      detalles.push({ campo: 'password', mensaje: 'La contraseña debe incluir al menos una letra mayúscula' });
    }
    if (!/[a-z]/.test(password)) {
      detalles.push({ campo: 'password', mensaje: 'La contraseña debe incluir al menos una letra minúscula' });
    }
    if (!/[0-9]/.test(password)) {
      detalles.push({ campo: 'password', mensaje: 'La contraseña debe incluir al menos un número' });
    }
  }

  if (detalles.length > 0) {
    throw new AppError(400, 'Datos inválidos', detalles);
  }

  return { correo, nombre, password };
}

function validarVerificacionBody(body = {}) {
  const detalles = [];
  let correo = '';

  if (typeof body.correo !== 'string' || !body.correo.trim()) {
    detalles.push({ campo: 'correo', mensaje: 'El correo electrónico es obligatorio' });
  } else {
    correo = body.correo.trim().toLowerCase();
    if (correo.length > 150 || !REGEX_CORREO.test(correo)) {
      detalles.push({ campo: 'correo', mensaje: 'El correo electrónico no tiene un formato válido' });
    }
  }

  const codigo = typeof body.codigo === 'string' ? body.codigo.trim() : String(body.codigo ?? '').trim();
  if (!/^\d{6}$/.test(codigo)) {
    detalles.push({ campo: 'codigo', mensaje: 'El código de verificación debe tener exactamente 6 dígitos numéricos' });
  }

  if (detalles.length > 0) {
    throw new AppError(400, 'Datos inválidos', detalles);
  }

  return { correo, codigo };
}

function validarLoginBody(body = {}) {
  const detalles = [];
  let correo = '';

  if (typeof body.correo !== 'string' || !body.correo.trim()) {
    detalles.push({ campo: 'correo', mensaje: 'El correo electrónico es obligatorio' });
  } else {
    correo = body.correo.trim().toLowerCase();
    if (correo.length > 150 || !REGEX_CORREO.test(correo)) {
      detalles.push({ campo: 'correo', mensaje: 'El correo electrónico no tiene un formato válido' });
    }
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    detalles.push({ campo: 'password', mensaje: 'La contraseña es obligatoria' });
  }

  if (detalles.length > 0) {
    throw new AppError(400, 'Datos inválidos', detalles);
  }

  return { correo, password };
}

module.exports = {
  normalizarCorreo,
  validarNombre,
  validarRegistroBody,
  validarVerificacionBody,
  validarLoginBody
};
