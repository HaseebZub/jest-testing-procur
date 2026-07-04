const pool = require('../config/db');

/**
 * Audit Log Service
 * Logs all bid-related actions for audit trail
 */
class AuditLogService {
    /**
     * Log bid action
     */
    async logBidAction(clientOrPool, data) {
        const {
            bidId,
            action,
            performedBy,
            oldStatus,
            newStatus,
            comments,
            metadata
        } = data;

        const query = `
            INSERT INTO bid_action_logs (
                bid_id, action, performed_by, old_status, 
                new_status, comments, metadata
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `;

        const params = [
            bidId,
            action,
            performedBy,
            oldStatus || null,
            newStatus || null,
            comments || null,
            metadata ? JSON.stringify(metadata) : null
        ];

        const result = await clientOrPool.query(query, params);
        return result.rows[0];
    }

    /**
     * Get action history for a bid
     */
    async getBidActionHistory(bidId) {
        const result = await pool.query(
            `SELECT bal.*, 
                    u.name as performed_by_name,
                    u.email as performed_by_email,
                    u.role as performed_by_role
             FROM bid_action_logs bal
             LEFT JOIN users u ON bal.performed_by = u.id
             WHERE bal.bid_id = $1
             ORDER BY bal.created_at ASC`,
            [bidId]
        );

        return result.rows;
    }

    /**
     * Get all actions by a user
     */
    async getUserActions(userId, limit = 50) {
        const result = await pool.query(
            `SELECT bal.*, 
                    b.rfq_id,
                    r.title as rfq_title,
                    v.company_name as vendor_name
             FROM bid_action_logs bal
             LEFT JOIN bids b ON bal.bid_id = b.id
             LEFT JOIN rfqs r ON b.rfq_id = r.id
             LEFT JOIN vendors v ON b.vendor_id = v.id
             WHERE bal.performed_by = $1
             ORDER BY bal.created_at DESC
             LIMIT $2`,
            [userId, limit]
        );

        return result.rows;
    }

    /**
     * Get all actions for an RFQ
     */
    async getRFQActions(rfqId) {
        const result = await pool.query(
            `SELECT bal.*, 
                    b.vendor_id,
                    v.company_name as vendor_name,
                    u.name as performed_by_name
             FROM bid_action_logs bal
             JOIN bids b ON bal.bid_id = b.id
             LEFT JOIN vendors v ON b.vendor_id = v.id
             LEFT JOIN users u ON bal.performed_by = u.id
             WHERE b.rfq_id = $1
             ORDER BY bal.created_at DESC`,
            [rfqId]
        );

        return result.rows;
    }
}

module.exports = new AuditLogService();
