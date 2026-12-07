const AuthService = require('../services/AuthService');
const OAuthService = require('../services/OAuthService');
const AppError = require('../utils/AppError');

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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

  async iniciarGoogle(req, res, next) {
    try {
      const url = await OAuthService.iniciarFlujo('google', req.query);
      res.redirect(302, url);
    } catch (err) {
      next(err);
    }
  }

  async callbackGoogle(req, res, next) {
    try {
      const destino = await OAuthService.procesarCallback('google', req.query);
      res.redirect(302, destino);
    } catch (err) {
      next(err);
    }
  }

  async iniciarFacebook(req, res, next) {
    try {
      const url = await OAuthService.iniciarFlujo('facebook', req.query);
      res.redirect(302, url);
    } catch (err) {
      next(err);
    }
  }

  async callbackFacebook(req, res, next) {
    try {
      const destino = await OAuthService.procesarCallback('facebook', req.query);
      res.redirect(302, destino);
    } catch (err) {
      next(err);
    }
  }

  async resultadoOAuth(req, res, next) {
    try {
      const codigo = typeof req.query.codigo === 'string' ? req.query.codigo.trim() : '';
      if (!codigo) {
        throw new AppError(400, 'No se recibió ningún código OAuth en la URL');
      }

      const prefiereJson = (req.headers.accept || '').includes('application/json') || req.query.formato === 'json';
      if (prefiereJson) {
        return res.status(200).json({
          mensaje: 'Autenticación OAuth exitosa. Canjee este código de un solo uso en POST /api/auth/oauth/token',
          codigo
        });
      }

      const codigoSeguro = escaparHtml(codigo);
      res.status(200).type('html').send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Resultado OAuth 2.0</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 20px; color: #1e293b; }
    .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 24px; background: #f8fafc; }
    code { display: block; padding: 12px; background: #0f172a; color: #f8fafc; border-radius: 6px; word-break: break-all; margin: 12px 0; }
    button { background: #2563eb; color: #fff; border: none; padding: 10px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; }
    pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 6px; overflow-x: auto; display: none; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Autenticación OAuth 2.0 completada</h2>
    <p>Código temporal de un solo uso (válido por máximo 5 minutos):</p>
    <code id="codigo">${codigoSeguro}</code>
    <p>Envía este código a <strong>POST /api/auth/oauth/token</strong> con <code>{ "codigo": "..." }</code> para obtener tu JWT.</p>
    <button id="btnCanjear">Canjear por JWT aquí</button>
    <pre id="salida"></pre>
  </div>
  <script>
    document.getElementById('btnCanjear').addEventListener('click', async () => {
      const salida = document.getElementById('salida');
      salida.style.display = 'block';
      salida.textContent = 'Canjeando código...';
      try {
        const r = await fetch('/api/auth/oauth/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ codigo: document.getElementById('codigo').textContent })
        });
        const data = await r.json();
        salida.textContent = JSON.stringify(data, null, 2);
      } catch (e) {
        salida.textContent = 'Error al canjear: ' + e.message;
      }
    });
  </script>
</body>
</html>`);
    } catch (err) {
      next(err);
    }
  }

  async canjearTokenOAuth(req, res, next) {
    try {
      const resultado = await OAuthService.canjearCodigo(req.body);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
