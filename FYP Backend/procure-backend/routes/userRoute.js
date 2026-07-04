const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const pool = require('../src/config/db');
const { auth, authorize } = require('../src/middleware/auth');

router.use(auth);
router.use(authorize('admin'));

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
};

router.get('/', async (req, res) => {
    try {
        await ensureRoleSchema();
        const { tenantId } = req.user;
        const { role } = req.query;

        const params = [tenantId];
        let roleFilterSql = '';
        if (role) {
            params.push(role);
            roleFilterSql = 'AND LOWER(COALESCE(r.name, u.role)) = LOWER($2)';
        }

        const result = await pool.query(
            `SELECT
                u.id,
                u.tenant_id,
                u.name,
                u.email,
                u.role,
                u.department,
                u.phone,
                u.access_level,
                u.created_at,
                r.id AS joined_role_id,
                r.name AS joined_role_name,
                r.permissions AS joined_role_permissions
             FROM users u
             LEFT JOIN roles r ON r.id = u.role_id AND r.tenant_id = u.tenant_id
             WHERE u.tenant_id = $1
             ${roleFilterSql}
             ORDER BY u.created_at DESC`,
            params
        );

        const users = result.rows.map((row) => ({
            id: row.id,
            tenant_id: row.tenant_id,
            name: row.name,
            email: row.email,
            role: row.joined_role_name || row.role,
            department: row.department,
            phone: row.phone,
            access_level: row.access_level,
            created_at: row.created_at,
            roleObj: {
                id: row.joined_role_id,
                name: row.joined_role_name || row.role,
                permissions: row.joined_role_permissions || {}
            }
        }));

        res.json({ users });
    } catch (err) {
        console.error('GET /api/users error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        await ensureRoleSchema();
        const { tenantId } = req.user;
        const { name, email, password, roleId, department, phone } = req.body;

        if (!name || !email || !password || !roleId) {
            return res.status(400).json({ error: 'name, email, password, roleId are required' });
        }

        const roleRes = await pool.query(
            'SELECT id, name FROM roles WHERE id = $1 AND tenant_id = $2',
            [roleId, tenantId]
        );

        if (roleRes.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid roleId for this tenant' });
        }

        const roleName = roleRes.rows[0].name;
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (tenant_id, name, email, password, role, role_id, department, phone)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING id, tenant_id, name, email, role, role_id, department, phone, created_at`,
            [tenantId, name, email, hashedPassword, roleName, roleId, department || null, phone || null]
        );

        res.status(201).json({ user: result.rows[0], message: 'User created successfully' });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email already exists' });
        }
        console.error('POST /api/users error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.patch('/:id/role', async (req, res) => {
    try {
        await ensureRoleSchema();
        const { tenantId } = req.user;
        const { id } = req.params;
        const { roleId } = req.body;

        if (!roleId) {
            return res.status(400).json({ error: 'roleId is required' });
        }

        const roleRes = await pool.query(
            'SELECT id, name FROM roles WHERE id = $1 AND tenant_id = $2',
            [roleId, tenantId]
        );

        if (roleRes.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid roleId for this tenant' });
        }

        const roleName = roleRes.rows[0].name;

        const result = await pool.query(
            `UPDATE users
             SET role_id = $1, role = $2
             WHERE id = $3 AND tenant_id = $4
             RETURNING id, tenant_id, name, email, role, role_id, department, phone, created_at`,
            [roleId, roleName, id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user: result.rows[0], message: 'User role updated successfully' });
    } catch (err) {
        console.error('PATCH /api/users/:id/role error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const { tenantId, id: currentUserId } = req.user;
        const { id } = req.params;

        if (Number(id) === Number(currentUserId)) {
            return res.status(400).json({ error: 'You cannot delete your own account from this screen' });
        }

        // Prevent data loss: users linked to invoice history cannot be deleted
        const invoiceRefResult = await pool.query(
            `SELECT COUNT(*)::int AS ref_count
             FROM vendor_invoices vi
             LEFT JOIN vendors v ON v.id = vi.vendor_id
             WHERE vi.vendor_id = $1
                OR v.user_id = $1`,
            [id]
        );

        if ((invoiceRefResult.rows[0]?.ref_count || 0) > 0) {
            return res.status(409).json({
                error: 'Cannot delete this user because invoice history is linked. Deactivate user instead.'
            });
        }

        const result = await pool.query(
            'DELETE FROM users WHERE id = $1 AND tenant_id = $2 RETURNING id, name, email',
            [id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ deleted: result.rows[0], message: 'User deleted successfully' });
    } catch (err) {
        console.error('DELETE /api/users/:id error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
