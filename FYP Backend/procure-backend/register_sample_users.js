// ========================================
// Sample User Registration Script
// ========================================
// This script registers sample users through the API
// Run: node register_sample_users.js

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./src/config/db');

const API_URL = 'http://localhost:5000/api';

const sampleUsers = [
    {
        tenantId: 1,
        name: 'Admin User',
        email: 'admin@techsolutions.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        tenantId: 1,
        name: 'John Procurement',
        email: 'john@techsolutions.com',
        password: 'john123',
        role: 'procurement_officer'
    },
    {
        tenantId: 1,
        name: 'Jane Vendor',
        email: 'jane@vendor.com',
        password: 'vendor123',
        role: 'vendor'
    },
    {
        tenantId: 2,
        name: 'Global Admin',
        email: 'admin@globalent.com',
        password: 'global123',
        role: 'admin'
    },
    {
        tenantId: 2,
        name: 'Mike Officer',
        email: 'mike@globalent.com',
        password: 'mike123',
        role: 'procurement_officer'
    }
];

async function registerUsers() {
    console.log('🚀 Starting user registration...\n');

    for (const user of sampleUsers) {
        try {
            // Check if user already exists
            const existingUser = await pool.query(
                'SELECT * FROM users WHERE tenant_id = $1 AND email = $2',
                [user.tenantId, user.email]
            );

            if (existingUser.rows.length > 0) {
                console.log(`⏭️  User ${user.email} already exists, skipping...`);
                continue;
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(user.password, 10);

            // Insert user directly into database
            const result = await pool.query(
                'INSERT INTO users (tenant_id, name, email, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
                [user.tenantId, user.name, user.email, hashedPassword, user.role]
            );

            console.log(`✅ Registered: ${result.rows[0].email} (${result.rows[0].role})`);
            console.log(`   Password: ${user.password}`);
            console.log(`   Tenant ID: ${user.tenantId}\n`);

        } catch (error) {
            console.error(`❌ Failed to register ${user.email}:`, error.message);
        }
    }

    console.log('✨ User registration completed!\n');
    console.log('📋 Summary:');
    console.log('   Tenant 1 (Tech Solutions):');
    console.log('   - admin@techsolutions.com / admin123 (Admin)');
    console.log('   - john@techsolutions.com / john123 (Procurement Officer)');
    console.log('   - jane@vendor.com / vendor123 (Vendor)\n');
    console.log('   Tenant 2 (Global Enterprises):');
    console.log('   - admin@globalent.com / global123 (Admin)');
    console.log('   - mike@globalent.com / mike123 (Procurement Officer)\n');

    process.exit(0);
}

// Run the script
registerUsers().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
