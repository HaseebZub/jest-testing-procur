const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('../src/config/db');
const { sendPasswordResetOtpEmail } = require('../src/services/emailService');

const OTP_EXPIRY_SECONDS = 10 * 60;
const RESET_TOKEN_EXPIRY_SECONDS = 15 * 60;
const MAX_OTP_ATTEMPTS = 3;
const MAX_RESEND_ATTEMPTS = 3;
const VERIFY_EMAIL_RATE_LIMIT = 5;
const VERIFY_EMAIL_RATE_WINDOW_MINUTES = 15;

const PORTAL_ROLE_MAP = {
    vendor: 'vendor',
    'procurement-officer': 'procurement_officer'
};

const ROLE_PORTAL_MAP = {
    vendor: 'vendor',
    procurement_officer: 'procurement-officer'
};

let schemaInitPromise;

const ensureForgotPasswordSchema = async () => {
    if (!schemaInitPromise) {
        schemaInitPromise = (async () => {
            await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE`);
            await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE`);
            await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER DEFAULT 0`);

            await pool.query(`
                CREATE TABLE IF NOT EXISTS password_reset_otps (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    portal VARCHAR(50) NOT NULL,
                    otp_hash VARCHAR(255) NOT NULL,
                    expires_at TIMESTAMP NOT NULL,
                    attempts_remaining INTEGER NOT NULL DEFAULT 3,
                    resend_count INTEGER NOT NULL DEFAULT 0,
                    used BOOLEAN NOT NULL DEFAULT FALSE,
                    locked BOOLEAN NOT NULL DEFAULT FALSE,
                    used_at TIMESTAMP,
                    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
                )
            `);

            await pool.query(`
                CREATE TABLE IF NOT EXISTS password_reset_tokens (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    portal VARCHAR(50) NOT NULL,
                    token_hash VARCHAR(255) NOT NULL,
                    expires_at TIMESTAMP NOT NULL,
                    used BOOLEAN NOT NULL DEFAULT FALSE,
                    used_at TIMESTAMP,
                    created_at TIMESTAMP NOT NULL DEFAULT NOW()
                )
            `);

            await pool.query(`
                CREATE TABLE IF NOT EXISTS password_reset_audit_logs (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                    email VARCHAR(255),
                    portal VARCHAR(50) NOT NULL,
                    action VARCHAR(80) NOT NULL,
                    success BOOLEAN NOT NULL,
                    ip_address VARCHAR(100),
                    user_agent TEXT,
                    details TEXT,
                    created_at TIMESTAMP NOT NULL DEFAULT NOW()
                )
            `);

            await pool.query(`CREATE INDEX IF NOT EXISTS idx_password_reset_otps_user_portal ON password_reset_otps(user_id, portal, created_at DESC)`);
            await pool.query(`CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_portal ON password_reset_tokens(user_id, portal, created_at DESC)`);
            await pool.query(`CREATE INDEX IF NOT EXISTS idx_password_reset_audit_logs_ip_portal ON password_reset_audit_logs(ip_address, portal, created_at DESC)`);
        })();
    }

    return schemaInitPromise;
};

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const maskEmail = (email) => {
    const normalized = normalizeEmail(email);
    const parts = normalized.split('@');

    if (parts.length !== 2) {
        return '****';
    }

    const [name, domain] = parts;
    if (!name || !domain) {
        return '****';
    }

    const visibleStart = name.slice(0, 2);
    const maskedPart = '*'.repeat(Math.max(1, name.length - 2));
    return `${visibleStart}${maskedPart}@${domain}`;
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isStrongPassword = (password) => {
    if (typeof password !== 'string') return false;
    if (password.length < 8) return false;
    if (!/[A-Z]/.test(password)) return false;
    if (!/[0-9]/.test(password)) return false;
    if (!/[!@#$%^&*(),.?":{}|<>\[\]\\\-_+=~`;/]/.test(password)) return false;
    return true;
};

