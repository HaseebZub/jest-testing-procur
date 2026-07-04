require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'procure_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'meebisql'
});

async function createTenant() {
    try {
        console.log('Creating tenant...');
        
        // Create a default tenant with the actual columns
        const result = await pool.query(
            `INSERT INTO tenants (id, name, email, created_at) 
             VALUES ($1, $2, $3, NOW()) 
             ON CONFLICT (id) DO NOTHING
             RETURNING *`,
            [121, 'Default Organization', 'admin@defaultorg.com']
        );

        if (result.rows.length > 0) {
            console.log('✅ Tenant created successfully:');
            console.log(result.rows[0]);
        } else {
            console.log('ℹ️  Tenant with ID 121 already exists');
            const existing = await pool.query('SELECT * FROM tenants WHERE id = $1', [121]);
            console.log(existing.rows[0]);
        }

        await pool.end();
        process.exit(0);
    } catch (err) {
        console.error('❌ Error creating tenant:', err.message);
        await pool.end();
        process.exit(1);
    }
}

createTenant();
