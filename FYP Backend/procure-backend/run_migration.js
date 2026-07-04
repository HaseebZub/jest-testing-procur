const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'procure_db',
    password: process.env.DB_PASS || 'postgres',
    port: process.env.DB_PORT || 5432,
});

async function runMigration() {
    const client = await pool.connect();
    
    try {
        console.log('🔄 Reading migration file...');
        const migrationPath = path.join(__dirname, 'migrations', 'update_bidding_schema.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');
        
        console.log('🚀 Executing migration...\n');
        
        await client.query(sql);
        
        console.log('✅ Migration completed successfully!\n');
        console.log('📊 Verifying changes...');
        
        // Verify priority column
        const priorityCheck = await client.query(`
            SELECT column_name, data_type, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'rfqs' AND column_name = 'priority'
        `);
        
        if (priorityCheck.rows.length > 0) {
            console.log('✓ Priority column added to rfqs table');
            console.log(`  Type: ${priorityCheck.rows[0].data_type}`);
            console.log(`  Default: ${priorityCheck.rows[0].column_default}`);
        }
        
        // Verify indexes
        const indexCheck = await client.query(`
            SELECT indexname 
            FROM pg_indexes 
            WHERE tablename = 'rfqs' AND indexname IN ('idx_rfqs_priority', 'idx_rfqs_urgent')
        `);
        
        console.log(`✓ Indexes created: ${indexCheck.rows.map(r => r.indexname).join(', ')}`);
        
        console.log('\n🎉 All changes applied successfully!');
        
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

runMigration().catch(err => {
    console.error('Error:', err);
    process.exit(1);
});
