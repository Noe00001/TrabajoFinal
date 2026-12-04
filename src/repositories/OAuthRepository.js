const { getDb } = require('../config/db');
const Cuenta = require('../models/Cuenta');

/**
 * Patron Repository: gestiona en PostgreSQL los estados CSRF (oauth_state),
 * los codigos de un solo uso (oauth_codigo) y la vinculacion de identidades OAuth.
 */
class OAuthRepository {
  async guardarState({ state, proveedor, expiraEn }) {
    const sql = getDb();
    await sql`
      INSERT INTO authentication.oauth_state (state, proveedor, expira_en, usado)
      VALUES (${state}, ${proveedor}, ${expiraEn}, FALSE)
    `;
  }

  async consumirState({ state, proveedor }) {
    const sql = getDb();
    const [fila] = await sql`
      UPDATE authentication.oauth_state
      SET usado = TRUE
      WHERE state = ${state}
        AND proveedor = ${proveedor}
        AND usado = FALSE
        AND expira_en > NOW()
      RETURNING state, proveedor
    `;
    return Boolean(fila);
  }

  async resolverCuentaOAuth({ proveedor, proveedorId, correo, nombre }) {
    const sql = getDb();

    return sql.begin(async (tx) => {
      // 1. Si ya existe la identidad (proveedor + proveedor_id), retornar su cuenta
      const [identidadExistente] = await tx`
        SELECT c.id, c.correo, c.nombre, c.password_hash, c.verificada, c.creada_en
        FROM authentication.identidad_proveedor ip
        INNER JOIN authentication.cuenta c ON c.id = ip.cuenta_id
        WHERE ip.proveedor = ${proveedor} AND ip.proveedor_id = ${proveedorId}
        LIMIT 1
      `;

      if (identidadExistente) {
        if (!identidadExistente.verificada) {
          const [actualizada] = await tx`
            UPDATE authentication.cuenta
            SET verificada = TRUE
            WHERE id = ${identidadExistente.id}
            RETURNING id, correo, nombre, password_hash, verificada, creada_en
          `;
          return Cuenta.fromRow(actualizada);
        }
        return Cuenta.fromRow(identidadExistente);
      }

      // 2. Si no existe la identidad pero si una cuenta con ese correo, vincularla
      const [cuentaPorCorreo] = await tx`
        SELECT id, correo, nombre, password_hash, verificada, creada_en
        FROM authentication.cuenta
        WHERE correo = ${correo}
        LIMIT 1
      `;

      if (cuentaPorCorreo) {
        let filaCuenta = cuentaPorCorreo;

        // Si no estaba verificada, se anula su password_hash para evitar apropiacion indebida
        // y se marca como verificada ya que el proveedor OAuth confirmo el correo.
        if (!cuentaPorCorreo.verificada) {
          const [actualizada] = await tx`
            UPDATE authentication.cuenta
            SET password_hash = NULL,
                verificada = TRUE
            WHERE id = ${cuentaPorCorreo.id}
            RETURNING id, correo, nombre, password_hash, verificada, creada_en
          `;
          await tx`
            UPDATE authentication.verificacion_correo
            SET usado = TRUE
            WHERE cuenta_id = ${cuentaPorCorreo.id} AND usado = FALSE
          `;
          filaCuenta = actualizada;
        }

        await tx`
          INSERT INTO authentication.identidad_proveedor (cuenta_id, proveedor, proveedor_id)
          VALUES (${cuentaPorCorreo.id}, ${proveedor}, ${proveedorId})
          ON CONFLICT (proveedor, proveedor_id) DO NOTHING
        `;

        return Cuenta.fromRow(filaCuenta);
      }

      // 3. Crear cuenta nueva verificada (sin password) y vincular identidad
      const [nuevaCuenta] = await tx`
        INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
        VALUES (${correo}, ${nombre}, NULL, TRUE)
        RETURNING id, correo, nombre, password_hash, verificada, creada_en
      `;

      await tx`
        INSERT INTO authentication.identidad_proveedor (cuenta_id, proveedor, proveedor_id)
        VALUES (${nuevaCuenta.id}, ${proveedor}, ${proveedorId})
      `;

      return Cuenta.fromRow(nuevaCuenta);
    });
  }

  async guardarCodigoCanje({ codigoHash, cuentaId, expiraEn }) {
    const sql = getDb();
    await sql`
      INSERT INTO authentication.oauth_codigo (codigo_hash, cuenta_id, expira_en, usado)
      VALUES (${codigoHash}, ${cuentaId}, ${expiraEn}, FALSE)
    `;
  }

  async consumirCodigoCanje(codigoHash) {
    const sql = getDb();
    const [fila] = await sql`
      UPDATE authentication.oauth_codigo
      SET usado = TRUE
      WHERE codigo_hash = ${codigoHash}
        AND usado = FALSE
        AND expira_en > NOW()
      RETURNING cuenta_id
    `;
    return fila ? Number(fila.cuenta_id) : null;
  }
}

module.exports = new OAuthRepository();
