const pool = require('../config/db');

/**
 * RFQ Service
 * Handles all RFQ-related business logic
 */
class RFQService {
    /**
     * Create a new RFQ with items and attachments
     */
    async createRFQ(data) {
        const {
            tenantId,
            createdBy,
            title,
            description,
            category,
            dueDate,
            priority,
            items,
            deliveryRequirements,
            termsAndConditions,
            attachments,
            isUrgent,
            expectedBudget,
            vendorIds
        } = data;

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Insert RFQ
            const rfqResult = await client.query(
                `INSERT INTO rfqs (
                    tenant_id, created_by, title, description, category, 
                    due_date, priority, items, delivery_requirements, terms_and_conditions, 
                    attachments, is_urgent, expected_budget, status
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'open')
                RETURNING *`,
                [
                    tenantId, createdBy, title, description, category,
                    dueDate, priority || 'Medium', JSON.stringify(items || []), 
                    deliveryRequirements, termsAndConditions, 
                    JSON.stringify(attachments || []), isUrgent || false, expectedBudget
                ]
            );

            const rfq = rfqResult.rows[0];

            // Invite vendors if specified
            if (vendorIds && Array.isArray(vendorIds) && vendorIds.length > 0) {
                const eligibleVendorsResult = await client.query(
                    `SELECT id
                     FROM vendors
                     WHERE tenant_id = $1
                       AND id = ANY($2)
                       AND COALESCE(is_active, LOWER(COALESCE(status, 'approved')) = 'approved') = true
                       AND LOWER(COALESCE(status, 'approved')) <> 'suspended'`,
                    [tenantId, vendorIds]
                );

                const eligibleVendorIds = eligibleVendorsResult.rows.map((r) => r.id);
                if (eligibleVendorIds.length !== vendorIds.length) {
                    const blockedCount = vendorIds.length - eligibleVendorIds.length;
                    throw new Error(`${blockedCount} selected vendor(s) are suspended/inactive and cannot receive RFQs`);
                }

                const invitePromises = vendorIds.map(vendorId =>
                    client.query(
                        'INSERT INTO rfq_vendors (rfq_id, vendor_id) VALUES ($1, $2)',
                        [rfq.id, vendorId]
                    )
                );
                await Promise.all(invitePromises);
            }

            await client.query('COMMIT');
            return rfq;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get all RFQs with filtering
     */
    async getRFQs(tenantId, filters = {}) {
        const { status, category, isUrgent, createdBy } = filters;
        
        let query = `
            SELECT r.*, 
                   u.name as created_by_name,
                   COUNT(DISTINCT b.id) as bid_count,
                   COUNT(DISTINCT rv.vendor_id) as invited_vendors_count
            FROM rfqs r
            LEFT JOIN users u ON r.created_by = u.id
            LEFT JOIN bids b ON r.id = b.rfq_id
            LEFT JOIN rfq_vendors rv ON r.id = rv.rfq_id
            WHERE r.tenant_id = $1
        `;

        const params = [tenantId];
        let paramIndex = 2;

        if (status) {
            query += ` AND r.status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }

        if (category) {
            query += ` AND r.category = $${paramIndex}`;
            params.push(category);
            paramIndex++;
        }

        if (isUrgent !== undefined) {
            query += ` AND r.is_urgent = $${paramIndex}`;
            params.push(isUrgent);
            paramIndex++;
        }

        if (createdBy) {
            query += ` AND r.created_by = $${paramIndex}`;
            params.push(createdBy);
            paramIndex++;
        }

        query += ' GROUP BY r.id, u.name ORDER BY r.is_urgent DESC, r.created_at DESC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    /**
     * Get RFQ by ID with full details
     */
    async getRFQById(rfqId, tenantId) {
        const result = await pool.query(
            `SELECT r.*, 
                    u.name as created_by_name, 
                    u.email as created_by_email,
                    COUNT(DISTINCT b.id) as bid_count
             FROM rfqs r
             LEFT JOIN users u ON r.created_by = u.id
             LEFT JOIN bids b ON r.id = b.rfq_id
             WHERE r.id = $1 AND r.tenant_id = $2
             GROUP BY r.id, u.name, u.email`,
            [rfqId, tenantId]
        );

        if (result.rows.length === 0) {
            return null;
        }

        const rfq = result.rows[0];

        // Get invited vendors
        const vendorsResult = await pool.query(
            `SELECT v.id, v.company_name, v.email, v.performance_score, rv.invited_at
             FROM rfq_vendors rv
             JOIN vendors v ON rv.vendor_id = v.id
             WHERE rv.rfq_id = $1`,
            [rfqId]
        );

        rfq.invited_vendors = vendorsResult.rows;

        return rfq;
    }

    /**
     * Update RFQ
     */
    async updateRFQ(rfqId, tenantId, updates) {
        const allowedFields = [
            'title', 'description', 'category', 'due_date', 
            'items', 'delivery_requirements', 'terms_and_conditions', 
            'attachments', 'is_urgent', 'expected_budget', 'status'
        ];

        const setClause = [];
        const params = [rfqId, tenantId];
        let paramIndex = 3;

        Object.keys(updates).forEach(key => {
            if (allowedFields.includes(key)) {
                const dbKey = key === 'dueDate' ? 'due_date' : 
                             key === 'isUrgent' ? 'is_urgent' :
                             key === 'expectedBudget' ? 'expected_budget' :
                             key === 'deliveryRequirements' ? 'delivery_requirements' :
                             key === 'termsAndConditions' ? 'terms_and_conditions' : key;
                
                let value = updates[key];
                if (key === 'items' || key === 'attachments') {
                    value = JSON.stringify(value);
                }

                setClause.push(`${dbKey} = $${paramIndex}`);
                params.push(value);
                paramIndex++;
            }
        });

        if (setClause.length === 0) {
            throw new Error('No valid fields to update');
        }

        setClause.push(`updated_at = CURRENT_TIMESTAMP`);

        const query = `
            UPDATE rfqs 
            SET ${setClause.join(', ')}
            WHERE id = $1 AND tenant_id = $2
            RETURNING *
        `;

        const result = await pool.query(query, params);
        return result.rows[0];
    }

    /**
     * Delete RFQ (soft delete by setting status to 'cancelled')
     */
    async deleteRFQ(rfqId, tenantId) {
        const result = await pool.query(
            `UPDATE rfqs 
             SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
             WHERE id = $1 AND tenant_id = $2
             RETURNING *`,
            [rfqId, tenantId]
        );

        return result.rows[0];
    }

    /**
     * Get RFQs for a vendor (invited or public)
     */
    async getVendorRFQs(vendorId, tenantId) {
        const result = await pool.query(
            `SELECT DISTINCT r.*, 
                    u.name as created_by_name,
                    CASE WHEN rv.vendor_id IS NOT NULL THEN true ELSE false END as is_invited,
                    b.id as bid_id,
                    b.status as bid_status,
                    b.amount as bid_amount
             FROM rfqs r
             LEFT JOIN users u ON r.created_by = u.id
             LEFT JOIN rfq_vendors rv ON r.id = rv.rfq_id AND rv.vendor_id = $1
             LEFT JOIN bids b ON r.id = b.rfq_id AND b.vendor_id = $1
             WHERE r.tenant_id = $2 AND r.status = 'open'
             ORDER BY r.is_urgent DESC, r.due_date ASC`,
            [vendorId, tenantId]
        );

        return result.rows;
    }
}

module.exports = new RFQService();
