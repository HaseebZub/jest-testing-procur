const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const pool = require('../src/config/db');

// Create tenant (no auth required for initial setup)
router.post('/', async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        const result = await pool.query(
            'INSERT INTO tenants (name, email) VALUES ($1, $2) RETURNING *',
            [name, email]
        );

        res.status(201).json({ 
            message: 'Tenant created successfully', 
            tenant: result.rows[0] 
        });
    } catch (err) {
        if (err.code === '23505') { // Unique violation
            return res.status(400).json({ error: 'Tenant with this email already exists' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Protected routes require auth
router.use(auth);
router.use(authorize('admin'));

// Get all tenants
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM tenants ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get tenant by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM tenants WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Tenant not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
