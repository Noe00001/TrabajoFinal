const AuthService = require('../services/AuthService');

class AuthController {
  async registro(req, res, next) {
    try {
      const resultado = await AuthService.registrar(req.body);
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async verificar(req, res, next) {
    try {
      const resultado = await AuthService.verificarCorreo(req.body);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async reenviarVerificacion(req, res, next) {
    try {
      const resultado = await AuthService.reenviarVerificacion(req.body);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const resultado = await AuthService.login(req.body);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async perfil(req, res, next) {
    try {
      const resultado = await AuthService.obtenerPerfil(req.usuario.id);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
