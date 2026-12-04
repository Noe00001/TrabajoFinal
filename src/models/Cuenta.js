const { normalizarCorreo, validarNombre } = require('../utils/validators');

/**
 * Modelo de dominio Cuenta con encapsulamiento estricto (campos privados #)
 * y validacion en setters. Nunca expone el hash de contrasena en su salida publica.
 */
class Cuenta {
  #id;
  #correo;
  #nombre;
  #passwordHash;
  #verificada;
  #creadaEn;

  constructor({
    id = null,
    correo,
    nombre,
    passwordHash = null,
    verificada = false,
    creadaEn = null
  }) {
    this.#id = id !== null && id !== undefined ? Number(id) : null;
    this.correo = correo;
    this.nombre = nombre;
    this.#passwordHash = passwordHash || null;
    this.#verificada = Boolean(verificada);
    this.#creadaEn = creadaEn || null;
  }

  get id() {
    return this.#id;
  }

  get correo() {
    return this.#correo;
  }

  set correo(valor) {
    this.#correo = normalizarCorreo(valor, 'correo');
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    this.#nombre = validarNombre(valor, 'nombre', 100);
  }

  get verificada() {
    return this.#verificada;
  }

  get creadaEn() {
    return this.#creadaEn;
  }

  get passwordHash() {
    return this.#passwordHash;
  }

  tienePassword() {
    return Boolean(this.#passwordHash);
  }

  static fromRow(fila) {
    if (!fila) return null;
    return new Cuenta({
      id: fila.id,
      correo: fila.correo,
      nombre: fila.nombre,
      passwordHash: fila.password_hash,
      verificada: fila.verificada,
      creadaEn: fila.creada_en
    });
  }

  toPublic() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificada: this.#verificada
    };
  }

  toJSON() {
    return this.toPublic();
  }
}

module.exports = Cuenta;
