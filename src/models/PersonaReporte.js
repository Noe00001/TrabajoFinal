function calcularEdadRespaldo(fechaIso) {
  if (typeof fechaIso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fechaIso)) return 0;
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getUTCFullYear() - anio;
  const m = hoy.getUTCMonth() + 1;
  const d = hoy.getUTCDate();
  if (m < mes || (m === mes && d < dia)) edad -= 1;
  return Math.max(0, edad);
}

/**
 * Modelo de dominio PersonaReporte con encapsulamiento (campos privados #)
 * para estructurar y sanear la informacion recibida desde srv-gestion antes de dibujar el PDF.
 */
class PersonaReporte {
  #id;
  #nombreCompleto;
  #fechaNacimiento;
  #edad;
  #ciudad;
  #telefonos;
  #perfiles;

  constructor(crudo = {}) {
    this.#id = Number(crudo.id) || 0;
    const nombre = String(crudo.nombre || '').trim();
    const apellido = String(crudo.apellido || '').trim();
    this.#nombreCompleto = `${nombre} ${apellido}`.trim() || 'Sin nombre';

    const fechaRaw = crudo.fecha_nacimiento || crudo.fechaNacimiento || '';
    this.#fechaNacimiento = String(fechaRaw).slice(0, 10) || 'No registrada';

    this.#edad = Number.isInteger(crudo.edad)
      ? crudo.edad
      : calcularEdadRespaldo(this.#fechaNacimiento);

    this.#ciudad = String(crudo.ciudad || 'No registrada').trim();

    const listaTel = Array.isArray(crudo.telefonos) ? crudo.telefonos : [];
    this.#telefonos = listaTel.map((t) => ({
      numero: String(t.numero || '').trim(),
      tipo: String(t.tipo || 'Otro').trim(),
      activo: t.activo !== false
    }));

    const listaPerf = Array.isArray(crudo.perfiles)
      ? crudo.perfiles
      : Array.isArray(crudo.perfiles_sociales)
        ? crudo.perfiles_sociales
        : [];

    this.#perfiles = listaPerf.map((p) => ({
      redSocial: String(p.red_social || p.redSocial || `Red #${p.red_social_id || ''}`).trim(),
      urlPerfil: String(p.url_perfil || p.urlPerfil || '').trim()
    }));
  }

  get id() {
    return this.#id;
  }

  get nombreCompleto() {
    return this.#nombreCompleto;
  }

  get fechaNacimiento() {
    return this.#fechaNacimiento;
  }

  get edad() {
    return this.#edad;
  }

  get ciudad() {
    return this.#ciudad;
  }

  get telefonos() {
    return [...this.#telefonos];
  }

  get perfiles() {
    return [...this.#perfiles];
  }

  tieneTelefonos() {
    return this.#telefonos.length > 0;
  }

  tienePerfiles() {
    return this.#perfiles.length > 0;
  }
}

module.exports = PersonaReporte;
