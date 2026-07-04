require('dotenv').config();
const pool = require('./src/config/db');

pool.query(`
    SELECT table_name, column_name 
    FROM information_schema.columns 
    WHERE table_name IN ('vendors','rfqs') 
    AND column_name IN ('category','department')
`).then(r => {
    if (r.rows.length === 2) {
        console.log('✅ Migration OK — both columns exist:');
        r.rows.forEach(row => console.log(`   ${row.table_name}.${row.column_name}`));
    } else {
        console.log('❌ Missing columns:', r.rows);
    }
    process.exit(0);
}).catch(e => {
    console.error('Error:', e.message);
    process.exit(1);
});
