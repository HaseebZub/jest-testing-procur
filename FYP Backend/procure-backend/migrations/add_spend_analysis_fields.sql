-- -- =====================================================
-- -- Migration: Add Spend Analysis Fields
-- -- Purpose: Add category to vendors, department to rfqs
-- -- =====================================================

-- -- Add category field to vendors table
-- ALTER TABLE vendors 
-- ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'General';

-- -- Add department field to rfqs table
-- ALTER TABLE rfqs 
-- ADD COLUMN IF NOT EXISTS department VARCHAR(100) DEFAULT 'General';

-- -- Update existing vendors with sample categories for testing
-- UPDATE vendors SET category = 
--     CASE 
--         WHEN LOWER(company_name) LIKE '%tech%' OR LOWER(company_name) LIKE '%it%' OR LOWER(company_name) LIKE '%digital%' THEN 'IT & Technology'
--         WHEN LOWER(company_name) LIKE '%supply%' OR LOWER(company_name) LIKE '%parts%' THEN 'General Supplies'
--         WHEN LOWER(company_name) LIKE '%office%' OR LOWER(company_name) LIKE '%stationery%' THEN 'Office Supplies'
--         WHEN LOWER(company_name) LIKE '%logistics%' OR LOWER(company_name) LIKE '%ship%' OR LOWER(company_name) LIKE '%freight%' THEN 'Logistics'
--         WHEN LOWER(company_name) LIKE '%consult%' OR LOWER(company_name) LIKE '%service%' THEN 'Professional Services'
--         ELSE 'General'
--     END
-- WHERE category = 'General' OR category IS NULL;

-- -- Update existing rfqs with sample departments for testing
-- UPDATE rfqs SET department = 
--     CASE 
--         WHEN LOWER(category) LIKE '%it%' OR LOWER(category) LIKE '%tech%' OR LOWER(category) LIKE '%software%' THEN 'IT'
--         WHEN LOWER(category) LIKE '%market%' OR LOWER(category) LIKE '%brand%' THEN 'Marketing'
--         WHEN LOWER(category) LIKE '%hr%' OR LOWER(category) LIKE '%human%' THEN 'HR'
--         WHEN LOWER(category) LIKE '%finance%' OR LOWER(category) LIKE '%account%' THEN 'Finance'
--         WHEN LOWER(category) LIKE '%operat%' OR LOWER(category) LIKE '%logistics%' THEN 'Operations'
--         ELSE 'Procurement'
--     END
-- WHERE department = 'General' OR department IS NULL;

-- -- Index for performance
-- CREATE INDEX IF NOT EXISTS idx_vendors_category ON vendors(category);
-- CREATE INDEX IF NOT EXISTS idx_rfqs_department ON rfqs(department);
-- CREATE INDEX IF NOT EXISTS idx_bids_status ON bids(status);
-- CREATE INDEX IF NOT EXISTS idx_bids_submitted_at ON bids(submitted_at);

-- COMMIT;
