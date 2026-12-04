const { validarTexto } = require('../utils/validators');

class RedSocial {
  #id;
  #nombre;

  constructor({ id = null, nombre }) {
    this.#id = id !== null && id !== undefined ? Number(id) : null;
    this.nombre = nombre;
  }

  get id() {
    return this.#id;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    this.#nombre = validarTexto(valor, 'nombre', 60, 2);
  }

  static fromRow(fila) {
    if (!fila) return null;
    return new RedSocial({
      id: fila.id,
      nombre: fila.nombre
    });
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre
    };
  }
}

module.exports = RedSocial;
