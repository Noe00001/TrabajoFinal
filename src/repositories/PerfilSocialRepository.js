const { getDb } = require('../config/db');
const PerfilSocial = require('../models/PerfilSocial');

class PerfilSocialRepository {
  async listarTodos() {
    const sql = getDb();
    const filas = await sql`
      SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil,
             rs.nombre AS red_social_nombre
      FROM personal_management.perfil_social ps
      INNER JOIN personal_management.red_social rs ON rs.id = ps.red_social_id
      INNER JOIN personal_management.usuario u ON u.id = ps.usuario_id
      WHERE u.estado = 1
      ORDER BY ps.usuario_id ASC, ps.red_social_id ASC
    `;
    return filas.map((f) => PerfilSocial.fromRow(f));
  }

  async listarPorUsuario(usuarioId) {
    const sql = getDb();
    const filas = await sql`
      SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil,
             rs.nombre AS red_social_nombre
      FROM personal_management.perfil_social ps
      INNER JOIN personal_management.red_social rs ON rs.id = ps.red_social_id
      WHERE ps.usuario_id = ${usuarioId}
      ORDER BY ps.red_social_id ASC
    `;
    return filas.map((f) => PerfilSocial.fromRow(f));
  }

  async buscarUno(redSocialId, usuarioId) {
    const sql = getDb();
    const [fila] = await sql`
      SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil,
             rs.nombre AS red_social_nombre
      FROM personal_management.perfil_social ps
      INNER JOIN personal_management.red_social rs ON rs.id = ps.red_social_id
      INNER JOIN personal_management.usuario u ON u.id = ps.usuario_id
      WHERE ps.red_social_id = ${redSocialId}
        AND ps.usuario_id = ${usuarioId}
        AND u.estado = 1
      LIMIT 1
    `;
    return PerfilSocial.fromRow(fila);
  }

  async crear({ redSocialId, usuarioId, urlPerfil }) {
    const sql = getDb();
    await sql`
      INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
      VALUES (${redSocialId}, ${usuarioId}, ${urlPerfil})
    `;
    return this.buscarUno(redSocialId, usuarioId);
  }

  async actualizar(redSocialId, usuarioId, { urlPerfil }) {
    const sql = getDb();
    const filas = await sql`
      UPDATE personal_management.perfil_social
      SET url_perfil = ${urlPerfil}
      WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
      RETURNING red_social_id, usuario_id
    `;
    if (filas.length === 0) return null;
    return this.buscarUno(redSocialId, usuarioId);
  }

  async eliminar(redSocialId, usuarioId) {
    const sql = getDb();
    const filas = await sql`
      DELETE FROM personal_management.perfil_social
      WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
      RETURNING red_social_id
    `;
    return filas.length > 0;
  }
}

module.exports = new PerfilSocialRepository();
