-- ========================================
-- Bidding Module Schema Updates
-- ========================================
-- This migration adds new fields to RFQs and Bids tables
-- Run this after init_database.sql

-- ========================================
-- UPDATE RFQs TABLE
-- ========================================

-- Add items (CLOB) for line items in RFQ
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE rfqs ADD items CLOB DEFAULT ''[]''';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add category for RFQ classification
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE rfqs ADD category VARCHAR(100)';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add delivery requirements
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE rfqs ADD delivery_requirements CLOB';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add terms and conditions
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE rfqs ADD terms_and_conditions CLOB';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add attachments (CLOB) for RFQ documents
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE rfqs ADD attachments CLOB DEFAULT ''[]''';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- ========================================
-- UPDATE BIDS TABLE
-- ========================================

-- Add items (CLOB) for quoted line items with prices
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE bids ADD items CLOB DEFAULT ''[]''';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add payment terms
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE bids ADD payment_terms CLOB';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add notes/remarks
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE bids ADD notes CLOB';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add attachments (CLOB) for supporting documents
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE bids ADD attachments CLOB DEFAULT ''[]''';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add total tax amount
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE bids ADD tax_amount DECIMAL(12, 2) DEFAULT 0';
EXCEPTION WHEN OTHERS THEN NULL;
END;
-- ========================================
-- CREATE BID ACTION LOG TABLE
-- ========================================

BEGIN
  EXECUTE IMMEDIATE 'CREATE TABLE bid_action_logs (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    bid_id NUMBER NOT NULL REFERENCES bids(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL CHECK (action IN (''submitted'', ''edited'', ''withdrawn'', ''reviewed'', ''accepted'', ''rejected'')),
    performed_by NUMBER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    comments CLOB,
    metadata CLOB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- ========================================
-- CREATE INDEXES
-- ========================================

BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_rfqs_category ON rfqs(category)';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_rfqs_is_urgent ON rfqs(is_urgent)';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_bids_status ON bids(status)';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_bids_reviewed_by ON bids(reviewed_by)';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_bid_action_logs_bid_id ON bid_action_logs(bid_id)';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_bid_action_logs_action ON bid_action_logs(action)';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add reviewed_at timestamp
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE bids ADD reviewed_at TIMESTAMP';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Add rejection reason
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE bids ADD rejection_reason CLOB';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- ========================================
-- The following section contained PostgreSQL-specific syntax and has been removed for Oracle compatibility.
-- If you need to support PostgreSQL, please use a separate migration file.
-- ========================================

-- ========================================
-- SAMPLE DATA STRUCTURE (JSONB Format)
-- ========================================

-- RFQ Items Example:
-- [
--   {
--     "id": 1,
--     "name": "Printer Paper A4",
--     "quantity": 500,
--     "unit": "packs",
--     "specifications": "White, 80GSM"
--   }
-- ]

-- RFQ Attachments Example:
-- [
--   {
--     "filename": "rfq_specifications.pdf",
--     "filepath": "uploads/rfqs/1234567890_specifications.pdf",
--     "filesize": 524288,
--     "mimetype": "application/pdf",
--     "uploadedAt": "2025-12-08T10:30:00Z"
--   }
-- ]

-- Bid Items Example:
-- [
--   {
--     "itemId": 1,
--     "itemName": "Printer Paper A4",
--     "requestedQty": 500,
--     "availableQty": 500,
--     "unitPrice": 450,
--     "deliveryDays": 15,
--     "taxPercent": 17,
--     "additionalFees": 0,
--     "notes": "Premium quality"
--   }
-- ]

-- Bid Attachments Example:
-- [
--   {
--     "filename": "quotation.pdf",
--     "filepath": "uploads/bids/1234567890_quotation.pdf",
--     "filesize": 245760,
--     "mimetype": "application/pdf",
--     "uploadedAt": "2025-12-08T11:00:00Z"
--   }
-- ]

-- Score Breakdown Example:
-- {
--   "priceScore": 85.5,
--   "deliveryScore": 90.0,
--   "vendorScore": 88.0,
--   "totalScore": 87.83,
--   "comments": "Competitive pricing with good delivery time"
-- }

COMMIT;
