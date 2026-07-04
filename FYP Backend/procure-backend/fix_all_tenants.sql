-- ============================================
-- FIX: Move ALL users to Tenant 1
-- ============================================

-- Step 1: Move all users to tenant 1
UPDATE users SET tenant_id = 1;

-- Step 2: Move all vendors to tenant 1
UPDATE vendors SET tenant_id = 1;

-- Step 3: Move all RFQs to tenant 1
UPDATE rfqs SET tenant_id = 1;

-- Note: bids table doesn't have tenant_id (linked via rfq_id)
-- Note: purchase_orders table doesn't exist in current schema

-- Step 4: Verify everything is in tenant 1
SELECT 'Users in Tenant 1:' as info, COUNT(*) as count FROM users WHERE tenant_id = 1
UNION ALL
SELECT 'Vendors in Tenant 1:', COUNT(*) FROM vendors WHERE tenant_id = 1
UNION ALL
SELECT 'RFQs in Tenant 1:', COUNT(*) FROM rfqs WHERE tenant_id = 1;

-- Step 5: Show all users
SELECT id, tenant_id, name, email, role FROM users ORDER BY id;
