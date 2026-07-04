const nodemailer = require('nodemailer');

/**
 * Email Service for sending login notifications
 * Uses Gmail SMTP with app-specific password
 */

// Create transporter with Gmail SMTP
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

/**
 * Send welcome email after sign-up or social login.
 * @param {Object} params
 * @param {string} params.toEmail
 * @param {string} params.userName
 * @param {string} [params.role]
 * @param {string} [params.authProvider]
 * @param {boolean} [params.isNewAccount]
 * @returns {Promise<boolean>}
 */
const sendWelcomeEmail = async ({
    toEmail,
    userName,
    role = 'user',
    authProvider = 'email-password',
    isNewAccount = true
}) => {
    try {
        const loginTime = new Date().toLocaleString('en-US', {
            dateStyle: 'full',
            timeStyle: 'long'
        });

        const normalizedRole = String(role || 'user').replace(/_/g, ' ');
        const providerLabel = authProvider === 'google' ? 'Google' : 'Email + Password';
        const heading = isNewAccount ? 'Welcome to ProcureSense AI!' : 'Welcome back to ProcureSense AI!';
        const subText = isNewAccount
            ? 'Your account is ready. You can now manage RFQs, bids, invoices, contracts and vendor workflows.'
            : 'Your Google sign-in was successful. You can continue managing your procurement tasks securely.';

        const mailOptions = {
            from: `"ProcureSense AI" <${process.env.EMAIL_USER}>`,
            to: toEmail,
            subject: 'Welcome to ProcureSense AI',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 20px;
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 30px;
                            text-align: center;
                            border-radius: 10px 10px 0 0;
                        }
                        .content {
                            background: #f9f9f9;
                            padding: 30px;
                            border-radius: 0 0 10px 10px;
                        }
                        .welcome-text {
                            font-size: 24px;
                            font-weight: bold;
                            margin-bottom: 10px;
                        }
                        .info-box {
                            background: white;
                            padding: 15px;
                            border-left: 4px solid #667eea;
                            margin: 20px 0;
                        }
                        .security-notice {
                            background: #fff3cd;
                            border-left: 4px solid #ffc107;
                            padding: 15px;
                            margin-top: 20px;
                        }
                        .footer {
                            text-align: center;
                            margin-top: 20px;
                            color: #666;
                            font-size: 12px;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1 style="margin: 0;">ProcureSense AI</h1>
                        </div>
                        <div class="content">
                            <div class="welcome-text">${heading}</div>
                            <p>Hello ${userName || 'User'},</p>
                            <p>${subText}</p>
                            
                            <div class="info-box">
                                <strong>Account Details:</strong><br>
                                📧 Email: ${toEmail}<br>
                                🧩 Role: ${normalizedRole}<br>
                                🔐 Sign-in Method: ${providerLabel}<br>
                                🕐 Time: ${loginTime}<br>
                                ✅ Account Status: Active
                            </div>

                            <div class="info-box">
                                <strong>What you can do in ProcureSense AI:</strong><br>
                                • Review and respond to RFQs<br>
                                • Submit and track bids/quotations<br>
                                • Upload invoices and monitor approvals<br>
                                • Follow contract updates and renewal status
                            </div>

                            <div class="security-notice">
                                <strong>⚠️ Security Notice:</strong><br>
                                If this wasn't you, please secure your account immediately by resetting your password.
                            </div>

                            <p>Thank you for choosing ProcureSense AI for your procurement needs.</p>
                            
                            <div class="footer">
                                <p>This is an automated message. Please do not reply to this email.</p>
                                <p>&copy; ${new Date().getFullYear()} ProcureSense AI. All rights reserved.</p>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Welcome email sent to:', toEmail);
        console.log('📧 Message ID:', info.messageId);
        return true;

    } catch (error) {
        console.error('⚠️ Failed to send welcome email:', error.message);
        // Do not block auth flow if email delivery fails
        return false;
    }
};

/**
 * Backward-compatible wrapper used by older code paths.
 */
const sendLoginNotification = async (userEmail, userName) => {
    return sendWelcomeEmail({
        toEmail: userEmail,
        userName,
        authProvider: 'email-password',
        isNewAccount: false
    });
};

const sendPasswordResetOtpEmail = async ({ toEmail, userName, otp, portal, expiryMinutes = 10 }) => {
    try {
        const portalLabel = portal === 'procurement-officer' ? 'Procurement Officer Portal' : 'Vendor Portal';

        const mailOptions = {
            from: `"ProcureSense AI Security" <${process.env.EMAIL_USER}>`,
            to: toEmail,
            subject: `${portalLabel} Password Reset Verification Code`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                    <style>
                        body {
                            margin: 0;
                            padding: 0;
                            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                            background: #0a0a0a;
                            color: #f5f5f5;
                        }
                        .wrapper {
                            width: 100%;
                            background: #0a0a0a;
                            padding: 24px;
                            box-sizing: border-box;
                        }
                        .card {
                            max-width: 620px;
                            margin: 0 auto;
                            background: linear-gradient(145deg, #101010, #161616);
                            border: 1px solid #2a2a2a;
                            border-radius: 16px;
                            overflow: hidden;
                        }
                        .header {
                            padding: 24px;
                            background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
                            border-bottom: 1px solid #2d3748;
                        }
                        .header h1 {
                            margin: 0;
                            font-size: 20px;
                            font-weight: 700;
                            color: #ffffff;
                        }
                        .header p {
                            margin: 8px 0 0;
                            color: #d1d5db;
                            font-size: 14px;
                        }
                        .content {
                            padding: 24px;
                        }
                        .otp-box {
                            margin: 20px 0;
                            text-align: center;
                            padding: 18px;
                            border-radius: 12px;
                            background: #0b1220;
                            border: 1px solid #1f2937;
                        }
                        .otp-value {
                            display: inline-block;
                            letter-spacing: 8px;
                            font-size: 34px;
                            font-weight: 700;
                            color: #f9fafb;
                        }
                        .muted {
                            color: #9ca3af;
                            font-size: 13px;
                        }
                        .warning {
                            margin-top: 16px;
                            padding: 12px;
                            border-radius: 10px;
                            background: #2b1b1b;
                            border: 1px solid #7f1d1d;
                            color: #fecaca;
                            font-size: 13px;
                        }
                        .footer {
                            margin-top: 16px;
                            font-size: 12px;
                            color: #6b7280;
                            text-align: center;
                        }
                    </style>
                </head>
                <body>
                    <div class="wrapper">
                        <div class="card">
                            <div class="header">
                                <h1>ProcureSense AI Security Verification</h1>
                                <p>${portalLabel} Password Recovery</p>
                            </div>
                            <div class="content">
                                <p>Hello ${userName || 'User'},</p>
                                <p>We received a request to reset your password. Use the verification code below to continue.</p>

                                <div class="otp-box">
                                    <div class="otp-value">${otp}</div>
                                </div>

                                <p class="muted">This code expires in <strong>${expiryMinutes} minutes</strong>. It can be used only once.</p>

                                <div class="warning">
                                    If you did not request this reset, please ignore this email and secure your account.
                                </div>

                                <div class="footer">
                                    <p>This is an automated security email from ProcureSense AI.</p>
                                    <p>&copy; ${new Date().getFullYear()} ProcureSense AI. All rights reserved.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Password reset OTP email sent to:', toEmail);
        console.log('📧 Message ID:', info.messageId);
        return true;
    } catch (error) {
        console.error('⚠️ Failed to send OTP email:', error.message);
        throw error;
    }
};

module.exports = {
    sendWelcomeEmail,
    sendLoginNotification,
    sendPasswordResetOtpEmail
};
