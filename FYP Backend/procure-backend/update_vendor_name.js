const pool = require('./src/config/db');

async function updateVendorName() {
    try {
        // Update user ID 3 name to a company name
        const result = await pool.query(
            "UPDATE users SET name = 'Tech Supplies Inc.' WHERE id = 3 RETURNING *"
        );
        console.log('✅ Updated Vendor Name:', result.rows[0]);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

updateVendorName();
