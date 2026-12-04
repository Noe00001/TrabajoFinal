const UsuarioService = require('../services/UsuarioService');

class UsuarioController {
  async listar(req, res, next) {
    try {
      const datos = await UsuarioService.listar();
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async listarCompleto(req, res, next) {
    try {
      const datos = await UsuarioService.listarCompleto();
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async obtenerDetalle(req, res, next) {
    try {
      const datos = await UsuarioService.obtenerDetalle(req.params.id);
      res.status(200).json(datos);
    } catch (err) {
      next(err);
    }
  }

  async crear(req, res, next) {
    try {
      const creado = await UsuarioService.crear(req.body);
      res.status(201).json(creado);
    } catch (err) {
      next(err);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await UsuarioService.actualizar(req.params.id, req.body);
      res.status(200).json(actualizado);
    } catch (err) {
      next(err);
    }
  }

  async eliminar(req, res, next) {
    try {
      const respuesta = await UsuarioService.eliminar(req.params.id);
      res.status(200).json(respuesta);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new UsuarioController();
