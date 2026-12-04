const RedSocialService = require('../services/RedSocialService');

class RedSocialController {
  async listar(req, res, next) {
    try {
      const datos = await RedSocialService.listar();
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async obtenerPorId(req, res, next) {
    try {
      const datos = await RedSocialService.obtenerPorId(req.params.id);
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async crear(req, res, next) {
    try {
      const creada = await RedSocialService.crear(req.body);
      res.status(201).json(creada);
    } catch (err) {
      next(err);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizada = await RedSocialService.actualizar(req.params.id, req.body);
      res.status(200).json(actualizada);
    } catch (err) {
      next(err);
    }
  }

  async eliminar(req, res, next) {
    try {
      const respuesta = await RedSocialService.eliminar(req.params.id);
      res.status(200).json(respuesta);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new RedSocialController();
