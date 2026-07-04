/**
 * Setup script for vendor invoices table
 */

require('dotenv').config();
const pool = require('./src/config/db');
const fs = require('fs');
const path = require('path');

async function setupVendorInvoicesTable() {
    const client = await pool.connect();

    try {
        console.log('🔧 Setting up vendor_invoices table...\n');

        // Read and execute schema
        const schemaPath = path.join(__dirname, 'database', 'vendor_invoices_schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        await client.query(schema);

        console.log('✅ vendor_invoices table created successfully!');
        console.log('✅ Indexes created');
        console.log('✅ Triggers created\n');

        // Create upload directory
        const uploadDir = path.join(__dirname, 'uploads', 'vendor-invoices');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
            console.log('✅ Upload directory created:', uploadDir, '\n');
        }

        console.log('🎉 Setup complete!\n');

    } catch (error) {
        console.error('❌ Setup failed:', error);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

setupVendorInvoicesTable();
