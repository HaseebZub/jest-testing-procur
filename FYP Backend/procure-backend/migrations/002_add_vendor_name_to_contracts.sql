-- Migration: Add vendor_name column to contracts table and make vendor_id nullable
-- This allows storing vendor names when vendors are not yet registered in the system

-- Make vendor_id nullable (if not already)
ALTER TABLE contracts
DROP CONSTRAINT contracts_vendor_id_fkey;

ALTER TABLE contracts
ADD CONSTRAINT contracts_vendor_id_fkey 
FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE SET NULL;

-- Add vendor_name column (if it doesn't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contracts' 
        AND column_name = 'vendor_name'
    ) THEN
        ALTER TABLE contracts ADD COLUMN vendor_name VARCHAR(255);
    END IF;
END
$$;

-- Create index on vendor_name for faster searches
CREATE INDEX IF NOT EXISTS contracts_vendor_name_idx ON contracts(vendor_name);
