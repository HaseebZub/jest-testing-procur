// Test PostgreSQL Database Connection
require('dotenv').config();
const pool = require('./src/config/db');

async function testConnection() {
    console.log('🔍 Testing PostgreSQL Connection...\n');
    console.log('Configuration:');
    console.log('  Database:', process.env.DB_NAME);
    console.log('  User:', process.env.DB_USER);
    console.log('  Host:', process.env.DB_HOST);
    console.log('  Port:', process.env.DB_PORT || 5432);
    console.log('\n-----------------------------------\n');

    try {
        // Test connection
        const result = await pool.query('SELECT NOW() as current_time, version() as postgres_version');
        
        console.log('✅ DATABASE CONNECTION SUCCESSFUL!\n');
        console.log('Current Time:', result.rows[0].current_time);
        console.log('PostgreSQL Version:', result.rows[0].postgres_version);
        console.log('\n-----------------------------------\n');

        // Check if tables exist
        const tablesResult = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name
        `);

        if (tablesResult.rows.length > 0) {
            console.log('📊 Existing Tables:');
            tablesResult.rows.forEach(row => {
                console.log('  -', row.table_name);
            });
        } else {
            console.log('⚠️  No tables found. Run "npm run init" to create tables.');
        }

        console.log('\n-----------------------------------');
        console.log('✅ All checks passed! Database is ready.\n');
        process.exit(0);

    } catch (error) {
        console.error('❌ DATABASE CONNECTION FAILED!\n');
        console.error('Error:', error.message);
        console.error('\n-----------------------------------');
        console.error('🔧 Troubleshooting:\n');

        if (error.message.includes('password authentication failed')) {
            console.error('  ❌ Wrong password in .env file');
            console.error('  Fix: Update DB_PASS in .env with correct PostgreSQL password\n');
        } else if (error.message.includes('database') && error.message.includes('does not exist')) {
            console.error('  ❌ Database "procure_db" does not exist');
            console.error('  Fix: Create database in pgAdmin or run:');
            console.error('       psql -U postgres -c "CREATE DATABASE procure_db;"\n');
        } else if (error.message.includes('ECONNREFUSED')) {
            console.error('  ❌ PostgreSQL server is not running');
            console.error('  Fix: Start PostgreSQL service from Services (Windows)\n');
        } else if (error.message.includes('role') && error.message.includes('does not exist')) {
            console.error('  ❌ PostgreSQL user does not exist');
            console.error('  Fix: Check DB_USER in .env file\n');
        } else {
            console.error('  Check your .env file settings\n');
        }

        process.exit(1);
    }
}

testConnection();
