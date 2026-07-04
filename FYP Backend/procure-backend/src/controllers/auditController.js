const pool = require('../config/db');

// ─── Auto-migrate audit_logs table on startup ──────────────────────────────────
const runMigration = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS audit_logs (
                id SERIAL PRIMARY KEY,
                tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
                user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                user_name VARCHAR(255),
                user_role VARCHAR(50),
                action VARCHAR(50) NOT NULL,
                module VARCHAR(100) NOT NULL,
                details TEXT,
                severity VARCHAR(20) DEFAULT 'info',
                ip_address VARCHAR(50),
                entity_type VARCHAR(50),
                entity_id VARCHAR(100),
                metadata JSONB DEFAULT '{}',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_audit_tenant ON audit_logs(tenant_id)`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_audit_user   ON audit_logs(user_id)`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action)`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_audit_date   ON audit_logs(created_at)`);

        // DB-level immutability: block UPDATE/DELETE on audit_logs
        await pool.query(`
            CREATE OR REPLACE FUNCTION prevent_audit_modification()
            RETURNS TRIGGER AS $$
            BEGIN
                RAISE EXCEPTION 'audit_logs is immutable – UPDATE and DELETE are blocked';
                RETURN NULL;
            END;
            $$ LANGUAGE plpgsql
        `);
        await pool.query(`
            DO $$ BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_audit_immutable'
                ) THEN
                    CREATE TRIGGER trg_audit_immutable
                    BEFORE UPDATE OR DELETE ON audit_logs
                    FOR EACH ROW EXECUTE FUNCTION prevent_audit_modification();
                END IF;
            END $$
        `);

        console.log('✅ audit_logs table ready (immutable trigger active)');
    } catch (err) {
        console.error('❌ audit_logs migration error:', err.message);
    }
};
runMigration();

// ─── Helper: Create an audit log entry (used by other controllers) ─────────────
exports.logAudit = async ({ tenantId, userId, userName, userRole, action, module: mod, details, severity = 'info', ipAddress, entityType, entityId, metadata }) => {
    try {
        await pool.query(
            `INSERT INTO audit_logs (tenant_id, user_id, user_name, user_role, action, module, details, severity, ip_address, entity_type, entity_id, metadata)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
            [tenantId, userId || null, userName || 'System', userRole || 'System', action, mod, details, severity, ipAddress || null, entityType || null, entityId || null, JSON.stringify(metadata || {})]
        );
    } catch (err) {
        console.error('⚠️ Audit log write error:', err.message);
    }
};

// ─── GET /api/audit-logs ───────────────────────────────────────────────────────
exports.getAuditLogs = async (req, res) => {
    try {
        const { tenantId, role } = req.user;
        if (role !== 'admin') {
            return res.status(403).json({ error: 'Only admins can view audit logs' });
        }

        const { search, action, module: mod, severity, dateFrom, dateTo, page = 1, limit = 20 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        const conditions = ['tenant_id = $1'];
        const params = [tenantId];
        let idx = 2;

        if (search) {
            conditions.push(`(user_name ILIKE $${idx} OR details ILIKE $${idx} OR ip_address ILIKE $${idx})`);
            params.push(`%${search}%`);
            idx++;
        }
        if (action && action !== 'All Actions') {
            conditions.push(`action = $${idx}`);
            params.push(action);
            idx++;
        }
        if (mod && mod !== 'All Modules') {
            conditions.push(`module = $${idx}`);
            params.push(mod);
            idx++;
        }
        if (severity && severity !== 'All Severity') {
            conditions.push(`severity = $${idx}`);
            params.push(severity);
            idx++;
        }
        if (dateFrom) {
            conditions.push(`created_at >= $${idx}`);
            params.push(dateFrom);
            idx++;
        }
        if (dateTo) {
            conditions.push(`created_at <= $${idx}::date + interval '1 day'`);
            params.push(dateTo);
            idx++;
        }

        const where = conditions.join(' AND ');

        // Get total count
        const countResult = await pool.query(`SELECT COUNT(*) FROM audit_logs WHERE ${where}`, params);
        const total = parseInt(countResult.rows[0].count);

        // Get paginated results
        const logsResult = await pool.query(
            `SELECT * FROM audit_logs WHERE ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
            [...params, parseInt(limit), offset]
        );

        // Get stats
        const statsResult = await pool.query(
            `SELECT
                COUNT(*) AS total,
                COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE) AS today,
                COUNT(*) FILTER (WHERE severity = 'warning') AS warnings,
                COUNT(*) FILTER (WHERE severity = 'error') AS errors
             FROM audit_logs WHERE tenant_id = $1`,
            [tenantId]
        );

        res.json({
            logs: logsResult.rows,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            stats: statsResult.rows[0]
        });
    } catch (err) {
        console.error('❌ GET audit logs error:', err.message);
        res.status(500).json({ error: err.message });
    }
};
