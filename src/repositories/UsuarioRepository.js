const { getDb } = require('../config/db');
const Usuario = require('../models/Usuario');

/**
 * Patron Repository: aisla todas las consultas SQL parametrizadas
 * sobre personal_management.usuario.
 */
class UsuarioRepository {
  async listarActivos() {
    const sql = getDb();
    const filas = await sql`
      SELECT id, nombre, apellido, fecha_nacimiento, ciudad, estado
      FROM personal_management.usuario
      WHERE estado = 1
      ORDER BY id ASC
    `;
    return filas.map((f) => Usuario.fromRow(f));
  }

  async buscarActivoPorId(id) {
    const sql = getDb();
    const [fila] = await sql`
      SELECT id, nombre, apellido, fecha_nacimiento, ciudad, estado
      FROM personal_management.usuario
      WHERE id = ${id} AND estado = 1
      LIMIT 1
    `;
    return Usuario.fromRow(fila);
  }

  async crear({ nombre, apellido, fechaNacimiento, ciudad }) {
    const sql = getDb();
    const [fila] = await sql`
      INSERT INTO personal_management.usuario (nombre, apellido, fecha_nacimiento, ciudad, estado)
      VALUES (${nombre}, ${apellido}, ${fechaNacimiento}, ${ciudad}, 1)
      RETURNING id, nombre, apellido, fecha_nacimiento, ciudad, estado
    `;
    return Usuario.fromRow(fila);
  }

  async actualizar(id, { nombre, apellido, fechaNacimiento, ciudad }) {
    const sql = getDb();
    const [fila] = await sql`
      UPDATE personal_management.usuario
      SET nombre = ${nombre},
          apellido = ${apellido},
          fecha_nacimiento = ${fechaNacimiento},
          ciudad = ${ciudad}
      WHERE id = ${id} AND estado = 1
      RETURNING id, nombre, apellido, fecha_nacimiento, ciudad, estado
    `;
    return Usuario.fromRow(fila);
  }

  async borradoLogico(id) {
    const sql = getDb();
    const filas = await sql`
      UPDATE personal_management.usuario
      SET estado = 0
      WHERE id = ${id} AND estado = 1
      RETURNING id
    `;
    return filas.length > 0;
  }
}

module.exports = new UsuarioRepository();
