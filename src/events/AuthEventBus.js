/**
 * Patron Observer (implementacion propia):
 * Desacopla la logica principal del registro/reenvio respecto a efectos secundarios
 * como el despacho de correos de verificacion con EmailJS.
 */
class AuthEventBus {
  #suscriptores;

  constructor() {
    this.#suscriptores = new Map();
  }

  suscribir(evento, observador) {
    if (typeof observador !== 'function') {
      throw new TypeError('El observador debe ser una función');
    }
    if (!this.#suscriptores.has(evento)) {
      this.#suscriptores.set(evento, []);
    }
    this.#suscriptores.get(evento).push(observador);
  }

  async notificar(evento, payload) {
    const lista = this.#suscriptores.get(evento) || [];
    for (const observador of lista) {
      await observador(payload);
    }
  }
}

module.exports = AuthEventBus;
