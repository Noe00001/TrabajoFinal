const { validarBodyConParams, validarParams } = require('./ValidationChain');
const { TIPOS_TELEFONO } = require('../../utils/validators');

const validarUsuarioBody = (nombresParams = []) => validarBodyConParams(nombresParams, (req, errores) => {
  const b = req.body;
  const fecha = b.fecha_nacimiento ?? b.fechaNacimiento;

  if (typeof b.nombre !== 'string' || b.nombre.trim().length < 2 || b.nombre.trim().length > 80) {
    errores.push({ campo: 'nombre', mensaje: 'El nombre es obligatorio y debe tener entre 2 y 80 caracteres' });
  }
  if (typeof b.apellido !== 'string' || b.apellido.trim().length < 2 || b.apellido.trim().length > 80) {
    errores.push({ campo: 'apellido', mensaje: 'El apellido es obligatorio y debe tener entre 2 y 80 caracteres' });
  }
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha.trim())) {
    errores.push({ campo: 'fecha_nacimiento', mensaje: 'La fecha de nacimiento debe tener formato YYYY-MM-DD' });
  }
  if (typeof b.ciudad !== 'string' || b.ciudad.trim().length < 2 || b.ciudad.trim().length > 80) {
    errores.push({ campo: 'ciudad', mensaje: 'La ciudad es obligatoria y debe tener entre 2 y 80 caracteres' });
  }
});

const validarTelefonoBody = (nombresParams = []) => validarBodyConParams(nombresParams, (req, errores) => {
  const b = req.body;
  const usuarioId = b.usuario_id ?? b.usuarioId;
  const numero = typeof b.numero === 'string' ? b.numero.trim().replace(/[\s-]/g, '') : '';

  if (!/^\+?\d{7,15}$/.test(numero) || numero.length > 16) {
    errores.push({ campo: 'numero', mensaje: 'El número debe contener entre 7 y 15 dígitos (con + inicial opcional)' });
  }
  if (typeof b.tipo !== 'string' || !TIPOS_TELEFONO.includes(b.tipo.trim())) {
    errores.push({ campo: 'tipo', mensaje: `El tipo debe ser uno de: ${TIPOS_TELEFONO.join(', ')}` });
  }
  if (b.activo !== undefined && typeof b.activo !== 'boolean') {
    errores.push({ campo: 'activo', mensaje: 'El campo activo debe ser booleano (true o false)' });
  }
  if (nombresParams.length === 0 || usuarioId !== undefined) {
    if (!/^[1-9]\d*$/.test(String(usuarioId ?? '').trim())) {
      errores.push({ campo: 'usuario_id', mensaje: 'El campo usuario_id debe ser un entero positivo' });
    }
  }
});

const validarRedSocialBody = (nombresParams = []) => validarBodyConParams(nombresParams, (req, errores) => {
  const nombre = req.body.nombre;
  if (typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.trim().length > 60) {
    errores.push({ campo: 'nombre', mensaje: 'El nombre de la red social debe tener entre 2 y 60 caracteres' });
  }
});

const validarPerfilCrearBody = validarBodyConParams([], (req, errores) => {
  const b = req.body;
  const redSocialId = b.red_social_id ?? b.redSocialId;
  const usuarioId = b.usuario_id ?? b.usuarioId;
  const urlPerfil = b.url_perfil ?? b.urlPerfil;

  if (!/^[1-9]\d*$/.test(String(redSocialId ?? '').trim())) {
    errores.push({ campo: 'red_social_id', mensaje: 'El campo red_social_id debe ser un entero positivo' });
  }
  if (!/^[1-9]\d*$/.test(String(usuarioId ?? '').trim())) {
    errores.push({ campo: 'usuario_id', mensaje: 'El campo usuario_id debe ser un entero positivo' });
  }
  if (typeof urlPerfil !== 'string' || !/^https?:\/\/.+/i.test(urlPerfil.trim()) || urlPerfil.trim().length > 255) {
    errores.push({ campo: 'url_perfil', mensaje: 'El campo url_perfil debe iniciar con http:// o https:// (máx. 255 caracteres)' });
  }
});

const validarPerfilActualizarBody = validarBodyConParams(['redSocialId', 'usuarioId'], (req, errores) => {
  const urlPerfil = req.body.url_perfil ?? req.body.urlPerfil;
  if (typeof urlPerfil !== 'string' || !/^https?:\/\/.+/i.test(urlPerfil.trim()) || urlPerfil.trim().length > 255) {
    errores.push({ campo: 'url_perfil', mensaje: 'El campo url_perfil debe iniciar con http:// o https:// (máx. 255 caracteres)' });
  }
});

module.exports = {
  validarParams,
  validarUsuarioBody,
  validarTelefonoBody,
  validarRedSocialBody,
  validarPerfilCrearBody,
  validarPerfilActualizarBody
};
