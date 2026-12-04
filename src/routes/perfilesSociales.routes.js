const express = require('express');
const authJwt = require('../middleware/authJwt');
const PerfilSocialController = require('../controllers/PerfilSocialController');
const {
  validarParams,
  validarPerfilCrearBody,
  validarPerfilActualizarBody
} = require('../middleware/validation/resourceValidators');

const router = express.Router();

router.use(authJwt);

router.get('/usuario/:usuarioId', validarParams('usuarioId'), (req, res, next) => PerfilSocialController.listarPorUsuario(req, res, next));
router.get('/', (req, res, next) => PerfilSocialController.listar(req, res, next));
router.get('/:redSocialId/:usuarioId', validarParams('redSocialId', 'usuarioId'), (req, res, next) => PerfilSocialController.obtenerUno(req, res, next));
router.post('/', validarPerfilCrearBody, (req, res, next) => PerfilSocialController.crear(req, res, next));
router.put('/:redSocialId/:usuarioId', validarPerfilActualizarBody, (req, res, next) => PerfilSocialController.actualizar(req, res, next));
router.delete('/:redSocialId/:usuarioId', validarParams('redSocialId', 'usuarioId'), (req, res, next) => PerfilSocialController.eliminar(req, res, next));

module.exports = router;
