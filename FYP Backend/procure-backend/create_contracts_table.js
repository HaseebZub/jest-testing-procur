const pool = require('./src/config/db');

const createContractsTable = async () => {
    try {
        console.log('Creating contracts table...');
        
        const query = `
            CREATE TABLE IF NOT EXISTS contracts (
                id SERIAL PRIMARY KEY,
                tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
                vendor_id INTEGER REFERENCES vendors(id) ON DELETE SET NULL,
                vendor_name VARCHAR(255),
                created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                start_date DATE NOT NULL,
                end_date DATE NOT NULL,
                value DECIMAL(18, 2) NOT NULL,
                currency VARCHAR(10) DEFAULT 'PKR',
                terms TEXT,
                status VARCHAR(50) DEFAULT 'pending_approval' CHECK (status IN ('pending_approval', 'active', 'expiring_soon', 'terminated')),
                approval_status VARCHAR(50) DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
                approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
                approval_date TIMESTAMP,
                termination_reason TEXT,
                terminated_date TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;
        
        await pool.query(query);
        console.log('✅ Contracts table created successfully!');
        
        // Verify table exists
        const verifyQuery = `SELECT EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'contracts');`;
        const result = await pool.query(verifyQuery);
        console.log('✅ Table exists:', result.rows[0].exists);
        
        process.exit(0);
    } catch (err) {
        console.error('❌ Error creating contracts table:', err.message);
        process.exit(1);
    }
};

createContractsTable();
