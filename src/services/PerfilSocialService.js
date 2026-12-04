const PerfilSocial = require('../models/PerfilSocial');
const PerfilSocialRepository = require('../repositories/PerfilSocialRepository');
const UsuarioRepository = require('../repositories/UsuarioRepository');
const RedSocialRepository = require('../repositories/RedSocialRepository');
const AppError = require('../utils/AppError');

class PerfilSocialService {
  async listar() {
    const perfiles = await PerfilSocialRepository.listarTodos();
    return perfiles.map((p) => p.toJSON());
  }

  async listarPorUsuario(usuarioId) {
    const usuario = await UsuarioRepository.buscarActivoPorId(usuarioId);
    if (!usuario) {
      throw new AppError(404, 'La persona indicada no existe');
    }
    const perfiles = await PerfilSocialRepository.listarPorUsuario(usuarioId);
    return perfiles.map((p) => p.toJSON());
  }

  async obtenerUno(redSocialId, usuarioId) {
    const perfil = await PerfilSocialRepository.buscarUno(redSocialId, usuarioId);
    if (!perfil) {
      throw new AppError(404, 'El perfil social solicitado no existe');
    }
    return perfil.toJSON();
  }

  async crear(datos) {
    const modelo = new PerfilSocial({
      redSocialId: datos.red_social_id ?? datos.redSocialId,
      usuarioId: datos.usuario_id ?? datos.usuarioId,
      urlPerfil: datos.url_perfil ?? datos.urlPerfil
    });

    const [usuario, red] = await Promise.all([
      UsuarioRepository.buscarActivoPorId(modelo.usuarioId),
      RedSocialRepository.buscarPorId(modelo.redSocialId)
    ]);

    if (!usuario) {
      throw new AppError(400, 'La persona indicada no existe o está inactiva', [
        { campo: 'usuario_id', mensaje: 'No existe una persona activa con ese identificador' }
      ]);
    }
    if (!red) {
      throw new AppError(400, 'La red social indicada no existe', [
        { campo: 'red_social_id', mensaje: 'No existe una red social con ese identificador' }
      ]);
    }

    const creado = await PerfilSocialRepository.crear({
      redSocialId: modelo.redSocialId,
      usuarioId: modelo.usuarioId,
      urlPerfil: modelo.urlPerfil
    });
    return creado.toJSON();
  }

  async actualizar(redSocialId, usuarioId, datos) {
    const existente = await PerfilSocialRepository.buscarUno(redSocialId, usuarioId);
    if (!existente) {
      throw new AppError(404, 'El perfil social solicitado no existe');
    }

    const modelo = new PerfilSocial({
      redSocialId,
      usuarioId,
      urlPerfil: datos.url_perfil ?? datos.urlPerfil
    });

    const actualizado = await PerfilSocialRepository.actualizar(redSocialId, usuarioId, {
      urlPerfil: modelo.urlPerfil
    });
    return actualizado.toJSON();
  }

  async eliminar(redSocialId, usuarioId) {
    const existente = await PerfilSocialRepository.buscarUno(redSocialId, usuarioId);
    if (!existente) {
      throw new AppError(404, 'El perfil social solicitado no existe');
    }
    await PerfilSocialRepository.eliminar(redSocialId, usuarioId);
    return { mensaje: 'Perfil social eliminado correctamente' };
  }
}

module.exports = new PerfilSocialService();
