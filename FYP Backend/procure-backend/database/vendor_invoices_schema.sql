-- =====================================================
-- VENDOR INVOICES TABLE
-- Stores invoices submitted by vendors
-- =====================================================

CREATE TABLE IF NOT EXISTS vendor_invoices (
    id SERIAL PRIMARY KEY,
    vendor_id INTEGER NOT NULL,
    invoice_number VARCHAR(100) NOT NULL,
    po_number VARCHAR(100),
    invoice_file_path VARCHAR(500) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
    match_status VARCHAR(50) DEFAULT 'pending', -- pending, matched, mismatched
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_vendor FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_vendor_invoices_vendor_id ON vendor_invoices(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_invoices_status ON vendor_invoices(status);
CREATE INDEX IF NOT EXISTS idx_vendor_invoices_match_status ON vendor_invoices(match_status);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_vendor_invoice_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER vendor_invoice_updated_at
    BEFORE UPDATE ON vendor_invoices
    FOR EACH ROW
    EXECUTE FUNCTION update_vendor_invoice_timestamp();

-- Sample data (optional)
COMMENT ON TABLE vendor_invoices IS 'Stores invoices submitted by vendors for procurement review';
