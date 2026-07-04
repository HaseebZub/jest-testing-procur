const pool = require('../config/db');

// ─── Auto-create contracts table if it doesn't exist ─────────────────────────
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS contracts (
                id SERIAL PRIMARY KEY,
                tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
                vendor_id INTEGER REFERENCES vendors(id) ON DELETE SET NULL,
                vendor_name VARCHAR(255),
                created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                start_date DATE NOT NULL,
                end_date DATE NOT NULL,
                value DECIMAL(18, 2) NOT NULL,
                currency VARCHAR(10) DEFAULT 'PKR',
                terms TEXT,
                status VARCHAR(50) DEFAULT 'pending_approval'
                    CHECK (status IN ('pending_approval', 'active', 'expiring_soon', 'terminated')),
                approval_status VARCHAR(50) DEFAULT 'pending'
                    CHECK (approval_status IN ('pending', 'approved', 'rejected')),
                approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
                approval_date TIMESTAMP,
                termination_reason TEXT,
                terminated_date TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        // Patch: add vendor_name column if missing (older installs)
        await pool.query(`ALTER TABLE contracts ADD COLUMN IF NOT EXISTS vendor_name VARCHAR(255)`);
        console.log('✅ contracts table ready');
    } catch (err) {
        console.error('❌ contracts table migration error:', err.message);
    }
})();

/**
 * Contract Service
 * Handles all contract-related business logic
 */
class ContractService {
    /**
     * Create a new contract (initially in pending_approval status)
     */
    async createContract(data) {
        const {
            tenantId,
            vendorId,
            vendorName,
            createdBy,
            title,
            description,
            startDate,
            endDate,
            value,
            currency = 'PKR',
            terms
        } = data;

        try {
            // Try to insert with vendor_name column (new schema)
            const result = await pool.query(
                `INSERT INTO contracts (
                    tenant_id, vendor_id, created_by, title, description,
                    start_date, end_date, value, currency, terms,
                    status, approval_status, vendor_name
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending_approval', 'pending', $11)
                RETURNING *`,
                [
                    tenantId, vendorId || null, createdBy, title, description,
                    startDate, endDate, value, currency, terms, vendorName || null
                ]
            );
            return result.rows[0];
        } catch (error) {
            // If vendor_name column doesn't exist, try without it
            if (error.message && (error.message.includes('vendor_name') || error.message.includes('column'))) {
                console.log('⚠️ vendor_name column not found, using fallback schema');
                const result = await pool.query(
                    `INSERT INTO contracts (
                        tenant_id, vendor_id, created_by, title, description,
                        start_date, end_date, value, currency, terms,
                        status, approval_status
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending_approval', 'pending')
                    RETURNING *`,
                    [
                        tenantId, vendorId || null, createdBy, title, description,
                        startDate, endDate, value, currency, terms
                    ]
                );
                // Add vendor_name to response for consistency
                const contract = result.rows[0];
                contract.vendor_name = vendorName || null;
                return contract;
            }
            // Re-throw if it's a different error
            throw error;
        }
    }

