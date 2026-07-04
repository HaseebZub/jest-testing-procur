const { OAuth2Client } = require('google-auth-library');
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendWelcomeEmail } = require('../services/emailService');

const client = new OAuth2Client('233165440744-vlqrr2se8p1hqbhq6or7jav4oi5982qh.apps.googleusercontent.com');

/**
 * Google OAuth Login/Signup
 * Verifies Google ID token and creates/logs in user
 */
exports.googleAuth = async (req, res) => {
    try {
        console.log('🔵 Google auth request received');
        const { credential } = req.body;

        if (!credential) {
            console.log('❌ No credential provided');
            return res.status(400).json({ error: 'Google credential is required' });
        }

        console.log('🔍 Verifying Google ID token...');

        // Verify Google ID token
        let ticket, payload;
        try {
            ticket = await client.verifyIdToken({
                idToken: credential,
                audience: '233165440744-vlqrr2se8p1hqbhq6or7jav4oi5982qh.apps.googleusercontent.com',
            });
            payload = ticket.getPayload();
        } catch (verifyError) {
            console.error('❌ Token verification failed:', verifyError.message);
            return res.status(401).json({
                error: 'Google token verification failed',
                details: verifyError.message
            });
        }

        const { sub: googleId, email, name, picture } = payload;
        console.log('✅ Google token verified:', { email, name, googleId });

        // Check if user exists
        console.log('🔍 Checking if user exists...');
        const existingUser = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        let user;
        let isNewUser = false;

        if (existingUser.rows.length > 0) {
            // User exists - log them in
            user = existingUser.rows[0];
            console.log('📝 Existing user found:', user.email);

            // Update Google ID if not set (only if columns exist)
            try {
                await pool.query(
                    'UPDATE users SET google_id = $1 WHERE id = $2',
                    [googleId, user.id]
                );
                console.log('✅ Updated user with Google ID');
            } catch (updateError) {
                // Column might not exist, that's okay
                console.log('⚠️ Could not update google_id (column may not exist):', updateError.message);
            }
        } else {
            // New user - create account
            isNewUser = true;
            console.log('🆕 Creating new user from Google profile');

            const defaultRole = 'vendor';
            // Create a new tenant for Google sign-up (same as standard registration)
            const tenantResult = await pool.query(
                'INSERT INTO tenants (name, email, created_at) VALUES ($1, $2, NOW()) RETURNING id',
                [`${name}'s Organization`, email]
            );
            const defaultTenantId = tenantResult.rows[0].id;

            try {
                // Try with google_id and avatar columns
                const newUserResult = await pool.query(
                    `INSERT INTO users (name, email, google_id, role, tenant_id, created_at)
                     VALUES ($1, $2, $3, $4, $5, NOW())
                     RETURNING *`,
                    [name, email, googleId, defaultRole, defaultTenantId]
                );
                user = newUserResult.rows[0];
                console.log('✅ New user created with google_id:', user.email);
            } catch (insertError) {
                console.log('⚠️ Insert with google_id failed, trying without:', insertError.message);

                // Try without google_id column (fallback)
                try {
                    const newUserResult = await pool.query(
                        `INSERT INTO users (name, email, role, tenant_id, password, created_at)
                         VALUES ($1, $2, $3, $4, $5, NOW())
                         RETURNING *`,
                        [name, email, defaultRole, defaultTenantId, 'google-oauth-user']
                    );
                    user = newUserResult.rows[0];
                    console.log('✅ New user created without google_id:', user.email);
                } catch (fallbackError) {
                    console.error('❌ Failed to create user:', fallbackError.message);
                    throw fallbackError;
                }
            }
        }

        // Ensure vendor profile exists for vendor users (needed for vendor-scoped APIs)
        if (user.role === 'vendor') {
            try {
                const existingVendor = await pool.query(
                    'SELECT id FROM vendors WHERE user_id = $1 AND tenant_id = $2 LIMIT 1',
                    [user.id, user.tenant_id]
                );

                if (existingVendor.rows.length === 0) {
                    const companyName = (user.name || name || 'Vendor').trim();
                    await pool.query(
                        `INSERT INTO vendors (tenant_id, user_id, company_name, contact_person, email)
                         VALUES ($1, $2, $3, $4, $5)`,
                        [user.tenant_id, user.id, companyName, user.name || name || companyName, user.email || email]
                    );
                    console.log('✅ Vendor profile created for Google user:', user.email);
                }
            } catch (vendorCreateError) {
                console.error('❌ Failed to ensure vendor profile for Google user:', vendorCreateError.message);
                return res.status(500).json({
                    error: 'Failed to initialize vendor account',
                    details: vendorCreateError.message
                });
            }
        }

        // Generate JWT token
        console.log('🔐 Generating JWT token...');

        // Get vendor ID if user is a vendor
        let vendorId = null;
        if (user.role === 'vendor') {
            try {
                const vendorResult = await pool.query(
                    'SELECT id FROM vendors WHERE user_id = $1 AND tenant_id = $2',
                    [user.id, user.tenant_id]
                );
                if (vendorResult.rows.length > 0) {
                    vendorId = vendorResult.rows[0].id;
                    console.log('✅ Vendor ID found:', vendorId);
                }
            } catch (vendorError) {
                console.log('⚠️ Could not fetch vendor ID:', vendorError.message);
            }
        }

        const tokenPayload = {
            id: user.id,
            email: user.email,
            role: user.role,
            tenantId: user.tenant_id
        };

        // Add vendorId to JWT if user is a vendor
        if (vendorId) {
            tokenPayload.vendorId = vendorId;
        }

        const token = jwt.sign(
            tokenPayload,
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        console.log('✅ Google authentication successful for:', user.email);

        // Send welcome email on every successful Google auth (non-blocking)
        sendWelcomeEmail({
            toEmail: user.email,
            userName: user.name,
            role: user.role,
            authProvider: 'google',
            isNewAccount: isNewUser
        }).catch(err => {
            console.error('Welcome email notification failed:', err.message);
        });

        // Return user data and token
        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                tenant_id: user.tenant_id,
                avatar: user.avatar || picture,
                isNewUser
            },
            emailSent: true
        });

    } catch (error) {
        console.error('❌ Google OAuth error:', error);
        console.error('Error stack:', error.stack);

        if (error.message && error.message.includes('Token used too late')) {
            return res.status(401).json({ error: 'Google token expired. Please try again.' });
        }

        res.status(500).json({
            error: 'Google authentication failed',
            details: error.message
        });
    }
};
