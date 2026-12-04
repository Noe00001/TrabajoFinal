const express = require('express');
const authJwt = require('../middleware/authJwt');
const TelefonoController = require('../controllers/TelefonoController');
const {
  validarParams,
  validarTelefonoBody
} = require('../middleware/validation/resourceValidators');

const router = express.Router();

router.use(authJwt);

router.get('/usuario/:usuarioId', validarParams('usuarioId'), (req, res, next) => TelefonoController.listarPorUsuario(req, res, next));
router.get('/', (req, res, next) => TelefonoController.listar(req, res, next));
router.get('/:id', validarParams('id'), (req, res, next) => TelefonoController.obtenerPorId(req, res, next));
router.post('/', validarTelefonoBody(), (req, res, next) => TelefonoController.crear(req, res, next));
router.put('/:id', validarTelefonoBody(['id']), (req, res, next) => TelefonoController.actualizar(req, res, next));
router.delete('/:id', validarParams('id'), (req, res, next) => TelefonoController.eliminar(req, res, next));

module.exports = router;
