const express = require('express');
const AuthController = require('../controllers/AuthController');
const authJwt = require('../middleware/authJwt');

const router = express.Router();

router.post('/registro', (req, res, next) => AuthController.registro(req, res, next));
router.post('/verificar', (req, res, next) => AuthController.verificar(req, res, next));
router.post('/reenviar-verificacion', (req, res, next) => AuthController.reenviarVerificacion(req, res, next));
router.post('/login', (req, res, next) => AuthController.login(req, res, next));
router.get('/perfil', authJwt, (req, res, next) => AuthController.perfil(req, res, next));

module.exports = router;
