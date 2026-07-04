const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load env variables
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
// Increase limits to accommodate file metadata and large JSON payloads in tests
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
console.log('📁 Static file serving enabled for /uploads directory');

// Test database connection (import to initialize)
const pool = require('./src/config/db');

// Import routes
const authRoute = require('./routes/authRoute');
const tenantRoute = require('./routes/tenantRoute');
const vendorRoute = require('./routes/vendorRoute');
const userRoute = require('./routes/userRoute');
const roleRoute = require('./routes/roleRoute');
const adminNotificationRoute = require('./routes/adminNotificationRoute');
const reportScheduleRoute = require('./routes/reportScheduleRoute');
const rfqRoute = require('./routes/rfqRoute');
const bidRoute = require('./routes/bidRoute');
const contractRoute = require('./routes/contractRoute');
const dashboardRoute = require('./routes/dashboardRoute');
const adminRoute = require('./routes/adminRoute');
const invoiceMatchingRoute = require('./src/routes/invoiceMatching');

console.log('📋 Loading API routes...');

// Use routes
app.use('/api/auth', authRoute);
console.log('  ✓ Auth routes loaded');

app.use('/api/tenants', tenantRoute);
console.log('  ✓ Tenant routes loaded');

app.use('/api/vendors', vendorRoute);
console.log('  ✓ Vendor routes loaded');

app.use('/api/users', userRoute);
console.log('  ✓ User routes loaded');

app.use('/api/roles', roleRoute);
console.log('  ✓ Role routes loaded');

app.use('/api/rfqs', rfqRoute);
console.log('  ✓ RFQ routes loaded');

app.use('/api/bids', bidRoute);
console.log('  ✓ Bid routes loaded');

app.use('/api/contracts', contractRoute);
console.log('  ✓ Contract routes loaded');

app.use('/api/dashboard', dashboardRoute);
console.log('  ✓ Dashboard routes loaded');

app.use('/api/admin', adminRoute);
console.log('  ✓ Admin routes loaded');

const { perfRouter } = require('./routes/dashboardRoute');
app.use('/api/vendor-performance', perfRouter);
console.log('  ✓ Vendor Performance routes loaded');

app.use('/api/invoice-matching', invoiceMatchingRoute);
console.log('  ✓ Invoice Matching routes loaded (Gemini Vision OCR)');

const vendorInvoiceRoute = require('./src/routes/vendorInvoices');
app.use('/api/vendor-invoices', vendorInvoiceRoute);
console.log('  ✓ Vendor Invoice routes loaded');

const vendorComparisonRoute = require('./routes/vendorComparisonRoute');
app.use('/api/vendor-comparison', vendorComparisonRoute);
console.log('  ✓ Vendor Comparison routes loaded (CSV parser + Groq AI)');

const analyticsRoute = require('./routes/analyticsRoute');
app.use('/api/analytics', analyticsRoute);
console.log('  ✓ Analytics routes loaded (Spend Analysis AI)');

const poRoute = require('./routes/poRoute');
app.use('/api/pos', poRoute);
console.log('  ✓ Purchase Order routes loaded (PO creation + history)');

const auditRoute = require('./routes/auditRoute');
app.use('/api/audit-logs', auditRoute);
console.log('  ✓ Audit Log routes loaded');

const notificationRoute = require('./routes/notificationRoute');
app.use('/api/notifications', notificationRoute);
console.log('  ✓ Notification routes loaded');

app.use('/api/admin/notifications', adminNotificationRoute);
console.log('  ✓ Admin Notification routes loaded');

app.use('/api/reports', reportScheduleRoute);
console.log('  ✓ Report Schedule routes loaded');

const vendorProfileRoute = require('./routes/vendorProfileRoute');
app.use('/api/vendor-profile', vendorProfileRoute);
console.log('  ✓ Vendor Profile routes loaded');

const chatbotRoute = require('./routes/chatbotRoute');
app.use('/api/chatbot', chatbotRoute);
console.log('  ✓ AI Chatbot routes loaded (Gemini-powered Help Desk)');

const createForgotPasswordRouter = require('./routes/forgotPasswordRoute');
app.use('/api/auth/forgot-password', createForgotPasswordRouter());
app.use('/api/vendor/forgot-password', createForgotPasswordRouter('vendor'));
app.use('/api/procurement-officer/forgot-password', createForgotPasswordRouter('procurement-officer'));
console.log('  ✓ Forgot Password routes loaded (vendor + procurement officer)');

console.log('✅ All routes loaded successfully!\n');

// Default route
app.get('/', (req, res) => {
    res.send("ProcureSense AI Backend Running...");
});

// ─── Global JSON error handler ─────────────────────────────────────────────────
// Prevents Express default HTML error pages from breaking frontend JSON parsing
app.use((err, req, res, next) => {
    console.error('\u274c Unhandled error:', err && err.message ? err.message : err);
    if (err && err.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Payload too large' });
    }
    res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🚀 ProcureSense AI Backend Server Started!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📍 Server running on: http://localhost:${PORT}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`⏰ Started at: ${new Date().toLocaleString()}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use! Kill the existing process and try again.`);
    } else {
        console.error('❌ Server error:', err.message);
    }
    process.exit(1);
});
