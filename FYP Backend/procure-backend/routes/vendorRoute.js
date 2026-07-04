const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const pool = require('../src/config/db');
const { logAudit } = require('../src/controllers/auditController');

const ensureVendorSchema = async () => {
    await pool.query('ALTER TABLE vendors ADD COLUMN IF NOT EXISTS risk_level VARCHAR(20)');
    await pool.query('ALTER TABLE vendors ADD COLUMN IF NOT EXISTS risk_score NUMERIC');
    await pool.query('ALTER TABLE vendors ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE');
};

// All routes require authentication
router.use(auth);

// Create vendor
router.post('/', authorize('admin', 'procurement_officer'), async (req, res) => {
    try {
        await ensureVendorSchema();
        const { userId, companyName, contactPerson, email, phone, address, taxId } = req.body;
        const { tenantId } = req.user;

        if (!companyName || !email) {
            return res.status(400).json({ error: 'Company name and email are required' });
        }

        const result = await pool.query(
            `INSERT INTO vendors (tenant_id, user_id, company_name, contact_person, email, phone, address, tax_id) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [tenantId, userId, companyName, contactPerson, email, phone, address, taxId]
        );

        res.status(201).json({ 
            message: 'Vendor created successfully', 
            vendor: result.rows[0] 
        });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(400).json({ error: 'Vendor with this email already exists' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Get all vendors (tenant-specific)
router.get('/', async (req, res) => {
    try {
        await ensureVendorSchema();
        const { tenantId } = req.user;
        const { status } = req.query;

        let query = `
            SELECT
                *,
                COALESCE(risk_level, 'Medium') AS risk_level,
                COALESCE(risk_score, 50) AS risk_score,
                COALESCE(is_active, status = 'Approved') AS is_active
            FROM vendors
            WHERE tenant_id = $1
        `;
        const params = [tenantId];

        if (status) {
            query += ' AND status = $2';
            params.push(status);
        }

        query += ' ORDER BY created_at DESC';

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get vendors with aggregated metrics for comparison
router.get('/comparison-data', async (req, res) => {
    try {
        await ensureVendorSchema();
        const { tenantId } = req.user;

        const vendors = await pool.query(
            'SELECT id, company_name, contact_person, email FROM vendors WHERE tenant_id = $1 ORDER BY company_name',
            [tenantId]
        );

        const result = {};
        for (const v of vendors.rows) {
            const name = v.company_name || `Vendor #${v.id}`;

            const bidStats = await pool.query(
                `SELECT COUNT(*) as total,
                    SUM(CASE WHEN LOWER(status) IN ('approved','awarded','accepted') THEN 1 ELSE 0 END) as awarded,
                    AVG(delivery_time) as avg_delivery,
                    SUM(COALESCE(total_amount, amount, 0)) as total_spend
                 FROM bids WHERE vendor_id = $1`,
                [v.id]
            );

            const invStats = await pool.query(
                `SELECT COUNT(*) as total,
                    SUM(CASE WHEN LOWER(status) IN ('approved','paid') THEN 1 ELSE 0 END) as approved
                 FROM vendor_invoices WHERE vendor_id = $1`,
                [v.id]
            );

            let contractCompliance = 90;
            try {
                const cStats = await pool.query(
                    `SELECT COUNT(*) as total,
                        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active
                     FROM contracts WHERE vendor_id = $1 OR (tenant_id = $2 AND LOWER(vendor_name) = LOWER($3))`,
                    [v.id, tenantId, name]
                );
                const ct = parseInt(cStats.rows[0].total);
                const ca = parseInt(cStats.rows[0].active) || 0;
                if (ct > 0) contractCompliance = Math.round((ca / ct) * 100);
            } catch { /* contracts table may not exist */ }

            const totalBids = parseInt(bidStats.rows[0].total);
            const awardedBids = parseInt(bidStats.rows[0].awarded) || 0;
            const avgDelivery = parseFloat(bidStats.rows[0].avg_delivery) || 5;
            const totalSpend = parseFloat(bidStats.rows[0].total_spend) || 0;
            const totalInv = parseInt(invStats.rows[0].total);
            const approvedInv = parseInt(invStats.rows[0].approved) || 0;

            const onTime = totalBids > 0 ? Math.round((awardedBids / totalBids) * 100) : 50;
            const quality = totalInv > 0 ? Math.round((approvedInv / totalInv) * 100) : 50;
            const invoiceAccuracy = totalInv > 0 ? Math.round((approvedInv / totalInv) * 100) : 85;
            const risk = 100 - Math.round((onTime * 0.4 + quality * 0.3 + contractCompliance * 0.3));
            const avgPrice = totalSpend > 0 && totalBids > 0 ? Math.round(totalSpend / totalBids) : 100;

            result[name] = {
                vendorId: v.id,
                price: avgPrice,
                delivery: Math.round(avgDelivery * 10) / 10,
                onTime,
                quality,
                risk: Math.max(5, Math.min(95, risk)),
                invoiceAccuracy,
                contractCompliance,
                totalSpend: Math.round(totalSpend),
            };
        }

        res.json(result);
    } catch (err) {
        console.error('Error fetching vendor comparison data:', err);
        res.status(500).json({ error: err.message });
    }
});

