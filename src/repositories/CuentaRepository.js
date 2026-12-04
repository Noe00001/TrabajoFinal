const { getDb } = require('../config/db');
const Cuenta = require('../models/Cuenta');

/**
 * Patron Repository: concentra todas las consultas SQL parametrizadas
 * sobre el esquema authentication.cuenta e identidades asociadas.
 */
class CuentaRepository {
  async buscarPorCorreo(correo) {
    const sql = getDb();
    const [fila] = await sql`
      SELECT id, correo, nombre, password_hash, verificada, creada_en
      FROM authentication.cuenta
      WHERE correo = ${correo}
      LIMIT 1
    `;
    return Cuenta.fromRow(fila);
  }

  async buscarPorId(id) {
    const sql = getDb();
    const [fila] = await sql`
      SELECT id, correo, nombre, password_hash, verificada, creada_en
      FROM authentication.cuenta
      WHERE id = ${id}
      LIMIT 1
    `;
    return Cuenta.fromRow(fila);
  }

  async crearConPassword({ correo, nombre, passwordHash }) {
    const sql = getDb();
    const [fila] = await sql`
      INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
      VALUES (${correo}, ${nombre}, ${passwordHash}, FALSE)
      RETURNING id, correo, nombre, password_hash, verificada, creada_en
    `;
    return Cuenta.fromRow(fila);
  }
}

module.exports = new CuentaRepository();
