const express = require('express');
const authJwt = require('../middleware/authJwt');
const UsuarioController = require('../controllers/UsuarioController');
const TelefonoController = require('../controllers/TelefonoController');
const PerfilSocialController = require('../controllers/PerfilSocialController');
const {
  validarParams,
  validarUsuarioBody
} = require('../middleware/validation/resourceValidators');

const router = express.Router();

router.use(authJwt);

// IMPORTANTE: /completo se declara antes de /:id
router.get('/completo', (req, res, next) => UsuarioController.listarCompleto(req, res, next));
router.get('/', (req, res, next) => UsuarioController.listar(req, res, next));
router.get('/:usuarioId/telefonos', validarParams('usuarioId'), (req, res, next) => TelefonoController.listarPorUsuario(req, res, next));
router.get('/:usuarioId/perfiles-sociales', validarParams('usuarioId'), (req, res, next) => PerfilSocialController.listarPorUsuario(req, res, next));
router.get('/:id', validarParams('id'), (req, res, next) => UsuarioController.obtenerDetalle(req, res, next));
router.post('/', validarUsuarioBody(), (req, res, next) => UsuarioController.crear(req, res, next));
router.put('/:id', validarUsuarioBody(['id']), (req, res, next) => UsuarioController.actualizar(req, res, next));
router.delete('/:id', validarParams('id'), (req, res, next) => UsuarioController.eliminar(req, res, next));

module.exports = router;
