// db.js — Place this file in your project root or a /db folder
const sql = require('mssql');
require('dotenv').config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,       // e.g. 'localhost' or '.\SQLEXPRESS'
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT) || 1433,
  options: {
    encrypt: false,                     // Set true if using Azure SQL
    trustServerCertificate: true,       // Required for local/self-signed certs
    enableArithAbort: true,
  },
};

// Create a single reusable connection pool
let pool;

async function getPool() {
  if (!pool) {
    pool = await sql.connect(config);
    console.log('Connected to SQL Server successfully');
  }
  return pool;
}

// Helper: run a parameterized query
// Usage: query('SELECT * FROM users WHERE id = @id', { id: 5 })
async function query(queryString, params = {}) {
  const pool = await getPool();
  const request = pool.request();

  // Bind named parameters
  for (const [key, value] of Object.entries(params)) {
    request.input(key, value);
  }

  const result = await request.query(queryString);
  return result;
}

module.exports = { query, sql };