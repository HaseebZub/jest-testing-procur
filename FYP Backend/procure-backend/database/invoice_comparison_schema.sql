-- =====================================================
-- INVOICE COMPARISON MODULE - SIMPLIFIED DATABASE SCHEMA
-- For 2-Invoice Comparison (No PO/GRN)
-- =====================================================

-- 1. Invoices Table
CREATE TABLE invoices (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Invoice Identification
    invoice_number VARCHAR(50),
    vendor_name VARCHAR(255),
    customer_name VARCHAR(255),
    
    -- Dates
    invoice_date DATE,
    due_date DATE,
    
    -- Amounts
    subtotal DECIMAL(12, 2),
    tax_amount DECIMAL(12, 2),
    total_amount DECIMAL(12, 2),
    currency VARCHAR(3) DEFAULT 'PKR',
    
    -- Line Items (JSONB)
    line_items JSONB,
    -- Structure: [{ description, quantity, unit_price, amount }]
    
    -- Clauses (JSONB Array)
    clauses JSONB,
    -- Structure: ["Payment within 30 days", "Delivery within 7 days", "90-day warranty", ...]
    
    -- Additional Fields
    payment_terms VARCHAR(255),
    delivery_terms VARCHAR(255),
    warranty_terms VARCHAR(255),
    notes TEXT,
    
    -- File Upload
    file_path VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(20),
    file_size INTEGER,
    
    -- OCR Extraction
    ocr_raw_text TEXT,
    ocr_extracted_data JSONB,
    ocr_confidence DECIMAL(5, 2),
    extraction_method VARCHAR(20) DEFAULT 'gemini' CHECK (extraction_method IN ('gemini', 'tesseract', 'manual')),
    
    -- Upload Info
    uploaded_by INTEGER NOT NULL REFERENCES users(id),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Status
    status VARCHAR(20) DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'extracted', 'compared', 'approved', 'rejected')),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Invoice Comparisons Table
CREATE TABLE invoice_comparisons (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Invoices Being Compared
    invoice_a_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    invoice_b_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    
    -- Comparison Results
    match_score DECIMAL(5, 2) NOT NULL, -- 0-100
    
    -- Matching Fields (JSONB)
    matching_fields JSONB,
    -- Structure: { vendor: { value: "ABC Corp", similarity: 0.98 }, total: { valueA: 50000, valueB: 50000 } }
    
    -- Conflicting Fields (JSONB)
    conflicting_fields JSONB,
    -- Structure: { total: { invoiceA: 50000, invoiceB: 55000, difference: 5000, percentDiff: "10%" } }
    
    -- Missing Fields (JSONB)
    missing_fields JSONB,
    -- Structure: { missing_in_A: [{field: "payment_terms", value: "Net 30"}], missing_in_B: [...] }
    
    -- Line Items Comparison (JSONB)
    line_items_comparison JSONB,
    -- Structure: { matches: [...], conflicts: [...], unmatched_in_A: [...], unmatched_in_B: [...] }
    
    -- Clauses Comparison (JSONB)
    clauses_comparison JSONB,
    -- Structure: { matching_clauses: [...], conflicting_clauses: [...], missing_in_A: [...], missing_in_B: [...] }
    
    -- Overall Status
    comparison_status VARCHAR(30) DEFAULT 'pending' CHECK (comparison_status IN (
        'pending',
        'matched',
        'partially_matched',
        'mismatched',
        'approved',
        'flagged'
    )),
    
    -- AI Recommendation
    ai_recommendation VARCHAR(20) CHECK (ai_recommendation IN ('approve', 'review', 'reject')),
    ai_confidence DECIMAL(5, 2),
    ai_reasoning TEXT,
    
    -- Fraud Detection
    fraud_indicators JSONB,
    fraud_risk_score DECIMAL(5, 2) DEFAULT 0,
    
    -- Review
    reviewed_by INTEGER REFERENCES users(id),
    reviewed_at TIMESTAMP,
    review_action VARCHAR(20) CHECK (review_action IN ('approved', 'flagged', 'rejected')),
    review_comments TEXT,
    
    -- Metadata
    compared_by INTEGER NOT NULL REFERENCES users(id),
    compared_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Audit Logs Table
CREATE TABLE invoice_audit_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- User Action
    user_id INTEGER NOT NULL REFERENCES users(id),
    user_role VARCHAR(20) NOT NULL,
    
    -- Action Details
    action VARCHAR(50) NOT NULL CHECK (action IN (
        'invoice_uploaded',
        'data_extracted',
        'comparison_performed',
        'comparison_approved',
        'comparison_flagged',
        'comparison_rejected',
        'comment_added',
        'fraud_detected'
    )),
    
    -- Related Documents
    invoice_id INTEGER REFERENCES invoices(id),
    comparison_id INTEGER REFERENCES invoice_comparisons(id),
    
    -- Changes
    old_value JSONB,
    new_value JSONB,
    
    -- Context
    ip_address VARCHAR(45),
    user_agent TEXT,
    notes TEXT,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Notifications Table
CREATE TABLE invoice_notifications (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Recipient
    user_id INTEGER NOT NULL REFERENCES users(id),
    user_role VARCHAR(20) NOT NULL,
    
    -- Notification Type
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'invoices_uploaded',
        'comparison_completed',
        'high_discrepancy_detected',
        'fraud_risk_detected',
        'comparison_approved',
        'comparison_flagged',
        'action_required'
    )),
    
    -- Related Documents
    comparison_id INTEGER REFERENCES invoice_comparisons(id),
    invoice_id INTEGER REFERENCES invoices(id),
    
    -- Message
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'critical')),
    
    -- Status
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Invoices
CREATE INDEX idx_invoices_tenant ON invoices(tenant_id);
CREATE INDEX idx_invoices_uploaded_by ON invoices(uploaded_by);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_created ON invoices(created_at);

-- Comparisons
CREATE INDEX idx_comparisons_tenant ON invoice_comparisons(tenant_id);
CREATE INDEX idx_comparisons_invoice_a ON invoice_comparisons(invoice_a_id);
CREATE INDEX idx_comparisons_invoice_b ON invoice_comparisons(invoice_b_id);
CREATE INDEX idx_comparisons_status ON invoice_comparisons(comparison_status);
CREATE INDEX idx_comparisons_compared_by ON invoice_comparisons(compared_by);

-- Audit Logs
CREATE INDEX idx_audit_user ON invoice_audit_logs(user_id);
CREATE INDEX idx_audit_action ON invoice_audit_logs(action);
CREATE INDEX idx_audit_invoice ON invoice_audit_logs(invoice_id);
CREATE INDEX idx_audit_comparison ON invoice_audit_logs(comparison_id);
CREATE INDEX idx_audit_created ON invoice_audit_logs(created_at);

-- Notifications
CREATE INDEX idx_notif_user ON invoice_notifications(user_id);
CREATE INDEX idx_notif_read ON invoice_notifications(is_read);
CREATE INDEX idx_notif_type ON invoice_notifications(type);
CREATE INDEX idx_notif_created ON invoice_notifications(created_at);

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Auto-update timestamp for invoices
CREATE OR REPLACE FUNCTION update_invoice_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_update_timestamp
BEFORE UPDATE ON invoices
FOR EACH ROW
EXECUTE FUNCTION update_invoice_timestamp();

-- =====================================================
-- SAMPLE DATA (FOR TESTING)
-- =====================================================

-- Note: Insert sample data after setting up tenant and user tables
