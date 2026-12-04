const {
  validarEnteroPositivo,
  validarNumeroTelefono,
  validarTipoTelefono
} = require('../utils/validators');

class Telefono {
  #id;
  #numero;
  #tipo;
  #activo;
  #usuarioId;

  constructor({
    id = null,
    numero,
    tipo,
    activo = true,
    usuarioId,
    usuario_id
  }) {
    this.#id = id !== null && id !== undefined ? Number(id) : null;
    this.numero = numero;
    this.tipo = tipo;
    this.activo = activo;
    this.usuarioId = usuarioId ?? usuario_id;
  }

  get id() {
    return this.#id;
  }

  get numero() {
    return this.#numero;
  }

  set numero(valor) {
    this.#numero = validarNumeroTelefono(valor, 'numero');
  }

  get tipo() {
    return this.#tipo;
  }

  set tipo(valor) {
    this.#tipo = validarTipoTelefono(valor, 'tipo');
  }

  get activo() {
    return this.#activo;
  }

  set activo(valor) {
    this.#activo = valor === undefined ? true : Boolean(valor);
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  set usuarioId(valor) {
    this.#usuarioId = validarEnteroPositivo(valor, 'usuario_id');
  }

  static fromRow(fila) {
    if (!fila) return null;
    return new Telefono({
      id: fila.id,
      numero: fila.numero,
      tipo: fila.tipo,
      activo: fila.activo,
      usuario_id: fila.usuario_id
    });
  }

  toJSON() {
    return {
      id: this.#id,
      numero: this.#numero,
      tipo: this.#tipo,
      activo: this.#activo,
      usuario_id: this.#usuarioId
    };
  }
}

module.exports = Telefono;
