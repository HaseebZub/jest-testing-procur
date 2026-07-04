const pool = require('./src/config/db');

async function moveUserToTenant1() {
    try {
        // Move user to tenant 1
        const updateResult = await pool.query(
            'UPDATE users SET tenant_id = 1 WHERE email = $1 RETURNING *',
            ['ahsan12@gmail.com']
        );

        if (updateResult.rowCount > 0) {
            console.log('✅ User moved to tenant 1 successfully!');
            console.log('📋 User details:', updateResult.rows[0]);
            
            // Also update vendor entry if exists
            const vendorUpdate = await pool.query(
                'UPDATE vendors SET tenant_id = 1 WHERE email = $1',
                ['ahsan12@gmail.com']
            );
            
            if (vendorUpdate.rowCount > 0) {
                console.log('✅ Vendor profile also updated to tenant 1');
            }
        } else {
            console.log('❌ User not found with email: ahsan12@gmail.com');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

moveUserToTenant1();
