const express = require('express');
const AuthController = require('../controllers/AuthController');
const authJwt = require('../middleware/authJwt');

const router = express.Router();

// Autenticacion por correo y contrasena
router.post('/registro', (req, res, next) => AuthController.registro(req, res, next));
router.post('/verificar', (req, res, next) => AuthController.verificar(req, res, next));
router.post('/reenviar-verificacion', (req, res, next) => AuthController.reenviarVerificacion(req, res, next));
router.post('/login', (req, res, next) => AuthController.login(req, res, next));
router.get('/perfil', authJwt, (req, res, next) => AuthController.perfil(req, res, next));

// OAuth 2.0 (Google y Facebook)
router.get('/google', (req, res, next) => AuthController.iniciarGoogle(req, res, next));
router.get('/google/callback', (req, res, next) => AuthController.callbackGoogle(req, res, next));
router.get('/facebook', (req, res, next) => AuthController.iniciarFacebook(req, res, next));
router.get('/facebook/callback', (req, res, next) => AuthController.callbackFacebook(req, res, next));

// Retorno de prueba y canje de codigo temporal por JWT
router.get('/oauth/resultado', (req, res, next) => AuthController.resultadoOAuth(req, res, next));
router.post('/oauth/token', (req, res, next) => AuthController.canjearTokenOAuth(req, res, next));

module.exports = router;
