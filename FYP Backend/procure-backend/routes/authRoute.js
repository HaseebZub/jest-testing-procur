const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../src/config/db');
const { googleAuth } = require('../src/controllers/googleAuthController');
const { sendWelcomeEmail } = require('../src/services/emailService');
const { logAudit } = require('../src/controllers/auditController');

const SUPER_ADMIN_EMAIL = 'admin1@gmail.com';
const ADMIN_RESTRICTION_MESSAGE = 'Take permission from Super Admin Muneeb';

// Google OAuth Login/Signup
router.post('/google', googleAuth);

// Register user
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role, companyName, tenantId } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const normalizedRole = String(role || '').trim().toLowerCase();

        // Validate input
        if (!name || !email || !password || !role) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Temporary lock: only super admin email can be used for admin signup
        if (normalizedRole === 'admin' && normalizedEmail !== SUPER_ADMIN_EMAIL) {
            return res.status(403).json({ error: ADMIN_RESTRICTION_MESSAGE });
        }

        // Validate role for vendors require company name
        if (role === 'vendor' && !companyName) {
            return res.status(400).json({ error: 'Company name is required for vendors' });
        }

        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER DEFAULT 0`);

        // Check if user already exists (across all tenants)
        const existingUser = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({ error: 'This email is already registered. Please login instead.' });
        }

        let finalTenantId;

        if (tenantId) {
            const tenantCheck = await pool.query('SELECT id FROM tenants WHERE id = $1', [tenantId]);
            if (tenantCheck.rows.length === 0) {
                return res.status(400).json({ error: 'Invalid tenant ID' });
            }
            finalTenantId = tenantId;

            // Enforce: only 1 admin per tenant
            if (normalizedRole === 'admin') {
                const existingAdmin = await pool.query(
                    "SELECT id FROM users WHERE tenant_id = $1 AND role = 'admin'",
                    [finalTenantId]
                );
                if (existingAdmin.rows.length > 0) {
                    return res.status(400).json({ error: 'This organization already has an admin. Only one admin is allowed per organization.' });
                }
            }
        } else {
            // Keep vendor and procurement officer signups in the main admin tenant so they are visible in IAM user list.
            if (normalizedRole === 'procurement_officer' || normalizedRole === 'vendor') {
                const superAdminTenant = await pool.query(
                    "SELECT tenant_id FROM users WHERE LOWER(email) = LOWER($1) AND role = 'admin' LIMIT 1",
                    [SUPER_ADMIN_EMAIL]
                );

                if (superAdminTenant.rows.length > 0) {
                    finalTenantId = superAdminTenant.rows[0].tenant_id;
                } else {
                    const tenantResult = await pool.query(
                        'INSERT INTO tenants (name, email, created_at) VALUES ($1, $2, NOW()) RETURNING id',
                        [companyName || `${name}'s Organization`, normalizedEmail]
                    );
                    finalTenantId = tenantResult.rows[0].id;
                }
            } else {
                const tenantResult = await pool.query(
                    'INSERT INTO tenants (name, email, created_at) VALUES ($1, $2, NOW()) RETURNING id',
                    [companyName || `${name}'s Organization`, normalizedEmail]
                );
                finalTenantId = tenantResult.rows[0].id;
            }
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user and vendor profile atomically to avoid partial registrations
        const client = await pool.connect();
        let user;
        let vendorId = null;

        try {
            await client.query('BEGIN');

            const result = await client.query(
                'INSERT INTO users (tenant_id, name, email, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, tenant_id, name, email, role, token_version',
                [finalTenantId, name, normalizedEmail, hashedPassword, normalizedRole]
            );

            user = result.rows[0];

            // If user is a vendor, create or re-link existing vendor profile by tenant+email.
            if (normalizedRole === 'vendor') {
                const vendorResult = await client.query(
                    `INSERT INTO vendors (tenant_id, user_id, company_name, contact_person, email, status)
                     VALUES ($1, $2, $3, $4, $5, 'active')
                     ON CONFLICT (tenant_id, email)
                     DO UPDATE SET
                        user_id = EXCLUDED.user_id,
                        contact_person = EXCLUDED.contact_person,
                        status = 'active'
                     WHERE vendors.user_id IS NULL OR vendors.user_id = EXCLUDED.user_id
                     RETURNING id`,
                    [finalTenantId, user.id, companyName, name, normalizedEmail]
                );

                if (vendorResult.rows.length === 0) {
                    throw new Error('This vendor email is already linked to another account in this organization.');
                }

                vendorId = vendorResult.rows[0].id;
            }

            await client.query('COMMIT');
        } catch (txErr) {
            await client.query('ROLLBACK');
            throw txErr;
        } finally {
            client.release();
        }

        // Generate token with vendorId for vendors
        const tokenPayload = {
            id: user.id,
            tenantId: user.tenant_id,
            role: user.role,
            email: user.email,
            tokenVersion: Number(user.token_version || 0)
        };

        // Add vendorId to JWT if user is a vendor
        if (vendorId) {
            tokenPayload.vendorId = vendorId;
        }

        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '7d' });

        // Send welcome email notification (non-blocking)
        sendWelcomeEmail({
            toEmail: user.email,
            userName: user.name,
            role: user.role,
            authProvider: 'email-password',
            isNewAccount: true
        }).catch(err => {
            console.error('Welcome email notification failed:', err.message);
        });

        res.status(201).json({
            message: 'User registered successfully',
            user,
            token,
            organizationId: finalTenantId, // Return the tenant ID
            emailSent: true // Indicate email was sent
        });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'This email is already registered. Please login instead.' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password, tenantId } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE`);
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE`);
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER DEFAULT 0`);

        // Find user
        let query = 'SELECT * FROM users WHERE email = $1';
        let params = [normalizedEmail];

        if (tenantId) {
            query += ' AND tenant_id = $2';
            params.push(tenantId);
        }

        const result = await pool.query(query, params);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'This email does not exist' });
        }

        const user = result.rows[0];

        if (user.is_active === false || user.is_deleted === true) {
            return res.status(403).json({ error: 'Your account is not active. Please contact support.' });
        }

        // Temporary lock: only super admin email can login as admin
        if (user.role === 'admin' && String(user.email || '').trim().toLowerCase() !== SUPER_ADMIN_EMAIL) {
            return res.status(403).json({ error: ADMIN_RESTRICTION_MESSAGE });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            logAudit({ tenantId: user.tenant_id, userId: user.id, userName: user.email, userRole: user.role, action: 'LOGIN_FAILED', module: 'Authentication', details: `Failed login attempt for ${email}`, severity: 'warning', ipAddress: req.ip });
            return res.status(401).json({ error: 'Wrong password' });
        }

        // Prepare user response
        const userResponse = {
            id: user.id,
            tenant_id: user.tenant_id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // If user is a vendor, fetch vendor profile data and add vendorId
        let vendorId = null;
        if (user.role === 'vendor') {
            const vendorResult = await pool.query(
                'SELECT id, company_name, contact_person, phone, address, tax_id FROM vendors WHERE user_id = $1 AND tenant_id = $2',
                [user.id, user.tenant_id]
            );

            if (vendorResult.rows.length > 0) {
                const vendorData = vendorResult.rows[0];
                vendorId = vendorData.id; // Store vendor ID for JWT
                userResponse.vendorId = vendorData.id;
                userResponse.companyName = vendorData.company_name;
                userResponse.contactPerson = vendorData.contact_person;
                userResponse.phone = vendorData.phone;
                userResponse.address = vendorData.address;
                userResponse.taxNumber = vendorData.tax_id;
            }
        }

        // Generate token with vendorId for vendors
        const tokenPayload = {
            id: user.id,
            tenantId: user.tenant_id,
            role: user.role,
            email: user.email,
            tokenVersion: Number(user.token_version || 0)
        };

        // Add vendorId to JWT if user is a vendor
        if (vendorId) {
            tokenPayload.vendorId = vendorId;
        }

        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '7d' });

        // Log login event to audit trail
        logAudit({ tenantId: user.tenant_id, userId: user.id, userName: user.email, userRole: user.role, action: 'LOGIN', module: 'Authentication', details: `User ${user.email} logged in successfully`, severity: 'info', ipAddress: req.ip });

        res.json({
            message: 'Login successful',
            user: userResponse,
            token
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get current user profile
router.get('/me', require('../src/middleware/auth').auth, async (req, res) => {
    try {
        // Ensure extended columns exist
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(100)`);
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30)`);
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS access_level VARCHAR(30) DEFAULT 'full'`);

        const result = await pool.query(
            'SELECT id, tenant_id, name, email, role, department, phone, access_level, created_at FROM users WHERE id = $1',
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = result.rows[0];

        // If user is a vendor, fetch vendor profile data (including bank details)
        if (user.role === 'vendor') {
            // Ensure bank columns exist on vendors table
            await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS bank_name VARCHAR(150)`);
            await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS bank_account VARCHAR(50)`);
            await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS iban VARCHAR(50)`);

            const vendorResult = await pool.query(
                'SELECT company_name, contact_person, phone, address, tax_id, bank_name, bank_account, iban FROM vendors WHERE user_id = $1 AND tenant_id = $2',
                [user.id, user.tenant_id]
            );

            if (vendorResult.rows.length > 0) {
                const v = vendorResult.rows[0];
                user.company_name = v.company_name;
                user.contact_person = v.contact_person;
                user.phone = v.phone || user.phone;
                user.address = v.address;
                user.tax_id = v.tax_id;
                user.bank_name = v.bank_name;
                user.bank_account = v.bank_account;
                user.iban = v.iban;
            }
        }

        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── PUT /api/auth/profile — Update current user profile ───────────────────────
router.put('/profile', require('../src/middleware/auth').auth, async (req, res) => {
    try {
        const { name, email, department, phone,
                company_name, tax_id, bank_name, bank_account, iban,
                access_level } = req.body;
        const userId  = req.user.id;
        const role    = req.user.role;
        const tenantId = req.user.tenantId;

        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // Check if email is taken by another user
        const emailCheck = await pool.query(
            'SELECT id FROM users WHERE email = $1 AND id != $2',
            [email, userId]
        );
        if (emailCheck.rows.length > 0) {
            return res.status(409).json({ error: 'This email is already in use by another account' });
        }

        // Ensure columns exist
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(100)`);
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30)`);
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS access_level VARCHAR(30) DEFAULT 'full'`);

        // Update base user fields
        const result = await pool.query(
            `UPDATE users SET name = $1, email = $2, department = $3, phone = $4, access_level = $5 WHERE id = $6
             RETURNING id, tenant_id, name, email, role, department, phone, access_level, created_at`,
            [name, email, department || null, phone || null,
             (role === 'admin' && access_level) ? access_level : 'full',
             userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = result.rows[0];

        // ── Vendor-specific: update vendors table ──
        if (role === 'vendor') {
            await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS bank_name VARCHAR(150)`);
            await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS bank_account VARCHAR(50)`);
            await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS iban VARCHAR(50)`);

            await pool.query(
                `UPDATE vendors SET company_name = COALESCE($1, company_name),
                                    tax_id       = COALESCE($2, tax_id),
                                    bank_name    = $3,
                                    bank_account = $4,
                                    iban         = $5
                 WHERE user_id = $6 AND tenant_id = $7`,
                [company_name || null, tax_id || null,
                 bank_name || null, bank_account || null, iban || null,
                 userId, tenantId]
            );

            user.company_name = company_name;
            user.tax_id       = tax_id;
            user.bank_name    = bank_name;
            user.bank_account = bank_account;
            user.iban         = iban;
        }

        res.json({ message: 'Profile updated successfully', user });
    } catch (err) {
        console.error('❌ Profile update error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── PUT /api/auth/password — Change password ──────────────────────────────────
router.put('/password', require('../src/middleware/auth').auth, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current password and new password are required' });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ error: 'New password must be at least 8 characters' });
        }

        if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
            return res.status(400).json({ error: 'New password must contain at least one special character' });
        }

        // Verify current password
        const userResult = await pool.query('SELECT password FROM users WHERE id = $1', [userId]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const isValid = await bcrypt.compare(currentPassword, userResult.rows[0].password);
        if (!isValid) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }

        // Hash and save new password
        const hashed = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, userId]);

        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        console.error('❌ Password change error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
