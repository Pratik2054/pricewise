const { Pool } = require('pg');

const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } }
    : {
        host:     process.env.DB_HOST     || 'localhost',
        port:     parseInt(process.env.DB_PORT) || 5432,
        user:     process.env.DB_USER     || 'compareuser',
        password: process.env.DB_PASSWORD || 'comparepass',
        database: process.env.DB_NAME     || 'compareprices',
      }
);

async function testConnection() {
  const client = await pool.connect();
  console.log('PostgreSQL connected successfully');
  client.release();
}

module.exports = { pool, testConnection };
