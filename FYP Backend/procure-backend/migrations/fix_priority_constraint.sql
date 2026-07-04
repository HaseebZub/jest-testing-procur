-- -- ========================================
-- -- FIX RFQ PRIORITY CONSTRAINT
-- -- ========================================
-- -- This migration updates the priority check constraint
-- -- to only allow 'Normal' and 'Critical' values

-- -- Step 1: Drop the old constraint
-- ALTER TABLE rfqs DROP CONSTRAINT IF EXISTS rfqs_priority_check;

-- -- Step 2: Add the new constraint with updated values
-- ALTER TABLE rfqs ADD CONSTRAINT rfqs_priority_check 
--     CHECK (priority IN ('Normal', 'Critical'));

-- -- Step 3: Update any existing rows with old priority values
-- -- Map old values to new values:
-- -- Low -> Normal
-- -- Medium -> Normal
-- -- High -> Critical
-- -- Critical -> Critical (no change)

-- UPDATE rfqs 
-- SET priority = CASE 
--     WHEN priority IN ('Low', 'Medium') THEN 'Normal'
--     WHEN priority IN ('High', 'Critical') THEN 'Critical'
--     ELSE 'Normal'  -- Default fallback
-- END
-- WHERE priority NOT IN ('Normal', 'Critical');

-- COMMIT;
