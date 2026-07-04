const express = require('express');
const router = express.Router();
const pool = require('../src/config/db');
const { auth, authorize } = require('../src/middleware/auth');
const { createNotification } = require('../src/controllers/notificationController');

router.use(auth);
router.use(authorize('admin'));

const ensureAdminNotificationSchema = async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS notification_templates (
            id SERIAL PRIMARY KEY,
            tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
            name VARCHAR(200) NOT NULL,
            channel VARCHAR(20) NOT NULL DEFAULT 'in_app',
            trigger_key VARCHAR(100),
            subject VARCHAR(255),
            body TEXT NOT NULL,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS notification_broadcasts (
            id SERIAL PRIMARY KEY,
            tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
            template_id INTEGER REFERENCES notification_templates(id) ON DELETE SET NULL,
            target_role VARCHAR(50) NOT NULL,
            title VARCHAR(255) NOT NULL,
            message TEXT NOT NULL,
            created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
};

router.get('/templates', async (req, res) => {
    try {
        await ensureAdminNotificationSchema();
        const { tenantId } = req.user;
        const templates = await pool.query(
            `SELECT id, tenant_id, name, channel, trigger_key, subject, body, is_active, created_at
             FROM notification_templates
             WHERE tenant_id = $1
             ORDER BY created_at DESC`,
            [tenantId]
        );
        res.json({ templates: templates.rows });
    } catch (err) {
        console.error('GET /api/admin/notifications/templates error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.post('/templates', async (req, res) => {
    try {
        await ensureAdminNotificationSchema();
        const { tenantId } = req.user;
        const { name, channel, trigger_key, subject, body, is_active } = req.body;

        if (!name || !body) {
            return res.status(400).json({ error: 'name and body are required' });
        }

        const created = await pool.query(
            `INSERT INTO notification_templates (tenant_id, name, channel, trigger_key, subject, body, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, tenant_id, name, channel, trigger_key, subject, body, is_active, created_at`,
            [tenantId, name, channel || 'in_app', trigger_key || null, subject || null, body, is_active !== false]
        );

        res.status(201).json({ template: created.rows[0], message: 'Template created successfully' });
    } catch (err) {
        console.error('POST /api/admin/notifications/templates error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.put('/templates/:id', async (req, res) => {
    try {
        await ensureAdminNotificationSchema();
        const { tenantId } = req.user;
        const { id } = req.params;
        const { name, channel, trigger_key, subject, body, is_active } = req.body;

        const updated = await pool.query(
            `UPDATE notification_templates
             SET name = COALESCE($1, name),
                 channel = COALESCE($2, channel),
                 trigger_key = COALESCE($3, trigger_key),
                 subject = COALESCE($4, subject),
                 body = COALESCE($5, body),
                 is_active = COALESCE($6, is_active)
             WHERE id = $7 AND tenant_id = $8
             RETURNING id, tenant_id, name, channel, trigger_key, subject, body, is_active, created_at`,
            [name, channel, trigger_key, subject, body, is_active, id, tenantId]
        );

        if (updated.rows.length === 0) {
            return res.status(404).json({ error: 'Template not found' });
        }

        res.json({ template: updated.rows[0], message: 'Template updated successfully' });
    } catch (err) {
        console.error('PUT /api/admin/notifications/templates/:id error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.get('/broadcasts', async (req, res) => {
    try {
        await ensureAdminNotificationSchema();
        const { tenantId } = req.user;
        const rows = await pool.query(
            `SELECT id, tenant_id, template_id, target_role, title, message, created_by, created_at
             FROM notification_broadcasts
             WHERE tenant_id = $1
             ORDER BY created_at DESC
             LIMIT 100`,
            [tenantId]
        );
        res.json({ broadcasts: rows.rows });
    } catch (err) {
        console.error('GET /api/admin/notifications/broadcasts error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.post('/broadcast', async (req, res) => {
    try {
        await ensureAdminNotificationSchema();
        const { tenantId, id: adminId } = req.user;
        const { target_role, template_id, title, message } = req.body;

        if (!target_role) {
            return res.status(400).json({ error: 'target_role is required' });
        }

        let finalTitle = title;
        let finalMessage = message;

        if (template_id && (!finalTitle || !finalMessage)) {
            const templateRes = await pool.query(
                'SELECT subject, body FROM notification_templates WHERE id = $1 AND tenant_id = $2',
                [template_id, tenantId]
            );

            if (templateRes.rows.length === 0) {
                return res.status(400).json({ error: 'Invalid template_id' });
            }

            finalTitle = finalTitle || templateRes.rows[0].subject || 'System Notification';
            finalMessage = finalMessage || templateRes.rows[0].body;
        }

        if (!finalTitle || !finalMessage) {
            return res.status(400).json({ error: 'title and message are required (or provide template_id with subject/body)' });
        }

        const usersRes = await pool.query(
            `SELECT id FROM users WHERE tenant_id = $1 AND ($2 = 'all' OR LOWER(role) = LOWER($2))`,
            [tenantId, target_role]
        );

        for (const user of usersRes.rows) {
            await createNotification({
                tenantId,
                userId: user.id,
                type: 'info',
                title: finalTitle,
                message: finalMessage,
                entityType: 'broadcast',
                entityId: template_id ? String(template_id) : null
            });
        }

        const broadcast = await pool.query(
            `INSERT INTO notification_broadcasts (tenant_id, template_id, target_role, title, message, created_by)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, tenant_id, template_id, target_role, title, message, created_by, created_at`,
            [tenantId, template_id || null, target_role, finalTitle, finalMessage, adminId]
        );

        res.status(201).json({
            broadcast: broadcast.rows[0],
            recipients: usersRes.rows.length,
            message: 'Broadcast sent successfully'
        });
    } catch (err) {
        console.error('POST /api/admin/notifications/broadcast error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
