const pool = require('../config/db');

// ─── Auto-migrate notifications table on startup ───────────────────────────────
const runMigration = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id SERIAL PRIMARY KEY,
                tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                type VARCHAR(20) DEFAULT 'info',
                title VARCHAR(255) NOT NULL,
                message TEXT,
                entity_type VARCHAR(50),
                entity_id VARCHAR(100),
                is_read BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_notif_tenant ON notifications(tenant_id)`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_notif_user   ON notifications(user_id)`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_notif_read   ON notifications(is_read)`);
        console.log('✅ notifications table ready');
    } catch (err) {
        console.error('❌ notifications migration error:', err.message);
    }
};
runMigration();

// ─── Helper: Create a notification (used by other controllers) ─────────────────
exports.createNotification = async ({ tenantId, userId, type = 'info', title, message, entityType, entityId }) => {
    try {
        const result = await pool.query(
            `INSERT INTO notifications (tenant_id, user_id, type, title, message, entity_type, entity_id)
             VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
            [tenantId, userId || null, type, title, message || '', entityType || null, entityId || null]
        );
        return result.rows[0];
    } catch (err) {
        console.error('⚠️ Notification write error:', err.message);
    }
};

// ─── Helper: Notify the user linked to a vendor_id ────────────────────────────
exports.notifyVendorUser = async ({ pool: dbPool, tenantId, vendorId, type = 'info', title, message, entityType, entityId }) => {
    try {
        const db = dbPool || pool;
        const vRes = await db.query(
            `SELECT user_id FROM vendors WHERE id = $1 AND tenant_id = $2`,
            [vendorId, tenantId]
        );
        if (vRes.rows.length > 0 && vRes.rows[0].user_id) {
            await exports.createNotification({
                tenantId, userId: vRes.rows[0].user_id,
                type, title, message, entityType, entityId
            });
        }
    } catch (err) {
        console.error('⚠️ notifyVendorUser error:', err.message);
    }
};

// ─── Helper: Notify all admins in a tenant ─────────────────────────────────────
exports.notifyAdmins = async ({ tenantId, type, title, message, entityType, entityId }) => {
    try {
        const admins = await pool.query(
            `SELECT id FROM users WHERE tenant_id = $1 AND role = 'admin'`,
            [tenantId]
        );
        for (const admin of admins.rows) {
            await exports.createNotification({ tenantId, userId: admin.id, type, title, message, entityType, entityId });
        }
    } catch (err) {
        console.error('⚠️ notifyAdmins error:', err.message);
    }
};

// ─── GET /api/notifications ────────────────────────────────────────────────────
exports.getNotifications = async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;
        const { unreadOnly, limit = 50 } = req.query;

        // Return notifications targeted to this user OR broadcast (user_id IS NULL) in the tenant
        let query = `
            SELECT * FROM notifications
            WHERE tenant_id = $1
              AND (user_id = $2 OR user_id IS NULL)
        `;
        const params = [tenantId, userId];

        if (unreadOnly === 'true') {
            query += ` AND is_read = FALSE`;
        }

        query += ` ORDER BY created_at DESC LIMIT $3`;
        params.push(parseInt(limit));

        const result = await pool.query(query, params);

        const countResult = await pool.query(
            `SELECT COUNT(*) FROM notifications
             WHERE tenant_id = $1 AND (user_id = $2 OR user_id IS NULL) AND is_read = FALSE`,
            [tenantId, userId]
        );

        res.json({
            notifications: result.rows,
            unreadCount: parseInt(countResult.rows[0].count)
        });
    } catch (err) {
        console.error('❌ GET notifications error:', err.message);
        res.status(500).json({ error: err.message });
    }
};

// ─── PATCH /api/notifications/:id/read ─────────────────────────────────────────
exports.markAsRead = async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;
        const { id } = req.params;

        await pool.query(
            `UPDATE notifications SET is_read = TRUE WHERE id = $1 AND tenant_id = $2 AND user_id = $3`,
            [id, tenantId, userId]
        );

        res.json({ message: 'Notification marked as read' });
    } catch (err) {
        console.error('❌ mark as read error:', err.message);
        res.status(500).json({ error: err.message });
    }
};

// ─── PATCH /api/notifications/read-all ─────────────────────────────────────────
exports.markAllAsRead = async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;

        await pool.query(
            `UPDATE notifications SET is_read = TRUE WHERE tenant_id = $1 AND user_id = $2 AND is_read = FALSE`,
            [tenantId, userId]
        );

        res.json({ message: 'All notifications marked as read' });
    } catch (err) {
        console.error('❌ mark all read error:', err.message);
        res.status(500).json({ error: err.message });
    }
};

// ─── DELETE /api/notifications/:id ─────────────────────────────────────────────
exports.deleteNotification = async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;
        const { id } = req.params;

        await pool.query(
            `DELETE FROM notifications WHERE id = $1 AND tenant_id = $2 AND user_id = $3`,
            [id, tenantId, userId]
        );

        res.json({ message: 'Notification deleted' });
    } catch (err) {
        console.error('❌ delete notification error:', err.message);
        res.status(500).json({ error: err.message });
    }
};

// ─── DELETE /api/notifications (clear all) ─────────────────────────────────────
exports.clearAll = async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;

        await pool.query(
            `DELETE FROM notifications WHERE tenant_id = $1 AND user_id = $2`,
            [tenantId, userId]
        );

        res.json({ message: 'All notifications cleared' });
    } catch (err) {
        console.error('❌ clear all error:', err.message);
        res.status(500).json({ error: err.message });
    }
};
