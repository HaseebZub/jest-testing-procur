const express = require('express');
const router = express.Router();
const pool = require('../src/config/db');
const { auth, authorize } = require('../src/middleware/auth');

router.use(auth);

const DEFAULT_ROLE_PERMISSIONS = {
    admin: {
        dashboard: ['view'],
        vendors: ['view', 'create', 'edit', 'delete', 'approve'],
        rfq: ['view', 'create', 'edit', 'delete', 'approve'],
        contracts: ['view', 'create', 'edit', 'delete', 'approve'],
        invoices: ['view', 'create', 'edit', 'delete', 'approve'],
        users: ['view', 'create', 'edit', 'delete'],
        audit: ['view'],
        settings: ['view', 'edit'],
        notifications: ['view', 'create', 'edit', 'delete'],
        reports: ['view', 'export', 'schedule']
    },
    procurement_officer: {
        dashboard: ['view'],
        vendors: ['view', 'create', 'edit'],
        rfq: ['view', 'create', 'edit', 'approve'],
        contracts: ['view', 'create', 'edit'],
        invoices: ['view', 'create', 'edit', 'approve'],
        users: ['view'],
        audit: ['view'],
        notifications: ['view'],
        reports: ['view', 'export']
    },
    vendor: {
        dashboard: ['view'],
        rfq: ['view'],
        contracts: ['view'],
        invoices: ['view', 'create'],
        notifications: ['view']
    }
};

const ensureRoleSchema = async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS roles (
            id SERIAL PRIMARY KEY,
            tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
            name VARCHAR(100) NOT NULL,
            description TEXT,
            permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
            is_system BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (tenant_id, name)
        )
    `);

    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS role_id INTEGER REFERENCES roles(id) ON DELETE SET NULL');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_roles_tenant_id ON roles(tenant_id)');

    const tenantsRes = await pool.query('SELECT id FROM tenants');
    for (const tenant of tenantsRes.rows) {
        const tenantId = tenant.id;
        for (const roleName of Object.keys(DEFAULT_ROLE_PERMISSIONS)) {
            await pool.query(
                `INSERT INTO roles (tenant_id, name, description, permissions, is_system)
                 VALUES ($1, $2, $3, $4::jsonb, TRUE)
                 ON CONFLICT (tenant_id, name) DO NOTHING`,
                [
                    tenantId,
                    roleName,
                    `${roleName.replace('_', ' ')} system role`,
                    JSON.stringify(DEFAULT_ROLE_PERMISSIONS[roleName])
                ]
            );
        }

        await pool.query(
            `UPDATE users u
             SET role = 'procurement_officer',
                 role_id = r_po.id
             FROM roles r_po
             LEFT JOIN roles r_auditor ON r_auditor.tenant_id = $1 AND r_auditor.name = 'auditor'
             WHERE u.tenant_id = $1
               AND r_po.tenant_id = $1
               AND r_po.name = 'procurement_officer'
               AND (
                   LOWER(TRIM(COALESCE(u.role, ''))) = 'auditor'
                   OR (r_auditor.id IS NOT NULL AND u.role_id = r_auditor.id)
               )`,
            [tenantId]
        );

        await pool.query('DELETE FROM roles WHERE tenant_id = $1 AND name = $2', [tenantId, 'auditor']);

        await pool.query(
            `UPDATE users u
             SET role_id = r.id
             FROM roles r
             WHERE u.tenant_id = $1
               AND r.tenant_id = $1
               AND LOWER(TRIM(u.role)) = LOWER(TRIM(r.name))
               AND (u.role_id IS NULL OR u.role_id <> r.id)`,
            [tenantId]
        );
    }
};

router.get('/', async (req, res) => {
    try {
        await ensureRoleSchema();
        const { tenantId } = req.user;

        const result = await pool.query(
            `SELECT id, tenant_id, name, description, permissions, is_system, created_at
             FROM roles
             WHERE tenant_id = $1
             ORDER BY is_system DESC, name ASC`,
            [tenantId]
        );

        res.json({ roles: result.rows });
    } catch (err) {
        console.error('GET /api/roles error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id/permissions', authorize('admin'), async (req, res) => {
    try {
        await ensureRoleSchema();
        const { tenantId } = req.user;
        const { id } = req.params;
        const { permissions } = req.body;

        if (!permissions || typeof permissions !== 'object') {
            return res.status(400).json({ error: 'permissions object is required' });
        }

        const result = await pool.query(
            `UPDATE roles
             SET permissions = $1::jsonb
             WHERE id = $2 AND tenant_id = $3
             RETURNING id, tenant_id, name, description, permissions, is_system, created_at`,
            [JSON.stringify(permissions), id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Role not found' });
        }

        res.json({ role: result.rows[0], message: 'Role permissions updated successfully' });
    } catch (err) {
        console.error('PUT /api/roles/:id/permissions error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
