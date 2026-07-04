/**
 * Setup script for Invoice Matching Module
 * Creates necessary tables and test user
 */

require('dotenv').config(); // Load environment variables

const pool = require('./src/config/db');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

async function setupInvoiceMatching() {
    const client = await pool.connect();

    try {
        console.log('🚀 Starting Invoice Matching Setup...\n');

        // Step 1: Check if users table exists and has data
        console.log('📋 Step 1: Checking users table...');
        const usersCheck = await client.query(`
            SELECT COUNT(*) as count FROM users WHERE id = 1
        `);

        if (parseInt(usersCheck.rows[0].count) === 0) {
            console.log('⚠️  User ID 1 does not exist. Creating test user...');

            // Check if tenant exists
            const tenantCheck = await client.query(`
                SELECT COUNT(*) as count FROM tenants WHERE id = 1
            `);

            if (parseInt(tenantCheck.rows[0].count) === 0) {
                console.log('   Creating test tenant...');
                await client.query(`
                    INSERT INTO tenants (id, name, email, created_at)
                    VALUES (1, 'Test Organization', 'admin@test.com', NOW())
                    ON CONFLICT (id) DO NOTHING
                `);
                console.log('   ✅ Test tenant created');
            }

            // Create test user
            const hashedPassword = await bcrypt.hash('password123', 10);
            await client.query(`
                INSERT INTO users (id, tenant_id, name, email, password, role, created_at)
                VALUES (1, 1, 'Test Admin', 'admin@test.com', $1, 'procurement_officer', NOW())
                ON CONFLICT (id) DO NOTHING
            `, [hashedPassword]);
            console.log('   ✅ Test user created (email: admin@test.com, password: password123)');
        } else {
            console.log('   ✅ User ID 1 already exists');
        }

        // Step 2: Check if invoice tables exist
        console.log('\n📋 Step 2: Checking invoice tables...');
        const tableCheck = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('invoices', 'invoice_comparisons', 'invoice_audit_logs', 'invoice_notifications')
        `);

        const existingTables = tableCheck.rows.map(r => r.table_name);
        console.log(`   Found tables: ${existingTables.join(', ') || 'none'}`);

        if (existingTables.length < 4) {
            console.log('   ⚠️  Some tables missing. Creating from schema...');

            // Read and execute schema
            const schemaPath = path.join(__dirname, 'database', 'invoice_comparison_schema.sql');
            const schema = fs.readFileSync(schemaPath, 'utf8');

            // Execute schema (split by semicolon and execute each statement)
            const statements = schema.split(';').filter(s => s.trim().length > 0);

            for (const statement of statements) {
                try {
                    await client.query(statement);
                } catch (err) {
                    // Ignore errors for already existing objects
                    if (!err.message.includes('already exists')) {
                        console.log(`   ⚠️  Warning: ${err.message}`);
                    }
                }
            }

            console.log('   ✅ Database schema created');
        } else {
            console.log('   ✅ All required tables exist');
        }

        // Step 3: Verify setup
        console.log('\n📋 Step 3: Verifying setup...');
        const verification = await client.query(`
            SELECT 
                (SELECT COUNT(*) FROM users WHERE id = 1) as user_exists,
                (SELECT COUNT(*) FROM tenants WHERE id = 1) as tenant_exists,
                (SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'invoices') as invoices_table,
                (SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'invoice_comparisons') as comparisons_table
        `);

        const v = verification.rows[0];
        console.log(`   User ID 1: ${v.user_exists > 0 ? '✅' : '❌'}`);
        console.log(`   Tenant ID 1: ${v.tenant_exists > 0 ? '✅' : '❌'}`);
        console.log(`   Invoices table: ${v.invoices_table > 0 ? '✅' : '❌'}`);
        console.log(`   Comparisons table: ${v.comparisons_table > 0 ? '✅' : '❌'}`);

        console.log('\n✅ Invoice Matching Setup Complete!\n');
        console.log('🔑 Test Credentials:');
        console.log('   Email: admin@test.com');
        console.log('   Password: password123');
        console.log('\n📝 You can now test the invoice matching module!\n');

    } catch (error) {
        console.error('❌ Setup failed:', error);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

// Run setup
setupInvoiceMatching()
    .then(() => process.exit(0))
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