const hashValue = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const logResetAudit = async ({ userId = null, email = null, portal, action, success, details = '', req }) => {
    try {
        await pool.query(
            `INSERT INTO password_reset_audit_logs (user_id, email, portal, action, success, ip_address, user_agent, details)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
                userId,
                email,
                portal,
                action,
                success,
                req.ip,
                req.headers['user-agent'] || null,
                details || null
            ]
        );
    } catch (error) {
        console.error('Failed to write password reset audit log:', error.message);
    }
};

const getLatestOtpRecord = async (email, portal) => {
    const result = await pool.query(
        `SELECT o.*, u.id AS user_id, u.email
         FROM password_reset_otps o
         JOIN users u ON u.id = o.user_id
         WHERE LOWER(u.email) = LOWER($1)
           AND o.portal = $2
         ORDER BY o.created_at DESC
         LIMIT 1`,
        [email, portal]
    );

    return result.rows[0] || null;
};

const getLatestOtpRecordAnyPortal = async (email) => {
    const result = await pool.query(
        `SELECT o.*, u.id AS user_id, u.email
         FROM password_reset_otps o
         JOIN users u ON u.id = o.user_id
         WHERE LOWER(u.email) = LOWER($1)
         ORDER BY o.created_at DESC
         LIMIT 1`,
        [email]
    );

    return result.rows[0] || null;
};

const createForgotPasswordRouter = (portal) => {
    const fixedPortal = portal || null;
    const requiredRole = fixedPortal ? PORTAL_ROLE_MAP[fixedPortal] : null;

    if (fixedPortal && !requiredRole) {
        throw new Error(`Unsupported forgot password portal: ${fixedPortal}`);
    }

    const router = express.Router();

    router.use(async (req, res, next) => {
        try {
            await ensureForgotPasswordSchema();
            next();
        } catch (error) {
            console.error('Forgot password schema setup failed:', error.message);
            res.status(500).json({ error: 'Failed to initialize forgot password service' });
        }
    });

    router.post('/verify-email', async (req, res) => {
        const genericMessage = "If this email is registered, you'll receive a verification code.";
        const auditPortal = fixedPortal || 'auto';
        const email = normalizeEmail(req.body?.email);
        const isResend = Boolean(req.body?.resend);

        try {
            if (!isValidEmail(email)) {
                await logResetAudit({
                    portal: auditPortal,
                    action: 'VERIFY_EMAIL_REQUEST',
                    success: false,
                    details: 'Invalid email format',
                    email,
                    req
                });

                return res.json({
                    message: genericMessage,
                    maskedEmail: maskEmail(email),
                    expiresInSeconds: OTP_EXPIRY_SECONDS
                });
            }

            const rateLimitResult = await pool.query(
                `SELECT COUNT(*)::int AS request_count
                 FROM password_reset_audit_logs
                 WHERE ip_address = $1
                   AND portal = $2
                   AND action = 'VERIFY_EMAIL_REQUEST'
                   AND created_at > NOW() - ($3::int * INTERVAL '1 minute')`,
                                [req.ip, auditPortal, VERIFY_EMAIL_RATE_WINDOW_MINUTES]
            );

            if (rateLimitResult.rows[0]?.request_count >= VERIFY_EMAIL_RATE_LIMIT) {
                await logResetAudit({
                    portal: auditPortal,
                    action: 'VERIFY_EMAIL_REQUEST',
                    success: false,
                    details: 'Rate limit exceeded',
                    email,
                    req
                });

                return res.status(429).json({
                    message: 'Too many requests. Please try again later.'
                });
            }

            const userResult = await pool.query(
                `SELECT id, name, email, role, COALESCE(is_active, TRUE) AS is_active, COALESCE(is_deleted, FALSE) AS is_deleted
                 FROM users
                 WHERE LOWER(email) = LOWER($1)
                 LIMIT 1`,
                [email]
            );

            const user = userResult.rows[0] || null;
            const resolvedPortal = fixedPortal || (user ? ROLE_PORTAL_MAP[user.role] : null);
            const validPortalUser = user
                && (!requiredRole || user.role === requiredRole)
                && resolvedPortal
                && user.is_active === true
                && user.is_deleted === false;

            if (!validPortalUser) {
                await logResetAudit({
                    userId: user?.id || null,
                    portal: resolvedPortal || auditPortal,
                    action: 'VERIFY_EMAIL_REQUEST',
                    success: false,
                    details: user ? 'Role or status mismatch' : 'User not found',
                    email,
                    req
                });

                return res.json({
                    message: genericMessage,
                    maskedEmail: maskEmail(email),
                    expiresInSeconds: OTP_EXPIRY_SECONDS
                });
            }

            const latestOtp = await getLatestOtpRecord(email, resolvedPortal);
            if (latestOtp && latestOtp.used === false && latestOtp.locked === false && new Date(latestOtp.expires_at) > new Date() && isResend) {
                return res.status(429).json({
                    message: 'Please wait until the current code expires before requesting a new one.',
                    retryAfterSeconds: Math.max(1, Math.floor((new Date(latestOtp.expires_at).getTime() - Date.now()) / 1000))
                });
            }

            const resendCount = latestOtp ? Number(latestOtp.resend_count || 0) : 0;
            const nextResendCount = isResend ? resendCount + 1 : 0;

            if (isResend && nextResendCount > MAX_RESEND_ATTEMPTS) {
                await logResetAudit({
                    userId: user.id,
                    portal,
                    action: 'RESEND_OTP',
                    success: false,
                    details: 'Maximum resend attempts reached',
                    email,
                    req
                });

                return res.status(429).json({
                    message: 'Maximum resend attempts reached. Please restart the process.'
                });
            }

            await pool.query(
                `UPDATE password_reset_otps
                 SET used = TRUE, used_at = NOW(), updated_at = NOW()
                 WHERE user_id = $1
                   AND portal = $2
                   AND used = FALSE`,
                    [user.id, resolvedPortal]
            );

            const otp = generateOtp();
            const otpHash = hashValue(otp);
            const expiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);

            await pool.query(
                `INSERT INTO password_reset_otps (user_id, portal, otp_hash, expires_at, attempts_remaining, resend_count, used, locked)
                 VALUES ($1, $2, $3, $4, $5, $6, FALSE, FALSE)`,
                [user.id, resolvedPortal, otpHash, expiresAt, MAX_OTP_ATTEMPTS, nextResendCount]
            );

            await sendPasswordResetOtpEmail({
                toEmail: user.email,
                userName: user.name,
                otp,
                portal: resolvedPortal,
                expiryMinutes: OTP_EXPIRY_SECONDS / 60
            });

            await logResetAudit({
                userId: user.id,
                portal: resolvedPortal,
                action: isResend ? 'RESEND_OTP' : 'VERIFY_EMAIL_REQUEST',
                success: true,
                details: 'OTP sent',
                email,
                req
            });

            return res.json({
                message: genericMessage,
                maskedEmail: maskEmail(user.email),
                expiresInSeconds: OTP_EXPIRY_SECONDS,
                portal: resolvedPortal
            });
        } catch (error) {
            console.error('verify-email failed:', error.message);
            await logResetAudit({
                portal: fixedPortal || 'auto',
                action: 'VERIFY_EMAIL_REQUEST',
                success: false,
                details: error.message,
                email,
                req
            });
            res.status(500).json({ error: 'Failed to process request' });
        }
    });

    router.post('/verify-otp', async (req, res) => {
        const auditPortal = fixedPortal || 'auto';
        const email = normalizeEmail(req.body?.email);
        const otp = String(req.body?.otp || '').trim();

        try {
            if (!isValidEmail(email) || !/^\d{6}$/.test(otp)) {
                await logResetAudit({
                    portal: auditPortal,
                    action: 'VERIFY_OTP',
                    success: false,
                    details: 'Invalid email/OTP format',
                    email,
                    req
                });

                return res.status(400).json({ error: 'Invalid verification code.' });
            }

            const otpRecord = fixedPortal
                ? await getLatestOtpRecord(email, fixedPortal)
                : await getLatestOtpRecordAnyPortal(email);
            if (!otpRecord || otpRecord.used) {
                return res.status(400).json({ error: 'Invalid verification code.' });
            }

            if (otpRecord.locked || Number(otpRecord.attempts_remaining) <= 0) {
                await logResetAudit({
                    userId: otpRecord.user_id,
                    portal: otpRecord.portal,
                    action: 'VERIFY_OTP',
                    success: false,
                    details: 'Flow locked after failed attempts',
                    email,
                    req
                });

                return res.status(423).json({ error: 'Verification attempts exceeded. Please restart the process.' });
            }

            if (new Date(otpRecord.expires_at) < new Date()) {
                await logResetAudit({
                    userId: otpRecord.user_id,
                    portal: otpRecord.portal,
                    action: 'VERIFY_OTP',
                    success: false,
                    details: 'OTP expired',
                    email,
                    req
                });

                return res.status(400).json({ error: 'Verification code has expired. Please request a new code.' });
            }

            const incomingHash = hashValue(otp);
            if (incomingHash !== otpRecord.otp_hash) {
                const nextRemaining = Math.max(0, Number(otpRecord.attempts_remaining) - 1);

                await pool.query(
                    `UPDATE password_reset_otps
                     SET attempts_remaining = $1,
                         locked = $2,
                         updated_at = NOW()
                     WHERE id = $3`,
                    [nextRemaining, nextRemaining === 0, otpRecord.id]
                );

                await logResetAudit({
                    userId: otpRecord.user_id,
                    portal: otpRecord.portal,
                    action: 'VERIFY_OTP',
                    success: false,
                    details: `Invalid OTP. Remaining attempts: ${nextRemaining}`,
                    email,
                    req
                });

                return res.status(400).json({
                    error: nextRemaining === 0
                        ? 'Verification attempts exceeded. Please restart the process.'
                        : 'Invalid verification code.',
                    attemptsRemaining: nextRemaining
                });
            }

            await pool.query(
                `UPDATE password_reset_otps
                 SET used = TRUE, used_at = NOW(), updated_at = NOW()
                 WHERE id = $1`,
                [otpRecord.id]
            );

            const resetToken = crypto.randomBytes(32).toString('hex');
            const resetTokenHash = hashValue(resetToken);
            const tokenExpiry = new Date(Date.now() + RESET_TOKEN_EXPIRY_SECONDS * 1000);

            await pool.query(
                `INSERT INTO password_reset_tokens (user_id, portal, token_hash, expires_at, used)
                 VALUES ($1, $2, $3, $4, FALSE)`,
                [otpRecord.user_id, otpRecord.portal, resetTokenHash, tokenExpiry]
            );

            await logResetAudit({
                userId: otpRecord.user_id,
                portal: otpRecord.portal,
                action: 'VERIFY_OTP',
                success: true,
                details: 'OTP verified',
                email,
                req
            });

            return res.json({
                message: 'Verification successful.',
                resetToken,
                expiresInSeconds: RESET_TOKEN_EXPIRY_SECONDS,
                portal: otpRecord.portal
            });
        } catch (error) {
            console.error('verify-otp failed:', error.message);
            await logResetAudit({
                portal: auditPortal,
                action: 'VERIFY_OTP',
                success: false,
                details: error.message,
                email,
                req
            });
            res.status(500).json({ error: 'Failed to verify code' });
        }
    });

    router.post('/reset-password', async (req, res) => {
        const auditPortal = fixedPortal || 'auto';
        const { resetToken, newPassword, confirmPassword } = req.body || {};

        try {
            if (!resetToken || !newPassword || !confirmPassword) {
                return res.status(400).json({ error: 'All fields are required.' });
            }

            if (newPassword !== confirmPassword) {
                return res.status(400).json({ error: 'Passwords do not match.' });
            }

            if (!isStrongPassword(newPassword)) {
                return res.status(400).json({
                    error: 'Password must be at least 8 characters and include uppercase, number, and special character.'
                });
            }

            const tokenHash = hashValue(resetToken);
                        const tokenQuery = fixedPortal
                                ? `SELECT t.id, t.user_id, t.portal, u.email
                                     FROM password_reset_tokens t
                                     JOIN users u ON u.id = t.user_id
                                     WHERE t.token_hash = $1
                                         AND t.portal = $2
                                         AND t.used = FALSE
                                         AND t.expires_at > NOW()
                                     ORDER BY t.created_at DESC
                                     LIMIT 1`
                                : `SELECT t.id, t.user_id, t.portal, u.email
                                     FROM password_reset_tokens t
                                     JOIN users u ON u.id = t.user_id
                                     WHERE t.token_hash = $1
                                         AND t.used = FALSE
                                         AND t.expires_at > NOW()
                                     ORDER BY t.created_at DESC
                                     LIMIT 1`;

                        const tokenParams = fixedPortal ? [tokenHash, fixedPortal] : [tokenHash];
                        const tokenResult = await pool.query(tokenQuery, tokenParams);

            if (tokenResult.rows.length === 0) {
                return res.status(401).json({ error: 'Invalid or expired reset session. Please restart forgot password flow.' });
            }

            const tokenRow = tokenResult.rows[0];
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            const client = await pool.connect();

            try {
                await client.query('BEGIN');

                await client.query(
                    `UPDATE users
                     SET password = $1,
                         token_version = COALESCE(token_version, 0) + 1
                     WHERE id = $2`,
                    [hashedPassword, tokenRow.user_id]
                );

                await client.query(
                    `UPDATE password_reset_tokens
                     SET used = TRUE,
                         used_at = NOW()
                     WHERE id = $1`,
                    [tokenRow.id]
                );

                await client.query(
                    `UPDATE password_reset_otps
                     SET used = TRUE,
                         used_at = NOW(),
                         updated_at = NOW()
                     WHERE user_id = $1
                       AND portal = $2
                       AND used = FALSE`,
                    [tokenRow.user_id, tokenRow.portal]
                );

                await client.query('COMMIT');
            } catch (transactionError) {
                await client.query('ROLLBACK');
                throw transactionError;
            } finally {
                client.release();
            }

            await logResetAudit({
                userId: tokenRow.user_id,
                portal: tokenRow.portal,
                action: 'RESET_PASSWORD',
                success: true,
                details: 'Password reset successful',
                email: tokenRow.email,
                req
            });

            return res.json({
                message: 'Your password has been updated successfully.',
                redirectInSeconds: 3
            });
        } catch (error) {
            console.error('reset-password failed:', error.message);
            await logResetAudit({
                portal: auditPortal,
                action: 'RESET_PASSWORD',
                success: false,
                details: error.message,
                email: normalizeEmail(req.body?.email),
                req
            });
            res.status(500).json({ error: 'Failed to reset password' });
        }
    });

    return router;
};

module.exports = createForgotPasswordRouter;
