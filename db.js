// db.js
// PostgreSQL connection pool for Supabase (IPv4 Session Pooler)
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn(
    'Warning: DATABASE_URL is not set. Set it in your environment variables before running queries.'
  );
}

const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Log unexpected pool errors instead of crashing the Node.js process
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

/**
 * Helper to run parameterized SQL queries with basic error logging
 * @param {string} text - SQL query string
 * @param {Array} params - Query parameters
 */
async function query(text, params) {
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }

  try {
    return await pool.query(text, params);
  } catch (err) {
    console.error('Database query error:', err.message);
    throw err;
  }
}

module.exports = {
  query,
  pool,
};