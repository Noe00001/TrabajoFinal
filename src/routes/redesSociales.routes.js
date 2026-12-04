const express = require('express');
const authJwt = require('../middleware/authJwt');
const RedSocialController = require('../controllers/RedSocialController');
const {
  validarParams,
  validarRedSocialBody
} = require('../middleware/validation/resourceValidators');

const router = express.Router();

router.use(authJwt);

router.get('/', (req, res, next) => RedSocialController.listar(req, res, next));
router.get('/:id', validarParams('id'), (req, res, next) => RedSocialController.obtenerPorId(req, res, next));
router.post('/', validarRedSocialBody(), (req, res, next) => RedSocialController.crear(req, res, next));
router.put('/:id', validarRedSocialBody(['id']), (req, res, next) => RedSocialController.actualizar(req, res, next));
router.delete('/:id', validarParams('id'), (req, res, next) => RedSocialController.eliminar(req, res, next));

module.exports = router;
