// Configuración de conexión compartida por los scripts: DATABASE_URL (nube) o DB_* (local).
require('dotenv').config({ path: require('node:path').join(__dirname, '..', '.env') });

const { env } = process;

module.exports = env.DATABASE_URL
  ? { connectionString: env.DATABASE_URL, connectionTimeoutMillis: 15000 }
  : {
      host: env.DB_HOST || 'localhost', port: Number(env.DB_PORT || 5432),
      database: env.DB_NAME || 'boka_demo', user: env.DB_USER || 'postgres',
      password: env.DB_PASSWORD || '', connectionTimeoutMillis: 5000,
    };