    /**
     * Get all contracts with filtering and vendor details
     */
    async getContracts(tenantId, filters = {}) {
        const { status, approvalStatus, vendorId, createdBy, vendorSelfId } = filters;
        
        let query = `
            SELECT c.*,
                   COALESCE(v.company_name, c.vendor_name) as display_vendor_name,
                   v.email as vendor_email,
                   u.name as created_by_name,
                   a.name as approved_by_name,
                   CASE 
                       WHEN c.end_date < CURRENT_DATE THEN 'terminated'
                       WHEN (c.end_date - CURRENT_DATE) <= 30 AND c.status = 'active' THEN 'expiring_soon'
                       ELSE c.status
                   END as display_status,
                   EXTRACT(DAY FROM (c.end_date::timestamp - CURRENT_DATE::timestamp)) as days_remaining
            FROM contracts c
            LEFT JOIN vendors v ON c.vendor_id = v.id AND v.tenant_id = $1
            LEFT JOIN users u ON c.created_by = u.id
            LEFT JOIN users a ON c.approved_by = a.id
            WHERE c.tenant_id = $1
        `;

        const params = [tenantId];
        let paramIndex = 2;

        if (status) {
            query += ` AND c.status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }

        if (approvalStatus) {
            query += ` AND c.approval_status = $${paramIndex}`;
            params.push(approvalStatus);
            paramIndex++;
        }

        if (vendorId) {
            query += ` AND c.vendor_id = $${paramIndex}`;
            params.push(vendorId);
            paramIndex++;
        }

        if (createdBy) {
            query += ` AND c.created_by = $${paramIndex}`;
            params.push(createdBy);
            paramIndex++;
        }

        // Vendor self-filter: match by vendor_id OR by vendor_name (fallback for NULL vendor_id)
        if (vendorSelfId) {
            query += ` AND (c.vendor_id = $${paramIndex} OR LOWER(c.vendor_name) = LOWER((SELECT company_name FROM vendors WHERE id = $${paramIndex} AND tenant_id = $1)))`;
            params.push(vendorSelfId);
            paramIndex++;
        }

        query += ' ORDER BY c.created_at DESC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    /**
     * Get contract by ID with full details
     */
    async getContractById(contractId, tenantId) {
        const result = await pool.query(
            `SELECT c.*,
                    COALESCE(v.company_name, c.vendor_name) as display_vendor_name,
                    v.email as vendor_email,
                    v.contact_person as vendor_contact,
                    v.phone as vendor_phone,
                    u.name as created_by_name,
                    u.email as created_by_email,
                    a.name as approved_by_name,
                    CASE 
                        WHEN c.end_date < CURRENT_DATE THEN 'terminated'
                        WHEN (c.end_date - CURRENT_DATE) <= 30 AND c.status = 'active' THEN 'expiring_soon'
                        ELSE c.status
                    END as display_status,
                    EXTRACT(DAY FROM (c.end_date::timestamp - CURRENT_DATE::timestamp)) as days_remaining
             FROM contracts c
             LEFT JOIN vendors v ON c.vendor_id = v.id AND v.tenant_id = $2
             LEFT JOIN users u ON c.created_by = u.id
             LEFT JOIN users a ON c.approved_by = a.id
             WHERE c.id = $1 AND c.tenant_id = $2`,
            [contractId, tenantId]
        );

        return result.rows[0] || null;
    }

    /**
     * Update contract (before approval)
     */
    async updateContract(contractId, tenantId, updates) {
        const allowedFields = [
            'title', 'description', 'start_date', 'end_date',
            'value', 'currency', 'terms'
        ];

        const setClause = [];
        const params = [contractId, tenantId];
        let paramIndex = 3;

        Object.keys(updates).forEach(key => {
            if (allowedFields.includes(key)) {
                const dbKey = key === 'startDate' ? 'start_date' : 
                             key === 'endDate' ? 'end_date' : key;
                
                setClause.push(`${dbKey} = $${paramIndex}`);
                params.push(updates[key]);
                paramIndex++;
            }
        });

        if (setClause.length === 0) {
            throw new Error('No valid fields to update');
        }

        setClause.push(`updated_at = CURRENT_TIMESTAMP`);

        const query = `
            UPDATE contracts 
            SET ${setClause.join(', ')}
            WHERE id = $1 AND tenant_id = $2 AND approval_status = 'pending'
            RETURNING *
        `;

        const result = await pool.query(query, params);
        return result.rows[0];
    }

    /**
     * Approve contract by admin
     */
    async approveContract(contractId, tenantId, approvedBy) {
        const result = await pool.query(
            `UPDATE contracts 
             SET approval_status = 'approved',
                 status = 'active',
                 approved_by = $1,
                 approval_date = CURRENT_TIMESTAMP,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2 AND tenant_id = $3 AND approval_status = 'pending'
             RETURNING *`,
            [approvedBy, contractId, tenantId]
        );

        return result.rows[0];
    }

    /**
     * Reject contract by admin
     */
    async rejectContract(contractId, tenantId, rejectionReason) {
        const result = await pool.query(
            `UPDATE contracts 
             SET approval_status = 'rejected',
                 status = 'terminated',
                 termination_reason = $1,
                 terminated_date = CURRENT_TIMESTAMP,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2 AND tenant_id = $3 AND approval_status = 'pending'
             RETURNING *`,
            [rejectionReason, contractId, tenantId]
        );

        return result.rows[0];
    }

    /**
     * Terminate active contract
     */
    async terminateContract(contractId, tenantId, reason) {
        const result = await pool.query(
            `UPDATE contracts 
             SET status = 'terminated',
                 termination_reason = $1,
                 terminated_date = CURRENT_TIMESTAMP,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2 AND tenant_id = $3 AND status = 'active'
             RETURNING *`,
            [reason, contractId, tenantId]
        );

        return result.rows[0];
    }

    /**
     * Renew contract (create new contract with updated end date)
     */
    async renewContract(contractId, tenantId, newEndDate, createdBy) {
        // First, get the original contract
        const originalContract = await this.getContractById(contractId, tenantId);
        
        if (!originalContract) {
            throw new Error('Contract not found');
        }

        // Create new contract with renewed terms
        const newContract = await this.createContract({
            tenantId,
            vendorId: originalContract.vendor_id,
            createdBy,
            title: `${originalContract.title} - Renewal`,
            description: originalContract.description,
            startDate: originalContract.end_date, // Start from old end date
            endDate: newEndDate,
            value: originalContract.value,
            currency: originalContract.currency,
            terms: originalContract.terms
        });

        return newContract;
    }

    /**
     * Get contracts pending approval (for admin)
     */
    async getPendingContracts(tenantId) {
        const result = await pool.query(
            `SELECT c.*,
                    v.company_name as vendor_name,
                    u.name as created_by_name
             FROM contracts c
             LEFT JOIN vendors v ON c.vendor_id = v.id
             LEFT JOIN users u ON c.created_by = u.id
             WHERE c.tenant_id = $1 AND c.approval_status = 'pending'
             ORDER BY c.created_at DESC`,
            [tenantId]
        );

        return result.rows;
    }

    /**
     * Get contracts for a specific vendor
     */
    async getVendorContracts(vendorId, tenantId) {
        const result = await pool.query(
            `SELECT c.*,
                    v.company_name as vendor_name,
                    CASE 
                        WHEN c.end_date < CURRENT_DATE THEN 'terminated'
                        WHEN c.end_date - CURRENT_DATE <= 30 AND c.status = 'active' THEN 'expiring_soon'
                        ELSE c.status
                    END as display_status,
                    EXTRACT(DAY FROM c.end_date - CURRENT_DATE) as days_remaining
             FROM contracts c
             LEFT JOIN vendors v ON c.vendor_id = v.id
             WHERE c.vendor_id = $1 AND c.tenant_id = $2 AND c.approval_status = 'approved'
             ORDER BY c.status DESC, c.end_date ASC`,
            [vendorId, tenantId]
        );

        return result.rows;
    }

    /**
     * Get contract statistics
     */
    async getContractStats(tenantId) {
        const result = await pool.query(
            `SELECT
                COUNT(*) as total_count,
                COUNT(CASE WHEN status = 'active' THEN 1 END) as active_count,
                COUNT(CASE WHEN status = 'active' AND end_date >= CURRENT_DATE AND (end_date - CURRENT_DATE) <= 30 THEN 1 END) as expiring_soon_count,
                COUNT(CASE WHEN status = 'terminated' THEN 1 END) as terminated_count,
                COUNT(CASE WHEN approval_status = 'pending' THEN 1 END) as pending_approval_count,
                SUM(CASE WHEN status = 'active' THEN value ELSE 0 END) as total_active_value,
                SUM(CASE WHEN approval_status = 'approved' THEN value ELSE 0 END) as total_approved_value
             FROM contracts
             WHERE tenant_id = $1`,
            [tenantId]
        );

        return result.rows[0] || {
            total_count: 0,
            active_count: 0,
            expiring_soon_count: 0,
            terminated_count: 0,
            pending_approval_count: 0,
            total_active_value: 0,
            total_approved_value: 0
        };
    }

    /**
     * Delete contract (for pending contracts only - soft delete)
     */
    async deleteContract(contractId, tenantId, options = {}) {
        const { hardDelete = false } = options;

        if (hardDelete) {
            const result = await pool.query(
                `DELETE FROM contracts
                 WHERE id = $1 AND tenant_id = $2
                 RETURNING *`,
                [contractId, tenantId]
            );
            return result.rows[0];
        }

        const result = await pool.query(
            `UPDATE contracts 
             SET status = 'terminated', approval_status = 'rejected',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1 AND tenant_id = $2 AND approval_status = 'pending'
             RETURNING *`,
            [contractId, tenantId]
        );

        return result.rows[0];
    }
}

module.exports = new ContractService();
