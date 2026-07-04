const express = require('express');
const router = express.Router();
const pool = require('../src/config/db');
const { auth, authorize } = require('../src/middleware/auth');

router.use(auth);
router.use(authorize('admin', 'procurement_officer'));

const ensureReportScheduleSchema = async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS report_schedules (
            id SERIAL PRIMARY KEY,
            tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
            report_name VARCHAR(255) NOT NULL,
            frequency VARCHAR(30) NOT NULL,
            enabled BOOLEAN DEFAULT TRUE,
            delivery_email VARCHAR(255),
            created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
};

router.get('/schedules', async (req, res) => {
    try {
        await ensureReportScheduleSchema();
        const { tenantId } = req.user;

        const rows = await pool.query(
            `SELECT id, tenant_id, report_name, frequency, enabled, delivery_email, created_by, created_at
             FROM report_schedules
             WHERE tenant_id = $1
             ORDER BY created_at DESC`,
            [tenantId]
        );

        res.json({ schedules: rows.rows });
    } catch (err) {
        console.error('GET /api/reports/schedules error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.post('/schedules', async (req, res) => {
    try {
        await ensureReportScheduleSchema();
        const { tenantId, id: userId, email } = req.user;
        const { report_name, frequency, enabled, delivery_email } = req.body;

        if (!report_name || !frequency) {
            return res.status(400).json({ error: 'report_name and frequency are required' });
        }

        const created = await pool.query(
            `INSERT INTO report_schedules (tenant_id, report_name, frequency, enabled, delivery_email, created_by)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, tenant_id, report_name, frequency, enabled, delivery_email, created_by, created_at`,
            [tenantId, report_name, frequency, enabled !== false, delivery_email || email || null, userId]
        );

        res.status(201).json({ schedule: created.rows[0], message: 'Schedule saved successfully' });
    } catch (err) {
        console.error('POST /api/reports/schedules error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.put('/schedules/:id', async (req, res) => {
    try {
        await ensureReportScheduleSchema();
        const { tenantId } = req.user;
        const { id } = req.params;
        const { enabled, frequency, delivery_email } = req.body;

        const result = await pool.query(
            `UPDATE report_schedules
             SET enabled = COALESCE($1, enabled),
                 frequency = COALESCE($2, frequency),
                 delivery_email = COALESCE($3, delivery_email)
             WHERE id = $4 AND tenant_id = $5
             RETURNING id, tenant_id, report_name, frequency, enabled, delivery_email, created_by, created_at`,
            [enabled, frequency, delivery_email, id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Schedule not found' });
        }

        res.json({ schedule: result.rows[0], message: 'Schedule updated successfully' });
    } catch (err) {
        console.error('PUT /api/reports/schedules/:id error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
