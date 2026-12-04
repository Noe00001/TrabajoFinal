const RedSocial = require('../models/RedSocial');
const RedSocialRepository = require('../repositories/RedSocialRepository');
const AppError = require('../utils/AppError');

class RedSocialService {
  async listar() {
    const redes = await RedSocialRepository.listarTodas();
    return redes.map((r) => r.toJSON());
  }

  async obtenerPorId(id) {
    const red = await RedSocialRepository.buscarPorId(id);
    if (!red) {
      throw new AppError(404, 'La red social solicitada no existe');
    }
    return red.toJSON();
  }

  async crear(datos) {
    const modelo = new RedSocial({ nombre: datos.nombre });
    const creada = await RedSocialRepository.crear({ nombre: modelo.nombre });
    return creada.toJSON();
  }

  async actualizar(id, datos) {
    const existente = await RedSocialRepository.buscarPorId(id);
    if (!existente) {
      throw new AppError(404, 'La red social solicitada no existe');
    }
    const modelo = new RedSocial({ id, nombre: datos.nombre });
    const actualizada = await RedSocialRepository.actualizar(id, { nombre: modelo.nombre });
    return actualizada.toJSON();
  }

  async eliminar(id) {
    const existente = await RedSocialRepository.buscarPorId(id);
    if (!existente) {
      throw new AppError(404, 'La red social solicitada no existe');
    }
    await RedSocialRepository.eliminar(id);
    return { mensaje: 'Red social eliminada correctamente' };
  }
}

module.exports = new RedSocialService();
