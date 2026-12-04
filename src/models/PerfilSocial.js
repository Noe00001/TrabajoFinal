const {
  validarEnteroPositivo,
  validarUrlPerfil
} = require('../utils/validators');

class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #redSocialNombre;

  constructor({
    redSocialId,
    red_social_id,
    usuarioId,
    usuario_id,
    urlPerfil,
    url_perfil,
    redSocialNombre = null,
    red_social_nombre = null
  }) {
    this.redSocialId = redSocialId ?? red_social_id;
    this.usuarioId = usuarioId ?? usuario_id;
    this.urlPerfil = urlPerfil ?? url_perfil;
    this.#redSocialNombre = redSocialNombre ?? red_social_nombre ?? null;
  }

  get redSocialId() {
    return this.#redSocialId;
  }

  set redSocialId(valor) {
    this.#redSocialId = validarEnteroPositivo(valor, 'red_social_id');
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  set usuarioId(valor) {
    this.#usuarioId = validarEnteroPositivo(valor, 'usuario_id');
  }

  get urlPerfil() {
    return this.#urlPerfil;
  }

  set urlPerfil(valor) {
    this.#urlPerfil = validarUrlPerfil(valor, 'url_perfil');
  }

  get redSocialNombre() {
    return this.#redSocialNombre;
  }

  static fromRow(fila) {
    if (!fila) return null;
    return new PerfilSocial({
      red_social_id: fila.red_social_id,
      usuario_id: fila.usuario_id,
      url_perfil: fila.url_perfil,
      red_social_nombre: fila.red_social_nombre || null
    });
  }

  toJSON() {
    const base = {
      red_social_id: this.#redSocialId,
      usuario_id: this.#usuarioId,
      url_perfil: this.#urlPerfil
    };
    if (this.#redSocialNombre) {
      base.red_social = this.#redSocialNombre;
    }
    return base;
  }
}

module.exports = PerfilSocial;
