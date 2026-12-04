const Telefono = require('../models/Telefono');
const TelefonoRepository = require('../repositories/TelefonoRepository');
const UsuarioRepository = require('../repositories/UsuarioRepository');
const AppError = require('../utils/AppError');
const { validarEnteroPositivo } = require('../utils/validators');

class TelefonoService {
  async listar(query = {}) {
    const filtroUsuario = query.usuario_id ?? query.usuarioId;
    if (filtroUsuario !== undefined) {
      const uid = validarEnteroPositivo(filtroUsuario, 'usuario_id');
      return this.listarPorUsuario(uid);
    }
    const telefonos = await TelefonoRepository.listarTodos();
    return telefonos.map((t) => t.toJSON());
  }

  async listarPorUsuario(usuarioId) {
    const usuario = await UsuarioRepository.buscarActivoPorId(usuarioId);
    if (!usuario) {
      throw new AppError(404, 'La persona indicada no existe');
    }
    const telefonos = await TelefonoRepository.listarPorUsuario(usuarioId);
    return telefonos.map((t) => t.toJSON());
  }

  async obtenerPorId(id) {
    const telefono = await TelefonoRepository.buscarPorId(id);
    if (!telefono) {
      throw new AppError(404, 'El teléfono solicitado no existe');
    }
    return telefono.toJSON();
  }

  async crear(datos) {
    const modelo = new Telefono({
      numero: datos.numero,
      tipo: datos.tipo,
      activo: datos.activo !== undefined ? datos.activo : true,
      usuarioId: datos.usuario_id ?? datos.usuarioId
    });

    const usuario = await UsuarioRepository.buscarActivoPorId(modelo.usuarioId);
    if (!usuario) {
      throw new AppError(400, 'La persona asociada al teléfono no existe o está inactiva', [
        { campo: 'usuario_id', mensaje: 'No existe una persona activa con ese identificador' }
      ]);
    }

    const creado = await TelefonoRepository.crear({
      numero: modelo.numero,
      tipo: modelo.tipo,
      activo: modelo.activo,
      usuarioId: modelo.usuarioId
    });
    return creado.toJSON();
  }

  async actualizar(id, datos) {
    const actual = await TelefonoRepository.buscarPorId(id);
    if (!actual) {
      throw new AppError(404, 'El teléfono solicitado no existe');
    }

    const nuevoUsuarioId = datos.usuario_id ?? datos.usuarioId ?? actual.usuarioId;
    const modelo = new Telefono({
      id,
      numero: datos.numero,
      tipo: datos.tipo,
      activo: datos.activo !== undefined ? datos.activo : actual.activo,
      usuarioId: nuevoUsuarioId
    });

    const usuario = await UsuarioRepository.buscarActivoPorId(modelo.usuarioId);
    if (!usuario) {
      throw new AppError(400, 'La persona asociada al teléfono no existe o está inactiva', [
        { campo: 'usuario_id', mensaje: 'No existe una persona activa con ese identificador' }
      ]);
    }

    const actualizado = await TelefonoRepository.actualizar(id, {
      numero: modelo.numero,
      tipo: modelo.tipo,
      activo: modelo.activo,
      usuarioId: modelo.usuarioId
    });
    return actualizado.toJSON();
  }

  async eliminar(id) {
    const actual = await TelefonoRepository.buscarPorId(id);
    if (!actual) {
      throw new AppError(404, 'El teléfono solicitado no existe');
    }
    await TelefonoRepository.eliminar(id);
    return { mensaje: 'Teléfono eliminado correctamente' };
  }
}

module.exports = new TelefonoService();
