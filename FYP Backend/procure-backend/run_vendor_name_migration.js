const pool = require('./src/config/db');
const fs = require('fs');
const path = require('path');

async function runMigration() {
    const client = await pool.connect();
    
    try {
        console.log('🔄 Running migration: adding vendor_name column to contracts...\n');
        
        // Read migration file
        const migrationPath = path.join(__dirname, 'migrations', '002_add_vendor_name_to_contracts.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');
        
        // Split by semicolon and execute each statement
        const statements = sql.split(';').filter(s => s.trim());
        
        for (const statement of statements) {
            if (statement.trim()) {
                await client.query(statement);
                console.log('✅ Executed:', statement.substring(0, 50) + '...');
            }
        }
        
        console.log('\n✅ Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    } finally {
        client.release();
    }
}

runMigration();
