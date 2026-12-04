const { getDb } = require('../config/db');
const Telefono = require('../models/Telefono');

class TelefonoRepository {
  async listarTodos() {
    const sql = getDb();
    const filas = await sql`
      SELECT t.id, t.numero, t.tipo, t.activo, t.usuario_id
      FROM personal_management.telefono t
      INNER JOIN personal_management.usuario u ON u.id = t.usuario_id
      WHERE u.estado = 1
      ORDER BY t.id ASC
    `;
    return filas.map((f) => Telefono.fromRow(f));
  }

  async listarPorUsuario(usuarioId) {
    const sql = getDb();
    const filas = await sql`
      SELECT id, numero, tipo, activo, usuario_id
      FROM personal_management.telefono
      WHERE usuario_id = ${usuarioId}
      ORDER BY id ASC
    `;
    return filas.map((f) => Telefono.fromRow(f));
  }

  async buscarPorId(id) {
    const sql = getDb();
    const [fila] = await sql`
      SELECT t.id, t.numero, t.tipo, t.activo, t.usuario_id
      FROM personal_management.telefono t
      INNER JOIN personal_management.usuario u ON u.id = t.usuario_id
      WHERE t.id = ${id} AND u.estado = 1
      LIMIT 1
    `;
    return Telefono.fromRow(fila);
  }

  async crear({ numero, tipo, activo, usuarioId }) {
    const sql = getDb();
    const [fila] = await sql`
      INSERT INTO personal_management.telefono (numero, tipo, activo, usuario_id)
      VALUES (${numero}, ${tipo}, ${activo}, ${usuarioId})
      RETURNING id, numero, tipo, activo, usuario_id
    `;
    return Telefono.fromRow(fila);
  }

  async actualizar(id, { numero, tipo, activo, usuarioId }) {
    const sql = getDb();
    const [fila] = await sql`
      UPDATE personal_management.telefono
      SET numero = ${numero},
          tipo = ${tipo},
          activo = ${activo},
          usuario_id = ${usuarioId}
      WHERE id = ${id}
      RETURNING id, numero, tipo, activo, usuario_id
    `;
    return Telefono.fromRow(fila);
  }

  async eliminar(id) {
    const sql = getDb();
    const filas = await sql`
      DELETE FROM personal_management.telefono
      WHERE id = ${id}
      RETURNING id
    `;
    return filas.length > 0;
  }
}

module.exports = new TelefonoRepository();
