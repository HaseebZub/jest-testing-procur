const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

let pool;

const backendPkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'FYP Backend', 'procure-backend', 'package.json')));
const usesPg = (backendPkg.dependencies && backendPkg.dependencies.pg) || (backendPkg.dependencies && backendPkg.dependencies['pg']);

module.exports = {
  connect: async () => {
    if (pool) return pool;
    const envPath = path.join(process.cwd(), '.env.test');
    if (fs.existsSync(envPath)) require('dotenv').config({ path: envPath });
    pool = new Pool({
      user: process.env.DB_USER || process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'procure_db_test',
      password: process.env.DB_PASS || process.env.DB_PASSWORD || '',
      port: Number(process.env.DB_PORT) || 5432,
    });
    // simple test
    await pool.query('SELECT 1');
    return pool;
  },
  disconnect: async () => {
    if (!pool) return;
    await pool.end();
    pool = null;
  },
  runMigrations: async () => {
    if (!pool) await module.exports.connect();
    // Minimal migrations to ensure tables exist for tests
    const sql = `
    CREATE TABLE IF NOT EXISTS tenants (id SERIAL PRIMARY KEY, name TEXT, email TEXT);
    CREATE TABLE IF NOT EXISTS roles (id SERIAL PRIMARY KEY, name TEXT UNIQUE);
    CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name TEXT, email TEXT UNIQUE, password TEXT, role_id INTEGER REFERENCES roles(id), tenant_id INTEGER REFERENCES tenants(id));
    CREATE TABLE IF NOT EXISTS vendors (id SERIAL PRIMARY KEY, name TEXT, tenant_id INTEGER REFERENCES tenants(id));
    CREATE TABLE IF NOT EXISTS rfqs (id SERIAL PRIMARY KEY, title TEXT, due_date TIMESTAMP, tenant_id INTEGER REFERENCES tenants(id));
    CREATE TABLE IF NOT EXISTS bids (id SERIAL PRIMARY KEY, rfq_id INTEGER REFERENCES rfqs(id), user_id INTEGER REFERENCES users(id), status TEXT, amount NUMERIC, created_at TIMESTAMP DEFAULT NOW());
    CREATE TABLE IF NOT EXISTS contracts (id SERIAL PRIMARY KEY, title TEXT, status TEXT, tenant_id INTEGER REFERENCES tenants(id));
    CREATE TABLE IF NOT EXISTS notifications (id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id), message TEXT);
    CREATE TABLE IF NOT EXISTS invoice_comparisons (id SERIAL PRIMARY KEY, status TEXT, created_by INTEGER REFERENCES users(id));
    `;
    await pool.query(sql);
  },
  query: async (text, params) => {
    if (!pool) await module.exports.connect();
    return pool.query(text, params);
  }
};
