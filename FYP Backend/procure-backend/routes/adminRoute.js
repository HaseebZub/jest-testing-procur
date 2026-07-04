const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const { logAudit } = require('../src/controllers/auditController');
const pool = require('../src/config/db');

router.use(auth);

/**
 * GET /api/admin/vendor-master
 *
 * Single CTE query pulling spend from the actual procurement sources:
 *   - purchase_orders  → committed / approved spend (primary)
 *   - bids             → accepted RFQ bid value (secondary / pipeline)
 *   - contracts        → contracted value + active contract count
 *
 * Performance metrics:
 *   - bid_win_rate  = accepted_bids / total_bids  (how competitive)
 *   - po_fulfillment= approved_pos / total_pos    (how reliable on POs)
 *   - performance_index = 70% bid_win_rate + 30% po_fulfillment
 *   - risk_value    = inverse of performance (high score = low risk)
 */
router.get('/vendor-master', authorize('admin'), async (req, res) => {
    try {
        const { tenantId } = req.user;

        const query = `
            WITH base AS (
                SELECT
                    v.id,
                    v.company_name                                          AS name,
                    v.email,
                    v.category,
                    LOWER(COALESCE(v.status,
                        CASE WHEN COALESCE(v.is_active, true) THEN 'approved' ELSE 'suspended' END
                    ))                                                      AS status,
                    INITCAP(LOWER(COALESCE(v.status,
                        CASE WHEN COALESCE(v.is_active, true) THEN 'approved' ELSE 'suspended' END
                    )))                                                     AS status_display,
                    COALESCE(v.is_active,
                        LOWER(COALESCE(v.status, 'approved')) = 'approved'
                    )                                                       AS is_active,

                    -- ── Purchase Orders ──────────────────────────────────
                    COALESCE(po.total_pos,       0)::int                   AS total_pos,
                    COALESCE(po.approved_pos,    0)::int                   AS approved_pos,
                    COALESCE(po.po_spend,        0)::numeric(18,2)         AS po_spend,

                    -- ── Bids (RFQ) — only pipeline bids NOT yet converted to POs ──
                    COALESCE(bd.total_bids,      0)::int                   AS total_bids,
                    COALESCE(bd.accepted_bids,   0)::int                   AS accepted_bids,
                    COALESCE(bd.bid_pipeline,    0)::numeric(18,2)         AS bid_pipeline,

                    -- ── Contracts ────────────────────────────────────────
                    COALESCE(cs.total_contracts, 0)::int                   AS total_contracts,
                    COALESCE(cs.active_contracts,0)::int                   AS active_contracts,
                    COALESCE(cs.contract_value,  0)::numeric(18,2)         AS contract_value,

                    -- ── Raw scores (NULL when no data → frontend shows N/A) ──
                    CASE
                        WHEN COALESCE(bd.total_bids, 0) = 0 THEN NULL
                        ELSE ROUND((bd.accepted_bids::numeric / NULLIF(bd.total_bids,0)) * 100)
                    END::int AS bid_score,

                    CASE
                        WHEN COALESCE(po.total_pos, 0) = 0 THEN NULL
                        ELSE ROUND((po.approved_pos::numeric / NULLIF(po.total_pos,0)) * 100)
                    END::int AS po_score,

                    -- Track if vendor has any activity at all
                    (COALESCE(bd.total_bids, 0) + COALESCE(po.total_pos, 0))::int AS total_activity

                FROM vendors v

                -- Purchase Orders lateral
                LEFT JOIN LATERAL (
                    SELECT
                        COUNT(*)::int                                                                  AS total_pos,
                        SUM(CASE WHEN LOWER(po.status) IN ('approved','completed','delivered') THEN 1 ELSE 0 END)::int AS approved_pos,
                        COALESCE(SUM(CASE WHEN LOWER(po.status) IN ('approved','completed','delivered') THEN po.total_amount ELSE 0 END), 0) AS po_spend
                    FROM purchase_orders po
                    WHERE po.tenant_id = v.tenant_id
                      AND (
                          po.vendor_id = v.id
                          OR LOWER(TRIM(po.vendor_name)) = LOWER(TRIM(v.company_name))
                      )
                ) po ON true

                -- Bids lateral — exclude bids that already have a corresponding PO (prevents double-count)
                LEFT JOIN LATERAL (
                    SELECT
                        COUNT(*)::int                                                                      AS total_bids,
                        SUM(CASE WHEN LOWER(b.status) IN ('accepted','awarded') THEN 1 ELSE 0 END)::int  AS accepted_bids,
                        COALESCE(SUM(
                            CASE WHEN LOWER(b.status) IN ('accepted','awarded')
                                      AND NOT EXISTS (
                                          SELECT 1 FROM purchase_orders p2
                                          WHERE p2.vendor_id = v.id
                                            AND p2.tenant_id = v.tenant_id
                                            AND p2.rfq_id = b.rfq_id
                                      )
                            THEN COALESCE(b.total_amount, b.amount, 0) ELSE 0 END
                        ), 0) AS bid_pipeline
                    FROM bids b
                    WHERE b.vendor_id = v.id
                ) bd ON true

                -- Contracts lateral
                LEFT JOIN LATERAL (
                    SELECT
                        COUNT(*)::int                                                                        AS total_contracts,
                        SUM(CASE WHEN LOWER(COALESCE(c.status,'')) = 'active' THEN 1 ELSE 0 END)::int      AS active_contracts,
                        COALESCE(SUM(COALESCE(c.value, 0)), 0)                                             AS contract_value
                    FROM contracts c
                    WHERE c.tenant_id = v.tenant_id
                      AND (
                          c.vendor_id = v.id
                          OR LOWER(TRIM(c.vendor_name)) = LOWER(TRIM(v.company_name))
                      )
                ) cs ON true

                WHERE v.tenant_id = $1
            )
            -- Derive composite metrics from raw scores — no repetition
            SELECT
                id, name, email,
                COALESCE(category, 'General')   AS category,
                status, status_display, is_active,
                total_pos, approved_pos,
                po_spend                        AS po_spend,
                total_bids, accepted_bids,
                bid_pipeline                    AS bid_win_amount,
                total_contracts, active_contracts,
                contract_value,

                -- Total committed = POs + pipeline bids (no double-count)
                (po_spend + bid_pipeline)::numeric(18,2) AS total_spend,

                -- Performance: NULL when no activity → frontend shows "N/A"
                bid_score                       AS performance_index,

                CASE WHEN total_activity = 0 THEN NULL
                     ELSE ROUND((COALESCE(bid_score,0) * 0.7 + COALESCE(po_score,0) * 0.3)::numeric, 1)
                END AS reliability,

                CASE WHEN total_activity = 0 THEN NULL
                     ELSE ROUND((COALESCE(bid_score,0) * 0.7 + COALESCE(po_score,0) * 0.3)::numeric / 20, 1)
                END AS rating,

                CASE WHEN total_activity = 0 THEN NULL
                     ELSE GREATEST(5, LEAST(95,
                         (100 - ROUND((COALESCE(bid_score,0) * 0.7 + COALESCE(po_score,0) * 0.3)::numeric))
                     ))::int
                END AS risk_value,

                CASE
                    WHEN total_activity = 0 THEN NULL
                    WHEN GREATEST(5, LEAST(95, (100 - ROUND((COALESCE(bid_score,0) * 0.7 + COALESCE(po_score,0) * 0.3)::numeric)))) >= 70 THEN 'High'
                    WHEN GREATEST(5, LEAST(95, (100 - ROUND((COALESCE(bid_score,0) * 0.7 + COALESCE(po_score,0) * 0.3)::numeric)))) >= 40 THEN 'Medium'
                    ELSE 'Low'
                END AS risk_label

            FROM base
            ORDER BY total_spend DESC, id DESC
        `;

        const result = await pool.query(query, [tenantId]);
        res.json({ vendors: result.rows });
    } catch (err) {
        console.error('Admin vendor master query failed:', err.message);
        res.status(500).json({ error: 'Failed to fetch admin vendor master data' });
    }
});

