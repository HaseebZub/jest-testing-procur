const pool = require('../config/db');
const { logAudit } = require('./auditController');
const { createNotification, notifyAdmins, notifyVendorUser } = require('./notificationController');

// ─── Run migration on startup (idempotent) ────────────────────────────────────
// The purchase_orders table may already exist with an older schema.
// We use ALTER TABLE … ADD COLUMN IF NOT EXISTS to patch missing columns.
const runMigration = async () => {
    try {
        // 1. Create table if it doesn't exist at all (fresh install)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS purchase_orders (
                id SERIAL PRIMARY KEY,
                po_number VARCHAR(50) NOT NULL UNIQUE,
                tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
                created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                vendor_name VARCHAR(255),
                vendor_id INTEGER,
                rfq_id VARCHAR(100),
                bid_id INTEGER,
                department VARCHAR(100) DEFAULT 'IT',
                subtotal DECIMAL(18, 2) NOT NULL DEFAULT 0,
                tax DECIMAL(18, 2) NOT NULL DEFAULT 0,
                total_amount DECIMAL(18, 2) NOT NULL DEFAULT 0,
                currency VARCHAR(10) DEFAULT 'USD',
                payment_terms VARCHAR(50) DEFAULT 'Net 30',
                delivery_date DATE,
                delivery_status VARCHAR(50),
                items JSONB NOT NULL DEFAULT '[]',
                notes TEXT,
                justification TEXT,
                ai_reference TEXT,
                ai_score DECIMAL(5, 2),
                contract_reference VARCHAR(100),
                status VARCHAR(50) DEFAULT 'pending',
                budget_override BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 2. Patch existing table — add any missing columns (safe, idempotent)
        const patches = [
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS vendor_name VARCHAR(255)`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS department VARCHAR(100) DEFAULT 'IT'`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS subtotal DECIMAL(18,2) DEFAULT 0`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS tax DECIMAL(18,2) DEFAULT 0`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS justification TEXT`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS ai_reference TEXT`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS ai_score DECIMAL(5,2)`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS budget_override BOOLEAN DEFAULT FALSE`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS vendor_id INTEGER`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS bid_id INTEGER`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS delivery_status VARCHAR(50)`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS contract_reference VARCHAR(100)`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS notes TEXT`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS rejection_note TEXT`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS reviewed_by INTEGER`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS vendor_response VARCHAR(30)`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS vendor_response_note TEXT`,
            `ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS vendor_response_at TIMESTAMP`,
        ];
        for (const sql of patches) {
            await pool.query(sql);
        }

        await pool.query(`CREATE INDEX IF NOT EXISTS idx_po_tenant ON purchase_orders(tenant_id)`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_po_user   ON purchase_orders(created_by)`);
        console.log('✅ purchase_orders table ready (all columns verified)');
    } catch (err) {
        console.error('❌ PO migration error:', err.message);
    }
};
runMigration();

// ─── POST /api/pos ─────────────────────────────────────────────────────────────
exports.createPO = async (req, res) => {
    try {
        const { id: userId, tenantId, role } = req.user;

        // Only procurement officers and admins can create POs
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can create purchase orders' });
        }

        const {
            poNumber, vendorName, rfqId, department,
            subtotal, tax, totalAmount, currency,
            paymentTerms, deliveryDate,
            items, notes, justification, aiReference, aiScore,
            budgetOverride
        } = req.body;

        // Validate required fields
        if (!poNumber || !vendorName || !totalAmount || !items) {
            return res.status(400).json({ error: 'poNumber, vendorName, totalAmount, and items are required' });
        }

        // rfq_id is an INTEGER FK — reject any non-numeric string (e.g. "RFQ-2024-001")
        const rfqIdSafe = rfqId && /^\d+$/.test(String(rfqId)) ? parseInt(rfqId) : null;

        // Resolve vendor_id from vendorName so vendors can see their POs
        let resolvedVendorId = null;
        try {
            const vLookup = await pool.query(
                `SELECT id FROM vendors WHERE tenant_id = $1 AND LOWER(company_name) = LOWER($2)`,
                [tenantId, vendorName]
            );
            if (vLookup.rows.length > 0) resolvedVendorId = vLookup.rows[0].id;
        } catch { /* skip if vendors table issue */ }

        const result = await pool.query(
            `INSERT INTO purchase_orders
                (po_number, tenant_id, created_by, vendor_name, vendor_id, rfq_id, department,
                 subtotal, tax, total_amount, currency, payment_terms, delivery_date,
                 items, notes, justification, ai_reference, ai_score, status, budget_override)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,'pending',$19)
             RETURNING *`,
            [
                poNumber, tenantId, userId, vendorName, resolvedVendorId, rfqIdSafe, department || 'IT',
                subtotal || 0, tax || 0, totalAmount, currency || 'USD',
                paymentTerms || 'Net 30', deliveryDate || null,
                JSON.stringify(items), notes || null, justification || null,
                aiReference || null, aiScore ? parseFloat(aiScore) : null,
                budgetOverride || false
            ]
        );

        const po = result.rows[0];
        console.log(`[PO] Created PO ${poNumber} | User: ${req.user.email} | Vendor: ${vendorName} | Total: ${totalAmount}`);

        // ── Audit log ──
        logAudit({
            tenantId, userId, userName: req.user.email, userRole: role,
            action: 'CREATE', module: 'Purchase Orders',
            details: `Created PO ${poNumber} for ${vendorName} — $${totalAmount}`,
            severity: budgetOverride ? 'warning' : 'info',
            entityType: 'purchase_order', entityId: String(po.id),
            ipAddress: req.ip
        });

        // ── Notify admins ──
        notifyAdmins({
            tenantId,
            type: budgetOverride ? 'warning' : 'info',
            title: `New PO: ${poNumber}`,
            message: `${req.user.email} created PO ${poNumber} for ${vendorName} ($${totalAmount})${budgetOverride ? ' — BUDGET OVERRIDE' : ''}`,
            entityType: 'purchase_order', entityId: String(po.id)
        });

        res.status(201).json({ message: 'Purchase order created successfully', po });
    } catch (err) {
        // Duplicate PO number
        if (err.code === '23505') {
            return res.status(409).json({ error: 'A PO with this number already exists. Please refresh and try again.' });
        }
        console.error('❌ PO creation error:', err.message);
        res.status(500).json({ error: err.message || 'Failed to create purchase order' });
    }
};

