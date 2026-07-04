require('dotenv').config();
const pool = require('./src/config/db');
const fs = require('fs');
const path = require('path');

async function runMigration() {
    const sql = fs.readFileSync(path.join(__dirname, 'migrations/add_spend_analysis_fields.sql'), 'utf8');
    
    // Split by semicolons to run each statement
    const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 5);
    
    console.log(`Running ${statements.length} migration statements...`);
    
    for (let i = 0; i < statements.length; i++) {
        try {
            await pool.query(statements[i]);
            console.log(`  ✓ Statement ${i + 1} OK`);
        } catch (err) {
            // Ignore "already exists" type errors
            if (err.message.includes('already exists') || err.message.includes('duplicate')) {
                console.log(`  ~ Statement ${i + 1} skipped (already applied)`);
            } else {
                console.error(`  ✗ Statement ${i + 1} FAILED:`, err.message);
                console.error('    SQL:', statements[i].substring(0, 100));
            }
        }
    }
    
    console.log('\nMigration complete!');
    
    // Verify columns exist
    try {
        const vendorCheck = await pool.query(`
            SELECT column_name FROM information_schema.columns
            WHERE table_name = 'vendors' AND column_name = 'category'
        `);
        const rfqCheck = await pool.query(`
            SELECT column_name FROM information_schema.columns
            WHERE table_name = 'rfqs' AND column_name = 'department'
        `);
        console.log('\nVerification:');
        console.log('  vendors.category:', vendorCheck.rows.length > 0 ? '✓ EXISTS' : '✗ MISSING');
        console.log('  rfqs.department:', rfqCheck.rows.length > 0 ? '✓ EXISTS' : '✗ MISSING');
    } catch (err) {
        console.error('Verification error:', err.message);
    }
    
    process.exit(0);
}

runMigration().catch(err => {
    console.error('Migration failed:', err.message);
    process.exit(1);
});
