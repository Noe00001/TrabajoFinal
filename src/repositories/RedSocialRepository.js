const { getDb } = require('../config/db');
const RedSocial = require('../models/RedSocial');

class RedSocialRepository {
  async listarTodas() {
    const sql = getDb();
    const filas = await sql`
      SELECT id, nombre
      FROM personal_management.red_social
      ORDER BY id ASC
    `;
    return filas.map((f) => RedSocial.fromRow(f));
  }

  async buscarPorId(id) {
    const sql = getDb();
    const [fila] = await sql`
      SELECT id, nombre
      FROM personal_management.red_social
      WHERE id = ${id}
      LIMIT 1
    `;
    return RedSocial.fromRow(fila);
  }

  async crear({ nombre }) {
    const sql = getDb();
    const [fila] = await sql`
      INSERT INTO personal_management.red_social (nombre)
      VALUES (${nombre})
      RETURNING id, nombre
    `;
    return RedSocial.fromRow(fila);
  }

  async actualizar(id, { nombre }) {
    const sql = getDb();
    const [fila] = await sql`
      UPDATE personal_management.red_social
      SET nombre = ${nombre}
      WHERE id = ${id}
      RETURNING id, nombre
    `;
    return RedSocial.fromRow(fila);
  }

  async eliminar(id) {
    const sql = getDb();
    try {
      const filas = await sql`
        DELETE FROM personal_management.red_social
        WHERE id = ${id}
        RETURNING id
      `;
      return filas.length > 0;
    } catch (err) {
      if (err && err.code === '23503') {
        err.contexto = 'borrado';
      }
      throw err;
    }
  }
}

module.exports = new RedSocialRepository();