// Get vendor by ID
router.get('/:id', async (req, res) => {
    try {
        await ensureVendorSchema();
        const { id } = req.params;
        const { tenantId } = req.user;

        const result = await pool.query(
            'SELECT * FROM vendors WHERE id = $1 AND tenant_id = $2',
            [id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update vendor
router.put('/:id', authorize('admin', 'procurement_officer'), async (req, res) => {
    try {
        await ensureVendorSchema();
        const { id } = req.params;
        const { companyName, contactPerson, email, phone, address, taxId, status, performanceScore, risk_level, risk_score, is_active } = req.body;
        const { tenantId } = req.user;

        // Build update query dynamically
        const updates = [];
        const params = [];
        let paramCount = 1;

        if (companyName) {
            updates.push(`company_name = $${paramCount++}`);
            params.push(companyName);
        }
        if (contactPerson) {
            updates.push(`contact_person = $${paramCount++}`);
            params.push(contactPerson);
        }
        if (email) {
            updates.push(`email = $${paramCount++}`);
            params.push(email);
        }
        if (phone) {
            updates.push(`phone = $${paramCount++}`);
            params.push(phone);
        }
        if (address) {
            updates.push(`address = $${paramCount++}`);
            params.push(address);
        }
        if (taxId) {
            updates.push(`tax_id = $${paramCount++}`);
            params.push(taxId);
        }
        if (status) {
            updates.push(`status = $${paramCount++}`);
            params.push(status);
        }
        if (performanceScore !== undefined) {
            updates.push(`performance_score = $${paramCount++}`);
            params.push(performanceScore);
        }
        if (risk_level !== undefined) {
            updates.push(`risk_level = $${paramCount++}`);
            params.push(risk_level);
        }
        if (risk_score !== undefined) {
            updates.push(`risk_score = $${paramCount++}`);
            params.push(risk_score);
        }
        if (is_active !== undefined) {
            updates.push(`is_active = $${paramCount++}`);
            params.push(is_active);
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        params.push(id, tenantId);

        const query = `
            UPDATE vendors 
            SET ${updates.join(', ')}
            WHERE id = $${paramCount++} AND tenant_id = $${paramCount}
            RETURNING *
        `;

        const result = await pool.query(query, params);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }

        res.json({ 
            message: 'Vendor updated successfully', 
            vendor: result.rows[0] 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete vendor
router.delete('/:id', authorize('admin'), async (req, res) => {
    try {
        await ensureVendorSchema();
        const { id } = req.params;
        const { tenantId } = req.user;

        const invoiceRefResult = await pool.query(
            'SELECT COUNT(*)::int AS ref_count FROM vendor_invoices WHERE vendor_id = $1',
            [id]
        );

        if ((invoiceRefResult.rows[0]?.ref_count || 0) > 0) {
            return res.status(409).json({
                error: 'Cannot delete vendor with invoice history. Use deactivate/suspend instead.'
            });
        }

        const result = await pool.query(
            'DELETE FROM vendors WHERE id = $1 AND tenant_id = $2 RETURNING *',
            [id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }

        res.json({ message: 'Vendor deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update vendor active status
router.patch('/:id/status', authorize('admin', 'procurement_officer'), async (req, res) => {
    try {
        await ensureVendorSchema();
        const { id } = req.params;
        const { tenantId, id: userId, role, email } = req.user;
        const { is_active } = req.body;

        if (typeof is_active !== 'boolean') {
            return res.status(400).json({ error: 'is_active boolean is required' });
        }

        const statusValue = is_active ? 'approved' : 'suspended';

        // Fetch old state for before/after audit trail
        const oldRow = await pool.query(
            `SELECT status, is_active FROM vendors WHERE id = $1 AND tenant_id = $2`,
            [id, tenantId]
        );
        const oldStatus = oldRow.rows[0]?.status || 'unknown';
        const oldActive = oldRow.rows[0]?.is_active;

        const result = await pool.query(
            `UPDATE vendors
             SET is_active = $1, status = $2
             WHERE id = $3 AND tenant_id = $4
             RETURNING *`,
            [is_active, statusValue, id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }

        const updatedVendor = result.rows[0];
        logAudit({
            tenantId,
            userId,
            userName: email,
            userRole: role,
            action: 'UPDATE',
            module: 'Vendors',
            details: `Vendor ${updatedVendor.company_name || updatedVendor.id} status changed from ${oldStatus} to ${statusValue}`,
            severity: 'info',
            entityType: 'vendor',
            entityId: String(updatedVendor.id),
            ipAddress: req.ip,
            metadata: {
                old_value: { status: oldStatus, is_active: oldActive },
                new_value: { status: statusValue, is_active: !!is_active }
            }
        });

        res.json({ vendor: updatedVendor, message: 'Vendor status updated successfully' });
    } catch (err) {
        console.error('Vendor status update failed:', err.message);
        res.status(500).json({ error: 'Failed to update vendor status' });
    }
});

module.exports = router;
