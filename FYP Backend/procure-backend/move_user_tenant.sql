-- Move ahsan12@gmail.com to tenant 1
UPDATE users 
SET tenant_id = 1 
WHERE email = 'ahsan12@gmail.com';

-- Update vendor profile if exists
UPDATE vendors 
SET tenant_id = 1 
WHERE email = 'ahsan12@gmail.com';

-- Verify the changes
SELECT id, tenant_id, name, email, role 
FROM users 
WHERE email = 'ahsan12@gmail.com';
