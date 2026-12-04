const postgres = require('postgres');
const env = require('./env');
const AppError = require('../utils/AppError');

/**
 * Patron Singleton: garantiza una unica instancia del pool de conexiones
 * hacia PostgreSQL (Supabase) en el microservicio de gestion de personal.
 */
class DatabaseConnection {
  static #instancia = null;
  #sql = null;

  constructor() {
    if (DatabaseConnection.#instancia) {
      return DatabaseConnection.#instancia;
    }

    if (!env.DB_HOST || !env.DB_USER || !env.DB_PASSWORD) {
      throw new AppError(500, 'Configuración de base de datos incompleta en el servidor');
    }

    this.#sql = postgres({
      host: env.DB_HOST,
      port: Number(env.DB_PORT),
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
      ssl: 'require',
      max: 5,
      idle_timeout: 20,
      connect_timeout: 30,
      prepare: false
    });

    DatabaseConnection.#instancia = this;
  }

  static getInstance() {
    if (!DatabaseConnection.#instancia) {
      DatabaseConnection.#instancia = new DatabaseConnection();
    }
    return DatabaseConnection.#instancia;
  }

  get client() {
    return this.#sql;
  }

  async verificarConexion() {
    const [fila] = await this.#sql`SELECT 1 AS ok`;
    return fila && fila.ok === 1;
  }
}

function getDb() {
  return DatabaseConnection.getInstance().client;
}

module.exports = { DatabaseConnection, getDb };
