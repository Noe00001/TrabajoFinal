const Usuario = require('../models/Usuario');
const UsuarioRepository = require('../repositories/UsuarioRepository');
const TelefonoRepository = require('../repositories/TelefonoRepository');
const PerfilSocialRepository = require('../repositories/PerfilSocialRepository');
const AppError = require('../utils/AppError');

class UsuarioService {
  async listar() {
    const usuarios = await UsuarioRepository.listarActivos();
    return usuarios.map((u) => u.toJSON());
  }

  async listarCompleto() {
    const [usuarios, telefonos, perfiles] = await Promise.all([
      UsuarioRepository.listarActivos(),
      TelefonoRepository.listarTodos(),
      PerfilSocialRepository.listarTodos()
    ]);

    const telPorUsuario = new Map();
    for (const tel of telefonos) {
      const uid = tel.usuarioId;
      if (!telPorUsuario.has(uid)) telPorUsuario.set(uid, []);
      telPorUsuario.get(uid).push(tel.toJSON());
    }

    const perfPorUsuario = new Map();
    for (const perf of perfiles) {
      const uid = perf.usuarioId;
      if (!perfPorUsuario.has(uid)) perfPorUsuario.set(uid, []);
      perfPorUsuario.get(uid).push(perf.toJSON());
    }

    return usuarios.map((u) => ({
      ...u.toJSON(),
      telefonos: telPorUsuario.get(u.id) || [],
      perfiles: perfPorUsuario.get(u.id) || []
    }));
  }

  async obtenerDetalle(id) {
    const usuario = await UsuarioRepository.buscarActivoPorId(id);
    if (!usuario) {
      throw new AppError(404, 'La persona solicitada no existe');
    }

    const [telefonos, perfiles] = await Promise.all([
      TelefonoRepository.listarPorUsuario(id),
      PerfilSocialRepository.listarPorUsuario(id)
    ]);

    return {
      ...usuario.toJSON(),
      telefonos: telefonos.map((t) => t.toJSON()),
      perfiles: perfiles.map((p) => p.toJSON())
    };
  }

  async crear(datos) {
    // El constructor valida formato, fecha real/no futura e ignora estado/edad del body
    const modelo = new Usuario({
      nombre: datos.nombre,
      apellido: datos.apellido,
      fechaNacimiento: datos.fecha_nacimiento ?? datos.fechaNacimiento,
      ciudad: datos.ciudad,
      estado: 1
    });

    const creado = await UsuarioRepository.crear({
      nombre: modelo.nombre,
      apellido: modelo.apellido,
      fechaNacimiento: modelo.fechaNacimiento,
      ciudad: modelo.ciudad
    });

    return creado.toJSON();
  }

  async actualizar(id, datos) {
    const existente = await UsuarioRepository.buscarActivoPorId(id);
    if (!existente) {
      throw new AppError(404, 'La persona solicitada no existe');
    }

    const modelo = new Usuario({
      id,
      nombre: datos.nombre,
      apellido: datos.apellido,
      fechaNacimiento: datos.fecha_nacimiento ?? datos.fechaNacimiento,
      ciudad: datos.ciudad,
      estado: 1
    });

    const actualizado = await UsuarioRepository.actualizar(id, {
      nombre: modelo.nombre,
      apellido: modelo.apellido,
      fechaNacimiento: modelo.fechaNacimiento,
      ciudad: modelo.ciudad
    });

    return actualizado.toJSON();
  }

  async eliminar(id) {
    const eliminado = await UsuarioRepository.borradoLogico(id);
    if (!eliminado) {
      throw new AppError(404, 'La persona solicitada no existe');
    }
    return { mensaje: 'Persona eliminada correctamente' };
  }
}

module.exports = new UsuarioService();