// ─── GET /api/pos ──────────────────────────────────────────────────────────────
exports.getPOs = async (req, res) => {
    try {
        const { id: userId, tenantId, role, vendorId } = req.user;
        const { status, limit = 50 } = req.query;

        let query, params;

        if (role === 'admin') {
            // Admin sees ALL POs for the tenant
            query = `
                SELECT po.*, u.name AS created_by_name, u.email AS created_by_email,
                       r.name AS reviewed_by_name
                FROM purchase_orders po
                LEFT JOIN users u ON po.created_by = u.id
                LEFT JOIN users r ON po.reviewed_by = r.id
                WHERE po.tenant_id = $1
                ${status ? `AND po.status = $2` : ''}
                ORDER BY po.created_at DESC
                LIMIT ${parseInt(limit)}
            `;
            params = status ? [tenantId, status] : [tenantId];

        } else if (role === 'vendor') {
            // Vendor sees ONLY approved POs matched by vendor_id OR vendor_name
            query = `
                SELECT po.*, u.name AS created_by_name
                FROM purchase_orders po
                LEFT JOIN users u ON po.created_by = u.id
                LEFT JOIN vendors v ON v.id = $1 AND v.tenant_id = po.tenant_id
                WHERE po.tenant_id = $2
                  AND po.status = 'approved'
                  AND (
                    po.vendor_id = $1
                    OR LOWER(po.vendor_name) = LOWER((SELECT company_name FROM vendors WHERE id = $1 LIMIT 1))
                  )
                ORDER BY po.created_at DESC
                LIMIT ${parseInt(limit)}
            `;
            params = [vendorId, tenantId];

        } else {
            // Procurement officer sees only their own POs (all statuses)
            query = `
                SELECT po.*, u.name AS created_by_name, u.email AS created_by_email,
                       r.name AS reviewed_by_name
                FROM purchase_orders po
                LEFT JOIN users u ON po.created_by = u.id
                LEFT JOIN users r ON po.reviewed_by = r.id
                WHERE po.tenant_id = $1 AND po.created_by = $2
                ${status ? `AND po.status = $3` : ''}
                ORDER BY po.created_at DESC
                LIMIT ${parseInt(limit)}
            `;
            params = status ? [tenantId, userId, status] : [tenantId, userId];
        }

        const result = await pool.query(query, params);
        res.json({ pos: result.rows, count: result.rows.length });
    } catch (err) {
        console.error('❌ GET POs error:', err.message);
        res.status(500).json({ error: err.message || 'Failed to fetch purchase orders' });
    }
};

