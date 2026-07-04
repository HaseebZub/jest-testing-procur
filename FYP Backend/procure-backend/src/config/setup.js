require('dotenv').config();
const pool = require('./db');

const createTables = async () => {
    try {
        // Create tenants table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS tenants (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Create users table
        await pool.query(`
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
        `);

        // Create vendors table
        await pool.query(`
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
        `);

        // Create rfqs table
        await pool.query(`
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
        `);

        // Create bids table
        await pool.query(`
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
        `);

        // Create rfq_vendors junction table (for invited vendors)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS rfq_vendors (
                id SERIAL PRIMARY KEY,
                rfq_id INTEGER NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
                vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
                invited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(rfq_id, vendor_id)
            );
        `);

        // ==========================================
        // INVOICE MATCHING MODULE TABLES
        // ==========================================

        // 1. Invoices Table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS invoices (
                id SERIAL PRIMARY KEY,
                tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
                invoice_number VARCHAR(50),
                vendor_name VARCHAR(255),
                customer_name VARCHAR(255),
                invoice_date DATE,
                due_date DATE,
                subtotal DECIMAL(12, 2),
                tax_amount DECIMAL(12, 2),
                total_amount DECIMAL(12, 2),
                currency VARCHAR(3) DEFAULT 'PKR',
                line_items JSONB,
                clauses JSONB,
                payment_terms VARCHAR(255),
                delivery_terms VARCHAR(255),
                warranty_terms VARCHAR(255),
                notes TEXT,
                file_path VARCHAR(255) NOT NULL,
                file_name VARCHAR(255) NOT NULL,
                file_type VARCHAR(20),
                file_size INTEGER,
                ocr_raw_text TEXT,
                ocr_extracted_data JSONB,
                ocr_confidence DECIMAL(5, 2),
                extraction_method VARCHAR(20) DEFAULT 'gemini',
                uploaded_by INTEGER NOT NULL REFERENCES users(id),
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(20) DEFAULT 'uploaded',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 2. Invoice Comparisons Table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS invoice_comparisons (
                id SERIAL PRIMARY KEY,
                tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
                invoice_a_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
                invoice_b_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
                match_score DECIMAL(5, 2) NOT NULL,
                matching_fields JSONB,
                conflicting_fields JSONB,
                missing_fields JSONB,
                line_items_comparison JSONB,
                clauses_comparison JSONB,
                comparison_status VARCHAR(30) DEFAULT 'pending',
                ai_recommendation VARCHAR(20),
                ai_confidence DECIMAL(5, 2),
                ai_reasoning TEXT,
                fraud_indicators JSONB,
                reviewed_by INTEGER REFERENCES users(id),
                reviewed_at TIMESTAMP,
                review_action VARCHAR(20),
                review_comments TEXT,
                compared_by INTEGER NOT NULL REFERENCES users(id),
                compared_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Contracts Table
        await pool.query(`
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
        `);

        // Vendor aliases table (identity mapping for merged vendor spellings)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS vendor_aliases (
                id SERIAL PRIMARY KEY,
                tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
                primary_vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
                alias_vendor_id INTEGER REFERENCES vendors(id) ON DELETE SET NULL,
                alias_name VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(tenant_id, primary_vendor_id, alias_name)
            );
        `);

        // ==========================================
        // PERFORMANCE INDEXES (Admin Vendor Master)
        // ==========================================
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_vendors_tenant_id ON vendors(tenant_id);`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_vendors_tenant_company_norm ON vendors(tenant_id, LOWER(TRIM(company_name)));`);

        await pool.query(`CREATE INDEX IF NOT EXISTS idx_vendor_invoices_vendor_status ON vendor_invoices(vendor_id, status);`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_vendor_invoices_vendor_id ON vendor_invoices(vendor_id);`);

        await pool.query(`CREATE INDEX IF NOT EXISTS idx_invoices_tenant_status ON invoices(tenant_id, status);`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_invoices_tenant_vendor_name_norm ON invoices(tenant_id, LOWER(TRIM(vendor_name)));`);

        await pool.query(`CREATE INDEX IF NOT EXISTS idx_purchase_orders_tenant_vendor_status ON purchase_orders(tenant_id, vendor_id, status);`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_purchase_orders_tenant_vendor_name_norm ON purchase_orders(tenant_id, LOWER(TRIM(vendor_name)));`);

        await pool.query(`CREATE INDEX IF NOT EXISTS idx_contracts_tenant_vendor_status ON contracts(tenant_id, vendor_id, status);`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_contracts_tenant_vendor_name_norm ON contracts(tenant_id, LOWER(TRIM(vendor_name)));`);

        await pool.query(`CREATE INDEX IF NOT EXISTS idx_vendor_aliases_tenant_primary ON vendor_aliases(tenant_id, primary_vendor_id);`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_vendor_aliases_tenant_alias_name_norm ON vendor_aliases(tenant_id, LOWER(TRIM(alias_name)));`);

        console.log('All tables created successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error creating tables:', err.message);
        process.exit(1);
    }
};

createTables();