// ─── System Settings ─────────────────────────────────────────────────────────

const ensureSettingsTable = async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS system_settings (
            id SERIAL PRIMARY KEY,
            tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
            settings_key VARCHAR(50) NOT NULL,
            settings_value JSONB NOT NULL DEFAULT '{}',
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(tenant_id, settings_key)
        )
    `);
};

router.get('/system-settings', authorize('admin'), async (req, res) => {
    try {
        await ensureSettingsTable();
        const { tenantId } = req.user;
        const result = await pool.query(
            `SELECT settings_key, settings_value FROM system_settings WHERE tenant_id = $1`,
            [tenantId]
        );
        const settings = {};
        for (const row of result.rows) {
            settings[row.settings_key] = row.settings_value;
        }
        res.json({ settings });
    } catch (err) {
        console.error('GET system-settings error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.put('/system-settings', authorize('admin'), async (req, res) => {
    try {
        await ensureSettingsTable();
        const { tenantId } = req.user;
        const { settings } = req.body;

        if (!settings || typeof settings !== 'object') {
            return res.status(400).json({ error: 'settings object is required' });
        }

        for (const [key, value] of Object.entries(settings)) {
            await pool.query(
                `INSERT INTO system_settings (tenant_id, settings_key, settings_value, updated_at)
                 VALUES ($1, $2, $3, NOW())
                 ON CONFLICT (tenant_id, settings_key)
                 DO UPDATE SET settings_value = $3, updated_at = NOW()`,
                [tenantId, key, JSON.stringify(value)]
            );
        }

        logAudit({
            tenantId,
            userId: req.user.id,
            userName: req.user.email,
            userRole: 'admin',
            action: 'UPDATE',
            module: 'System Settings',
            details: `Updated settings: ${Object.keys(settings).join(', ')}`,
            severity: 'info',
            ipAddress: req.ip,
            metadata: { updated_keys: Object.keys(settings) }
        });

        res.json({ message: 'Settings saved successfully' });
    } catch (err) {
        console.error('PUT system-settings error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
