-- Purchase Orders Table
CREATE TABLE IF NOT EXISTS purchase_orders (
    id SERIAL PRIMARY KEY,
    po_number VARCHAR(50) NOT NULL UNIQUE,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vendor_name VARCHAR(255) NOT NULL,
    rfq_id VARCHAR(100),
    department VARCHAR(100) DEFAULT 'IT',
    subtotal DECIMAL(18, 2) NOT NULL DEFAULT 0,
    tax DECIMAL(18, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(18, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    payment_terms VARCHAR(50) DEFAULT 'Net 30',
    delivery_date DATE,
    items JSONB NOT NULL DEFAULT '[]',
    justification TEXT,
    ai_reference TEXT,
    ai_score DECIMAL(5, 2),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    budget_override BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast tenant + user lookups
CREATE INDEX IF NOT EXISTS idx_po_tenant ON purchase_orders(tenant_id);
CREATE INDEX IF NOT EXISTS idx_po_user ON purchase_orders(created_by);
CREATE INDEX IF NOT EXISTS idx_po_status ON purchase_orders(status);
