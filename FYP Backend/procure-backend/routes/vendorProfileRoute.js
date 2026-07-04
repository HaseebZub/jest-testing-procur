const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../src/config/db');
const { auth, authorize } = require('../src/middleware/auth');

const router = express.Router();
router.use(auth, authorize('vendor'));

const uploadDir = process.env.VENDOR_CERT_UPLOAD_DIR || 'uploads/vendor-certifications';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `vendor-cert-${suffix}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = /pdf|png|jpg|jpeg/;
        const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
        const mimeOk = allowed.test(file.mimetype.toLowerCase());
        if (extOk && mimeOk) return cb(null, true);
        cb(new Error('Only PDF/JPG/PNG files are allowed'));
    }
});

async function ensureCertificationTable() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS vendor_certifications (
            id SERIAL PRIMARY KEY,
            tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
            vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
            title VARCHAR(255) NOT NULL,
            file_path TEXT NOT NULL,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
}

router.get('/', async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;
        const result = await pool.query(
            `SELECT u.name, u.email, u.phone,
                    v.company_name, v.tax_id, v.bank_name, v.bank_account, v.iban
             FROM users u
             LEFT JOIN vendors v ON v.user_id = u.id AND v.tenant_id = u.tenant_id
             WHERE u.id = $1 AND u.tenant_id = $2`,
            [userId, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor profile not found' });
        }

        const row = result.rows[0];
        res.json({
            contactPerson: row.name || '',
            email: row.email || '',
            phone: row.phone || '',
            companyName: row.company_name || '',
            taxNumber: row.tax_id || '',
            bankDetails: row.iban || row.bank_account || row.bank_name || ''
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.patch('/', async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;
        const { companyName, contactPerson, phone, email, taxNumber, bankDetails } = req.body;

        await pool.query(
            `UPDATE users
             SET name = COALESCE($1, name), email = COALESCE($2, email), phone = COALESCE($3, phone)
             WHERE id = $4 AND tenant_id = $5`,
            [contactPerson || null, email || null, phone || null, userId, tenantId]
        );

        await pool.query(
            `UPDATE vendors
             SET company_name = COALESCE($1, company_name),
                 tax_id = COALESCE($2, tax_id),
                 iban = COALESCE($3, iban)
             WHERE user_id = $4 AND tenant_id = $5`,
            [companyName || null, taxNumber || null, bankDetails || null, userId, tenantId]
        );

        res.json({ message: 'Profile updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/certifications', upload.single('file'), async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;
        const { title } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: 'File is required' });
        }

        const vendor = await pool.query(
            'SELECT id FROM vendors WHERE user_id = $1 AND tenant_id = $2',
            [userId, tenantId]
        );
        if (vendor.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor record not found' });
        }

        await ensureCertificationTable();
        const insert = await pool.query(
            `INSERT INTO vendor_certifications (tenant_id, vendor_id, title, file_path)
             VALUES ($1, $2, $3, $4)
             RETURNING id, title, file_path, uploaded_at`,
            [tenantId, vendor.rows[0].id, title || req.file.originalname, req.file.path]
        );

        res.status(201).json({ message: 'Certification uploaded', certification: insert.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