// ─── GET /api/pos/:id ──────────────────────────────────────────────────────────
exports.getPOById = async (req, res) => {
    try {
        const { id: userId, tenantId, role } = req.user;
        const { id } = req.params;

        const result = await pool.query(
            `SELECT po.*, u.name AS created_by_name
             FROM purchase_orders po
             LEFT JOIN users u ON po.created_by = u.id
             WHERE po.id = $1 AND po.tenant_id = $2
               ${role !== 'admin' ? 'AND po.created_by = $3' : ''}`,
            role !== 'admin' ? [id, tenantId, userId] : [id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Purchase order not found' });
        }
        res.json({ po: result.rows[0] });
    } catch (err) {
        console.error('❌ GET PO by ID error:', err.message);
        res.status(500).json({ error: err.message });
    }
};

// ─── PATCH /api/pos/:id/status (admin only) ────────────────────────────────────
exports.updatePOStatus = async (req, res) => {
    try {
        const { role, tenantId, id: adminId } = req.user;
        if (role?.toLowerCase?.().trim?.() !== 'admin') {
            return res.status(403).json({ error: 'Only admins can approve/reject POs' });
        }

        const { id } = req.params;
        const { status, rejectionNote } = req.body;

        if (!['approved', 'rejected', 'pending'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status. Use: pending, approved, rejected' });
        }

        if (status === 'rejected' && !rejectionNote) {
            return res.status(400).json({ error: 'A rejection note is required when rejecting a PO' });
        }

        const result = await pool.query(
            `UPDATE purchase_orders
             SET status = $1,
                 rejection_note = $2,
                 reviewed_by = $3,
                 reviewed_at = NOW(),
                 updated_at = NOW()
             WHERE id = $4 AND tenant_id = $5
             RETURNING *`,
            [status, status === 'rejected' ? (rejectionNote || null) : null, adminId, id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Purchase order not found' });
        }

        const po = result.rows[0];

        // ── Audit log ──
        logAudit({
            tenantId, userId: adminId, userName: req.user.email, userRole: 'admin',
            action: status === 'approved' ? 'APPROVE' : 'REJECT',
            module: 'Purchase Orders',
            details: `PO ${po.po_number} ${status}${status === 'rejected' ? ` — ${rejectionNote}` : ''}`,
            severity: status === 'rejected' ? 'warning' : 'success',
            entityType: 'purchase_order', entityId: String(po.id),
            ipAddress: req.ip
        });

        // ── Notify the PO creator ──
        createNotification({
            tenantId,
            userId: po.created_by,
            type: status === 'approved' ? 'success' : 'critical',
            title: `PO ${po.po_number} ${status.charAt(0).toUpperCase() + status.slice(1)}`,
            message: status === 'approved'
                ? `Your purchase order ${po.po_number} has been approved.`
                : `Your purchase order ${po.po_number} was rejected: ${rejectionNote}`,
            entityType: 'purchase_order', entityId: String(po.id)
        });

        // Notify vendor only when PO is approved (as requested flow)
        if (status === 'approved' && po.vendor_id) {
            notifyVendorUser({
                pool,
                tenantId,
                vendorId: po.vendor_id,
                type: 'success',
                title: `Purchase Order Issued: ${po.po_number}`,
                message: `A new approved purchase order ${po.po_number} worth ${po.currency || 'USD'} ${po.total_amount} has been issued to your company.`,
                entityType: 'purchase_order', entityId: String(po.id)
            });
        }

        res.json({ message: `PO ${status} successfully`, po });
    } catch (err) {
        console.error('❌ Update PO status error:', err.message);
        res.status(500).json({ error: err.message });
    }
};

// ─── PATCH /api/pos/:id/respond (vendor only) ─────────────────────────────────
exports.respondToPO = async (req, res) => {
    try {
        const { role, tenantId, vendorId, id: userId } = req.user;
        if (role !== 'vendor') {
            return res.status(403).json({ error: 'Only vendors can respond to purchase orders' });
        }

        const { id } = req.params;
        const { response, note } = req.body;
        const normalized = (response || '').toLowerCase();
        if (!['in_progress', 'completed'].includes(normalized)) {
            return res.status(400).json({ error: 'Invalid response. Use in_progress or completed' });
        }

        const result = await pool.query(
            `UPDATE purchase_orders po
             SET vendor_response = $1,
                 vendor_response_note = $2,
                 delivery_status = CASE WHEN $1 = 'completed' THEN 'Delivered' ELSE COALESCE(po.delivery_status, 'Pending') END,
                 vendor_response_at = NOW(),
                 updated_at = NOW()
             WHERE po.id = $3
               AND po.tenant_id = $4
               AND po.status = 'approved'
               AND (
                    po.vendor_id = $5
                    OR LOWER(po.vendor_name) = LOWER((SELECT company_name FROM vendors WHERE id = $5 LIMIT 1))
               )
             RETURNING *`,
            [normalized, note || null, id, tenantId, vendorId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Purchase order not found for this vendor or not approved yet' });
        }

        const po = result.rows[0];

        logAudit({
            tenantId,
            userId,
            userName: req.user.email,
            userRole: role,
            action: 'UPDATE',
            module: 'Purchase Orders',
            details: `Vendor responded to PO ${po.po_number}: ${normalized}${note ? ` — ${note}` : ''}`,
            severity: normalized === 'completed' ? 'success' : 'info',
            entityType: 'purchase_order',
            entityId: String(po.id),
            ipAddress: req.ip
        });

        createNotification({
            tenantId,
            userId: po.created_by,
            type: normalized === 'completed' ? 'success' : 'info',
            title: `Vendor Response: ${po.po_number}`,
            message: normalized === 'completed'
                ? `Vendor ${po.vendor_name || 'assigned vendor'} marked PO ${po.po_number} as done/completed.`
                : `Vendor ${po.vendor_name || 'assigned vendor'} marked PO ${po.po_number} as ${normalized.replace('_', ' ')}`,
            entityType: 'purchase_order',
            entityId: String(po.id)
        });

        res.json({ message: 'PO response saved successfully', po });
    } catch (err) {
        console.error('❌ Vendor PO response error:', err.message);
        res.status(500).json({ error: err.message || 'Failed to save PO response' });
    }
};
