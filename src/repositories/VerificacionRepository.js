const { getDb } = require('../config/db');

/**
 * Patron Repository: gestiona codigos de verificacion por correo en BD
 * (nunca en memoria ni en texto claro).
 */
class VerificacionRepository {
  async crearCodigo({ cuentaId, codigoHash, expiraEn, invalidarPrevios = true }) {
    const sql = getDb();
    return sql.begin(async (tx) => {
      if (invalidarPrevios) {
        await tx`
          UPDATE authentication.verificacion_correo
          SET usado = TRUE
          WHERE cuenta_id = ${cuentaId} AND usado = FALSE
        `;
      }

      const [fila] = await tx`
        INSERT INTO authentication.verificacion_correo (cuenta_id, codigo_hash, expira_en, usado, intentos)
        VALUES (${cuentaId}, ${codigoHash}, ${expiraEn}, FALSE, 0)
        RETURNING id, cuenta_id, expira_en, usado, intentos, creada_en
      `;
      return fila;
    });
  }

  async obtenerUltimoActivo(cuentaId) {
    const sql = getDb();
    const [fila] = await sql`
      SELECT id, cuenta_id, codigo_hash, expira_en, usado, intentos, creada_en,
             (expira_en <= NOW()) AS vencido
      FROM authentication.verificacion_correo
      WHERE cuenta_id = ${cuentaId} AND usado = FALSE
      ORDER BY creada_en DESC, id DESC
      LIMIT 1
    `;
    return fila || null;
  }

  async registrarIntentoFallido(verificacionId, maxIntentos = 5) {
    const sql = getDb();
    const [fila] = await sql`
      UPDATE authentication.verificacion_correo
      SET intentos = intentos + 1,
          usado = CASE WHEN intentos + 1 >= ${maxIntentos} THEN TRUE ELSE usado END
      WHERE id = ${verificacionId}
      RETURNING id, intentos, usado
    `;
    return fila;
  }

  async marcarUsado(verificacionId) {
    const sql = getDb();
    await sql`
      UPDATE authentication.verificacion_correo
      SET usado = TRUE
      WHERE id = ${verificacionId}
    `;
  }

  async confirmarCuentaYCodigo({ cuentaId, verificacionId }) {
    const sql = getDb();
    await sql.begin(async (tx) => {
      await tx`
        UPDATE authentication.verificacion_correo
        SET usado = TRUE
        WHERE id = ${verificacionId}
      `;
      await tx`
        UPDATE authentication.cuenta
        SET verificada = TRUE
        WHERE id = ${cuentaId}
      `;
    });
  }
}

module.exports = new VerificacionRepository();
