-- ProcureSense AI - Sample Test Data

-- Step 1: Create a tenant
INSERT INTO tenants (name, email) 
VALUES ('Tech Solutions Inc', 'contact@techsolutions.com');

-- Step 2: Create users (you'll need to register via API to get hashed passwords)
-- Use the API endpoints for registration instead

-- Step 3: Create sample vendors (after users are registered)
INSERT INTO vendors (tenant_id, user_id, company_name, contact_person, email, phone, address, tax_id, performance_score)
VALUES 
(1, 3, 'ABC Suppliers Ltd', 'Jane Smith', 'jane@abcsuppliers.com', '+1234567890', '123 Business St', 'TAX001', 0.85),
(1, 4, 'XYZ Trading Co', 'Bob Johnson', 'bob@xyztrading.com', '+0987654321', '456 Commerce Ave', 'TAX002', 0.75),
(1, 4, 'XYZ Trading Co', 'Bob Johnson', 'bob@xyztrading.com', '+0987654321', '456 Commerce Ave', 'TAX002', 0.75),
(1, 5, 'Global Vendors Inc', 'Alice Brown', 'alice@globalvendors.com', '+1122334455', '789 Trade Blvd', 'TAX003', 0.90);
-- Step 4: Check data
SELECT * FROM tenants;
SELECT * FROM users;
SELECT * FROM vendors;
SELECT * FROM rfqs;
SELECT * FROM bids;

-- Step 5: Verify RFQ with bids
SELECT 
    r.id as rfq_id,
    r.title,
    r.status as rfq_status,
    COUNT(b.id) as bid_count
FROM rfqs r
LEFT JOIN bids b ON r.id = b.rfq_id
GROUP BY r.id, r.title, r.status;

-- Step 6: View bid evaluation results
SELECT 
    b.id,
    v.company_name,
    b.amount,
    b.delivery_time,
    b.score,
    b.status
FROM bids b
INNER JOIN vendors v ON b.vendor_id = v.id
WHERE b.rfq_id = 1
ORDER BY b.score DESC NULLS LAST;

-- Cleanup (if needed)
-- DELETE FROM bids;
-- DELETE FROM rfqs;
-- DELETE FROM vendors;
-- DELETE FROM users WHERE role != 'admin';
