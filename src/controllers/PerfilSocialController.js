const PerfilSocialService = require('../services/PerfilSocialService');

class PerfilSocialController {
  async listar(req, res, next) {
    try {
      const datos = await PerfilSocialService.listar();
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async listarPorUsuario(req, res, next) {
    try {
      const datos = await PerfilSocialService.listarPorUsuario(req.params.usuarioId);
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async obtenerUno(req, res, next) {
    try {
      const datos = await PerfilSocialService.obtenerUno(req.params.redSocialId, req.params.usuarioId);
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async crear(req, res, next) {
    try {
      const creado = await PerfilSocialService.crear(req.body);
      res.status(201).json(creado);
    } catch (err) {
      next(err);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await PerfilSocialService.actualizar(
        req.params.redSocialId,
        req.params.usuarioId,
        req.body
      );
      res.status(200).json(actualizado);
    } catch (err) {
      next(err);
    }
  }

  async eliminar(req, res, next) {
    try {
      const respuesta = await PerfilSocialService.eliminar(req.params.redSocialId, req.params.usuarioId);
      res.status(200).json(respuesta);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new PerfilSocialController();
