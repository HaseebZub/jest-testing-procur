-- ========================================
-- ProcureSense AI Database Setup Script
-- ========================================
-- This script creates all necessary tables and sample data
-- for the multi-tenant procurement system

-- Run this script using:
-- node src/config/setup.js
-- OR manually run this SQL in your PostgreSQL database

-- ========================================
-- DROP EXISTING TABLES (if needed)
-- ========================================
-- Uncomment below if you want to reset database
-- DROP TABLE IF EXISTS rfq_vendors CASCADE;
-- DROP TABLE IF EXISTS bids CASCADE;
-- DROP TABLE IF EXISTS rfqs CASCADE;
-- DROP TABLE IF EXISTS vendors CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;
-- DROP TABLE IF EXISTS tenants CASCADE;

-- ========================================
-- CREATE TABLES
-- ========================================

-- Tenants Table (Organizations)
CREATE TABLE IF NOT EXISTS tenants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users Table (All roles: admin, procurement_officer, vendor)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'procurement_officer', 'vendor')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, email)
);

-- Vendors Table (Supplier Information)
CREATE TABLE IF NOT EXISTS vendors (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    company_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    address TEXT,
    tax_id VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    performance_score DECIMAL(3, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, email)
);

-- RFQs Table (Request for Quotations)
CREATE TABLE IF NOT EXISTS rfqs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    issue_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP NOT NULL,
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'closed', 'awarded', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bids Table
CREATE TABLE IF NOT EXISTS bids (
    id SERIAL PRIMARY KEY,
    rfq_id INTEGER NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
    vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL,
    delivery_time INTEGER NOT NULL,
    comments TEXT,
    status VARCHAR(50) DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'accepted', 'rejected')),
    score DECIMAL(5, 4),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(rfq_id, vendor_id)
);

-- RFQ-Vendors Junction Table (for invited vendors)
CREATE TABLE IF NOT EXISTS rfq_vendors (
    id SERIAL PRIMARY KEY,
    rfq_id INTEGER NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
    vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    invited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(rfq_id, vendor_id)
);

-- Contracts Table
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

-- ========================================
-- INSERT SAMPLE DATA
-- ========================================

-- Sample Tenants (Organizations)
-- INSERT INTO tenants (name, email) VALUES
-- ('Tech Solutions Inc', 'contact@techsolutions.com'),
-- ('Global Enterprises', 'info@globalent.com'),
-- -- ('Smart Corp', 'hello@smartcorp.com'),
-- ON CONFLICT (email) DO NOTHING;

-- Sample Users for Tenant 1 (Tech Solutions Inc)
-- Password for all users: password123
-- Hashed using bcrypt: $2a$10$XQq8YZk3YBvfZQVZJXJXxe7aYqHZP8KZXvZQ8KZXvZQ8KZXvZQ8KZ
-- You'll need to run the backend to properly hash passwords

-- Note: Run these through the /api/auth/register endpoint instead
-- Or use bcryptjs to hash passwords properly

-- For demonstration, here's the structure:
-- INSERT INTO users (tenant_id, name, email, password, role) VALUES
-- (1, 'Admin User', 'admin@techsolutions.com', '<hashed_password>', 'admin'),
-- (1, 'John Doe', 'john@techsolutions.com', '<hashed_password>', 'procurement_officer'),
-- (1, 'Jane Vendor', 'jane@vendor.com', '<hashed_password>', 'vendor');

-- ========================================
-- VERIFICATION QUERIES
-- ========================================

-- Check all tables
SELECT 'Tenants' as table_name, COUNT(*) as count FROM tenants
UNION ALL
SELECT 'Users', COUNT(*) FROM users
UNION ALL
SELECT 'Vendors', COUNT(*) FROM vendors
UNION ALL
SELECT 'RFQs', COUNT(*) FROM rfqs
UNION ALL
SELECT 'Bids', COUNT(*) FROM bids
UNION ALL
SELECT 'Contracts', COUNT(*) FROM contracts;

-- ========================================
-- USEFUL QUERIES FOR TESTING
-- ========================================

-- Get all tenants
-- SELECT * FROM tenants;

-- Get all users with their tenant info
-- SELECT u.*, t.name as tenant_name 
-- FROM users u 
-- JOIN tenants t ON u.tenant_id = t.id;

-- Get all RFQs with creator info
-- SELECT r.*, u.name as created_by_name 
-- FROM rfqs r 
-- JOIN users u ON r.created_by = u.id;

-- Get all bids with vendor and RFQ info
-- SELECT b.*, v.company_name, r.title as rfq_title 
-- FROM bids b 
-- JOIN vendors v ON b.vendor_id = v.id 
-- JOIN rfqs r ON b.rfq_id = r.id;

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_vendors_tenant_id ON vendors(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rfqs_tenant_id ON rfqs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rfqs_status ON rfqs(status);
CREATE INDEX IF NOT EXISTS idx_bids_rfq_id ON bids(rfq_id);
CREATE INDEX IF NOT EXISTS idx_bids_vendor_id ON bids(vendor_id);
CREATE INDEX IF NOT EXISTS idx_contracts_tenant_id ON contracts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_contracts_vendor_id ON contracts(vendor_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
CREATE INDEX IF NOT EXISTS idx_contracts_approval_status ON contracts(approval_status);

COMMIT;
