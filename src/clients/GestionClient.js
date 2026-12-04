const env = require('../config/env');
const AppError = require('../utils/AppError');

class GestionClient {
  #baseUrl;
  #timeoutMs;

  constructor({ baseUrl = env.GESTION_URL, timeoutMs = env.GESTION_TIMEOUT_MS } = {}) {
    this.#baseUrl = baseUrl.replace(/\/+$/, '');
    this.#timeoutMs = Number(timeoutMs) || 65000;
  }

  async obtenerPersonasCompletas(token) {
    const url = `${this.#baseUrl}/api/usuarios/completo`;

    let respuesta;
    try {
      respuesta = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        },
        signal: AbortSignal.timeout(this.#timeoutMs)
      });
    } catch (err) {
      throw new AppError(
        503,
        'El microservicio de gestión de personal no está disponible o agotó el tiempo de espera'
      );
    }

    if (respuesta.status === 401 || respuesta.status === 403) {
      throw new AppError(401, 'Token rechazado por el microservicio de gestión de personal');
    }

    if (!respuesta.ok) {
      throw new AppError(502, 'El microservicio de gestión de personal devolvió una respuesta inválida');
    }

    let datos;
    try {
      datos = await respuesta.json();
    } catch (_) {
      throw new AppError(502, 'La respuesta del microservicio de gestión de personal no es JSON válido');
    }

    if (!Array.isArray(datos)) {
      throw new AppError(502, 'Formato inesperado recibido desde gestión de personal');
    }

    return datos;
  }
}

module.exports = GestionClient;
