const AppError = require('./AppError');

const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];
const REGEX_TELEFONO = /^\+?\d{7,15}$/;
const REGEX_FECHA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function validarEnteroPositivo(valor, campo = 'id') {
  const str = String(valor ?? '').trim();
  if (!/^[1-9]\d*$/.test(str)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El parámetro ${campo} debe ser un número entero positivo` }
    ]);
  }
  const num = Number(str);
  if (!Number.isSafeInteger(num) || num <= 0) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El parámetro ${campo} no es un entero positivo válido` }
    ]);
  }
  return num;
}

function validarTexto(valor, campo, max, min = 2) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El campo ${campo} es obligatorio` }
    ]);
  }
  const limpio = valor.trim().replace(/\s+/g, ' ');
  if (limpio.length < min || limpio.length > max) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El campo ${campo} debe tener entre ${min} y ${max} caracteres` }
    ]);
  }
  return limpio;
}

function formatearFechaISO(valor) {
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return valor.toISOString().slice(0, 10);
  }
  return typeof valor === 'string' ? valor.trim().slice(0, 10) : '';
}

function validarFechaNacimiento(valor, campo = 'fecha_nacimiento') {
  const fechaStr = formatearFechaISO(valor);
  const match = REGEX_FECHA_ISO.exec(fechaStr);
  if (!match) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La fecha de nacimiento debe tener el formato YYYY-MM-DD' }
    ]);
  }

  const anio = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);

  const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
  if (
    fechaUtc.getUTCFullYear() !== anio ||
    fechaUtc.getUTCMonth() !== mes - 1 ||
    fechaUtc.getUTCDate() !== dia ||
    anio < 1900
  ) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La fecha de nacimiento no corresponde a una fecha real válida' }
    ]);
  }

  const ahora = new Date();
  const hoyUtc = new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate()));
  if (fechaUtc.getTime() > hoyUtc.getTime()) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La fecha de nacimiento no puede ser una fecha futura' }
    ]);
  }

  return fechaStr;
}

function calcularEdad(fechaIso) {
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getUTCFullYear() - anio;
  const mesActual = hoy.getUTCMonth() + 1;
  const diaActual = hoy.getUTCDate();
  if (mesActual < mes || (mesActual === mes && diaActual < dia)) {
    edad -= 1;
  }
  return Math.max(0, edad);
}

function validarNumeroTelefono(valor, campo = 'numero') {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'El número de teléfono es obligatorio' }
    ]);
  }
  const limpio = valor.trim().replace(/[\s-]/g, '');
  if (limpio.length > 16 || !REGEX_TELEFONO.test(limpio)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'El número debe contener entre 7 y 15 dígitos (con + inicial opcional)' }
    ]);
  }
  return limpio;
}

function validarTipoTelefono(valor, campo = 'tipo') {
  if (typeof valor !== 'string' || !TIPOS_TELEFONO.includes(valor.trim())) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El tipo de teléfono debe ser uno de: ${TIPOS_TELEFONO.join(', ')}` }
    ]);
  }
  return valor.trim();
}

function validarUrlPerfil(valor, campo = 'url_perfil') {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La URL del perfil social es obligatoria' }
    ]);
  }
  const limpia = valor.trim();
  if (limpia.length > 255 || !/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(limpia)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La URL del perfil debe iniciar con http:// o https:// y ser válida (máx. 255 caracteres)' }
    ]);
  }
  try {
    const parsed = new URL(limpia);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Protocolo inválido');
    }
  } catch (_) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La URL del perfil no tiene un formato válido' }
    ]);
  }
  return limpia;
}

module.exports = {
  TIPOS_TELEFONO,
  validarEnteroPositivo,
  validarTexto,
  formatearFechaISO,
  validarFechaNacimiento,
  calcularEdad,
  validarNumeroTelefono,
  validarTipoTelefono,
  validarUrlPerfil
};
