-- =====================================================
-- INVOICE MATCHING MODULE - DATABASE SCHEMA
-- =====================================================

-- 1. Purchase Orders Table
CREATE TABLE purchase_orders (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    po_number VARCHAR(50) UNIQUE NOT NULL,
    vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    created_by INTEGER NOT NULL REFERENCES users(id),
    
    -- PO Details
    po_date DATE NOT NULL,
    expected_delivery_date DATE,
    
    -- Items (JSONB for flexibility)
    items JSONB NOT NULL,
    -- Structure: [{ itemId, description, qtyOrdered, unitPrice, tax, total }]
    
    -- Totals
    subtotal DECIMAL(12, 2) NOT NULL,
    tax_amount DECIMAL(12, 2) DEFAULT 0,
    total_amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'PKR',
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'completed', 'cancelled')),
    
    -- Source
    source VARCHAR(20) DEFAULT 'manual' CHECK (source IN ('manual', 'erp', 'imported')),
    erp_reference VARCHAR(100),
    
    -- Metadata
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Goods Received Notes (GRN) Table
CREATE TABLE goods_received_notes (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    grn_number VARCHAR(50) UNIQUE NOT NULL,
    po_id INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    
    -- Receiver Details
    received_by INTEGER NOT NULL REFERENCES users(id),
    received_date DATE NOT NULL,
    
    -- Items Received (JSONB)
    items JSONB NOT NULL,
    -- Structure: [{ itemId, description, qtyOrdered, qtyReceived, qtyAccepted, qtyRejected, qualityStatus, notes }]
    
    -- Status
    status VARCHAR(20) DEFAULT 'received' CHECK (status IN ('received', 'inspected', 'accepted', 'partially_accepted', 'rejected')),
    
    -- Quality Check
    quality_check_passed BOOLEAN DEFAULT true,
    quality_notes TEXT,
    
    -- Metadata
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Invoices Table
CREATE TABLE invoices (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    po_id INTEGER REFERENCES purchase_orders(id),
    grn_id INTEGER REFERENCES goods_received_notes(id),
    
    -- Invoice Details
    invoice_date DATE NOT NULL,
    due_date DATE,
    
    -- Items (JSONB)
    items JSONB NOT NULL,
    -- Structure: [{ itemId, description, qtyInvoiced, unitPrice, tax, total }]
    
    -- Totals
    subtotal DECIMAL(12, 2) NOT NULL,
    tax_amount DECIMAL(12, 2) DEFAULT 0,
    total_amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'PKR',
    
    -- File Upload
    file_path VARCHAR(255),
    file_type VARCHAR(20),
    
    -- OCR Extracted Data
    ocr_data JSONB,
    ocr_confidence DECIMAL(5, 2),
    
    -- Status
    status VARCHAR(30) DEFAULT 'pending' CHECK (status IN (
        'pending',
        'matched',
        'partially_matched',
        'mismatched',
        'pending_officer_review',
        'pending_vendor_action',
        'approved',
        'rejected'
    )),
    
    -- Submission
    submitted_by INTEGER NOT NULL REFERENCES users(id),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Review
    reviewed_by INTEGER REFERENCES users(id),
    reviewed_at TIMESTAMP,
    review_comments TEXT,
    
    -- Metadata
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Match Results Table
CREATE TABLE match_results (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    po_id INTEGER REFERENCES purchase_orders(id),
    grn_id INTEGER REFERENCES goods_received_notes(id),
    
    -- Match Status
    match_status VARCHAR(30) NOT NULL CHECK (match_status IN (
        'full_match',
        'partial_match',
        'mismatch',
        'pending_grn'
    )),
    
    -- Scores
    match_score DECIMAL(5, 2) NOT NULL, -- 0-100
    fraud_risk_score DECIMAL(5, 2) DEFAULT 0, -- 0-100
    
    -- Discrepancies (JSONB)
    discrepancies JSONB,
    -- Structure: [{ field, type, expectedValue, actualValue, difference, severity, message }]
    
    -- Matching Details
    quantity_match BOOLEAN DEFAULT false,
    price_match BOOLEAN DEFAULT false,
    tax_match BOOLEAN DEFAULT false,
    vendor_match BOOLEAN DEFAULT false,
    
    -- Tolerance Applied
    tolerance_applied JSONB,
    -- Structure: { quantity: 5%, price: 2%, tax: 1% }
    
    -- AI Analysis
    ai_recommendation VARCHAR(20) CHECK (ai_recommendation IN ('approve', 'review', 'reject')),
    ai_confidence DECIMAL(5, 2),
    ai_reasoning TEXT,
    
    -- Metadata
    matched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    matched_by_system BOOLEAN DEFAULT true
);

-- 5. Invoice Audit Log Table
CREATE TABLE invoice_audit_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    invoice_id INTEGER REFERENCES invoices(id) ON DELETE CASCADE,
    
    -- User Action
    user_id INTEGER NOT NULL REFERENCES users(id),
    user_role VARCHAR(20) NOT NULL,
    
    -- Action Details
    action VARCHAR(50) NOT NULL CHECK (action IN (
        'invoice_uploaded',
        'grn_uploaded',
        'matching_performed',
        'invoice_approved',
        'invoice_rejected',
        'invoice_updated',
        'comment_added',
        'fraud_detected',
        'status_changed'
    )),
    
    -- Document References
    document_type VARCHAR(20) CHECK (document_type IN ('invoice', 'grn', 'po', 'match_result')),
    document_id INTEGER,
    
    -- Changes
    old_value JSONB,
    new_value JSONB,
    changes JSONB,
    
    -- Context
    ip_address VARCHAR(45),
    user_agent TEXT,
    notes TEXT,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Notification Queue Table
CREATE TABLE invoice_notifications (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Recipient
    user_id INTEGER NOT NULL REFERENCES users(id),
    user_role VARCHAR(20) NOT NULL,
    
    -- Notification Details
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'invoice_submitted',
        'invoice_matched',
        'invoice_mismatched',
        'invoice_approved',
        'invoice_rejected',
        'grn_missing',
        'fraud_detected',
        'officer_comment_added',
        'vendor_action_required'
    )),
    
    -- Related Documents
    invoice_id INTEGER REFERENCES invoices(id),
    po_id INTEGER REFERENCES purchase_orders(id),
    grn_id INTEGER REFERENCES goods_received_notes(id),
    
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

-- Purchase Orders
CREATE INDEX idx_po_vendor ON purchase_orders(vendor_id);
CREATE INDEX idx_po_tenant ON purchase_orders(tenant_id);
CREATE INDEX idx_po_status ON purchase_orders(status);
CREATE INDEX idx_po_number ON purchase_orders(po_number);

-- GRN
CREATE INDEX idx_grn_po ON goods_received_notes(po_id);
CREATE INDEX idx_grn_tenant ON goods_received_notes(tenant_id);
CREATE INDEX idx_grn_number ON goods_received_notes(grn_number);

-- Invoices
CREATE INDEX idx_invoice_vendor ON invoices(vendor_id);
CREATE INDEX idx_invoice_po ON invoices(po_id);
CREATE INDEX idx_invoice_grn ON invoices(grn_id);
CREATE INDEX idx_invoice_tenant ON invoices(tenant_id);
CREATE INDEX idx_invoice_status ON invoices(status);
CREATE INDEX idx_invoice_number ON invoices(invoice_number);

-- Match Results
CREATE INDEX idx_match_invoice ON match_results(invoice_id);
CREATE INDEX idx_match_status ON match_results(match_status);
CREATE INDEX idx_match_tenant ON match_results(tenant_id);

-- Audit Logs
CREATE INDEX idx_audit_invoice ON invoice_audit_logs(invoice_id);
CREATE INDEX idx_audit_user ON invoice_audit_logs(user_id);
CREATE INDEX idx_audit_action ON invoice_audit_logs(action);
CREATE INDEX idx_audit_created ON invoice_audit_logs(created_at);

-- Notifications
CREATE INDEX idx_notif_user ON invoice_notifications(user_id);
CREATE INDEX idx_notif_read ON invoice_notifications(is_read);
CREATE INDEX idx_notif_created ON invoice_notifications(created_at);

-- =====================================================
-- TRIGGERS FOR AUTO-UPDATE
-- =====================================================

-- Auto-update timestamp for purchase_orders
CREATE OR REPLACE FUNCTION update_po_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER po_update_timestamp
BEFORE UPDATE ON purchase_orders
FOR EACH ROW
EXECUTE FUNCTION update_po_timestamp();

-- Auto-update timestamp for GRN
CREATE TRIGGER grn_update_timestamp
BEFORE UPDATE ON goods_received_notes
FOR EACH ROW
EXECUTE FUNCTION update_po_timestamp();

-- Auto-update timestamp for invoices
CREATE TRIGGER invoice_update_timestamp
BEFORE UPDATE ON invoices
FOR EACH ROW
EXECUTE FUNCTION update_po_timestamp();
