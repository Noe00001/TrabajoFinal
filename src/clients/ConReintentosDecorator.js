/**
 * Patron Decorator: envuelve al cliente HTTP de comunicacion entre microservicios
 * agregando politica de reintentos ante fallos transitorios (502/503 o despertar en Render)
 * sin modificar la clase original GestionClient.
 */
class ConReintentosDecorator {
  #cliente;
  #maxReintentos;
  #esperaMs;

  constructor(cliente, { maxReintentos = 1, esperaMs = 1500 } = {}) {
    this.#cliente = cliente;
    this.#maxReintentos = Math.max(0, Number(maxReintentos) || 0);
    this.#esperaMs = Math.max(100, Number(esperaMs) || 1500);
  }

  async obtenerPersonasCompletas(token) {
    let ultimoError;

    for (let intento = 0; intento <= this.#maxReintentos; intento += 1) {
      try {
        return await this.#cliente.obtenerPersonasCompletas(token);
      } catch (err) {
        ultimoError = err;
        const esTransitorio = err && (err.status === 502 || err.status === 503);
        if (!esTransitorio || intento === this.#maxReintentos) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, this.#esperaMs * (intento + 1)));
      }
    }

    throw ultimoError;
  }
}

module.exports = ConReintentosDecorator;
