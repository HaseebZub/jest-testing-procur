-- Create initial tenant
INSERT INTO tenants (name, email) VALUES ('Tech Solutions Inc', 'contact@techsolutions.com');

-- Verify
SELECT * FROM tenants;
