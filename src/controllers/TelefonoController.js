const TelefonoService = require('../services/TelefonoService');

class TelefonoController {
  async listar(req, res, next) {
    try {
      const datos = await TelefonoService.listar(req.query);
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async listarPorUsuario(req, res, next) {
    try {
      const datos = await TelefonoService.listarPorUsuario(req.params.usuarioId);
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async obtenerPorId(req, res, next) {
    try {
      const datos = await TelefonoService.obtenerPorId(req.params.id);
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async crear(req, res, next) {
    try {
      const creado = await TelefonoService.crear(req.body);
      res.status(201).json(creado);
    } catch (err) {
      next(err);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await TelefonoService.actualizar(req.params.id, req.body);
      res.status(200).json(actualizado);
    } catch (err) {
      next(err);
    }
  }

  async eliminar(req, res, next) {
    try {
      const respuesta = await TelefonoService.eliminar(req.params.id);
      res.status(200).json(respuesta);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new TelefonoController();
