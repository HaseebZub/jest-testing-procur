/**
 * =====================================================
 * VENDOR INVOICE CONTROLLER
 * Handles vendor invoice submission and retrieval
 * =====================================================
 */

const pool = require('../config/db');
const path = require('path');
const fs = require('fs').promises;

let _migrated = false;
async function ensureTenantColumn() {
    if (_migrated) return;
    try {
        await pool.query(`ALTER TABLE vendor_invoices ADD COLUMN IF NOT EXISTS tenant_id INTEGER`);
        await pool.query(`
            UPDATE vendor_invoices vi SET tenant_id = v.tenant_id
            FROM vendors v WHERE vi.vendor_id = v.id AND vi.tenant_id IS NULL
        `);
        await pool.query(`
            UPDATE vendor_invoices vi SET tenant_id = u.tenant_id
            FROM users u WHERE vi.vendor_id = u.id AND vi.tenant_id IS NULL
        `);
    } catch (e) { /* column may already exist */ }
    _migrated = true;
}

class VendorInvoiceController {

    async submitInvoice(req, res) {
        await ensureTenantColumn();
        const client = await pool.connect();

        try {
            const { invoice_number, po_number, amount, currency, notes } = req.body;

            const tenantId = req.user.tenantId;
            const vendorQuery = await client.query(
                'SELECT id FROM vendors WHERE user_id = $1 AND tenant_id = $2',
                [req.user.id, tenantId]
            );

            if (vendorQuery.rows.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: 'User is not associated with a vendor account'
                });
            }

            const vendorId = vendorQuery.rows[0].id;

            // Validate file upload
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Invoice file is required'
                });
            }

            // Validate required fields
            if (!invoice_number || !amount) {
                return res.status(400).json({
                    success: false,
                    message: 'Invoice number and amount are required'
                });
            }

            const duplicateCheck = await client.query(
                'SELECT id FROM vendor_invoices WHERE vendor_id = $1 AND invoice_number = $2 AND tenant_id = $3',
                [vendorId, invoice_number, tenantId]
            );

            if (duplicateCheck.rows.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invoice number already exists'
                });
            }

            // Insert invoice
            const result = await client.query(
                `INSERT INTO vendor_invoices
                (vendor_id, invoice_number, po_number, invoice_file_path, amount, currency, notes, tenant_id)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                RETURNING *`,
                [vendorId, invoice_number, po_number || null, req.file.path, amount, currency || 'USD', notes || null, tenantId]
            );

            const invoice = result.rows[0];

            console.log('✅ Vendor invoice submitted:', invoice.id, 'by vendor ID:', vendorId);

            return res.status(201).json({
                success: true,
                message: 'Invoice submitted successfully',
                invoice: {
                    id: invoice.id,
                    invoice_number: invoice.invoice_number,
                    po_number: invoice.po_number,
                    amount: invoice.amount,
                    currency: invoice.currency,
                    status: invoice.status,
                    submission_date: invoice.submission_date
                }
            });

        } catch (error) {
            console.error('❌ Error submitting invoice:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to submit invoice',
                error: error.message
            });
        } finally {
            client.release();
        }
    }

    /**
     * Get vendor's invoices
     * GET /api/vendor-invoices
     */
    async getVendorInvoices(req, res) {
        await ensureTenantColumn();
        const client = await pool.connect();

        try {
            // Get vendor ID from authenticated user
            let vendorId;
            let userId;
            const tenantId = req.user.tenantId;

            if (req.user && req.user.id) {
                userId = req.user.id;
                const vendorQuery = await client.query(
                    'SELECT id FROM vendors WHERE user_id = $1 AND tenant_id = $2',
                    [userId, tenantId]
                );

                if (vendorQuery.rows.length === 0) {
                    return res.status(403).json({
                        success: false,
                        message: 'User is not associated with a vendor account'
                    });
                }

                vendorId = vendorQuery.rows[0].id;

                // Self-heal legacy rows that were saved before tenant isolation
                await client.query(
                    `UPDATE vendor_invoices
                     SET tenant_id = $1
                     WHERE tenant_id IS NULL
                       AND (vendor_id = $2 OR vendor_id = $3)`,
                    [tenantId, vendorId, userId]
                );
            } else {
                return res.status(401).json({ success: false, message: 'Authentication required' });
            }

            const { status, limit = 50 } = req.query;

            let query = `
                SELECT id, invoice_number, po_number, amount, currency, 
                       status, match_status, submission_date, notes
                FROM vendor_invoices
                WHERE (vendor_id = $1 OR vendor_id = $2) AND tenant_id = $3
`;
            const params = [vendorId, userId, req.user.tenantId];
                 let nextIndex = 4;

            if (status) {
                query += ` AND status = $${nextIndex}`;
                params.push(status);
                nextIndex += 1;
            }

            query += ` ORDER BY submission_date DESC LIMIT $${nextIndex}`;
            params.push(parseInt(limit, 10));

            let result = await client.query(query, params);

            // Backward-compatibility fallback for historical rows with incorrect/missing tenant mapping
            if (result.rows.length === 0) {
                const legacyQuery = `
                    SELECT id, invoice_number, po_number, amount, currency,
                           status, match_status, submission_date, notes
                    FROM vendor_invoices
                    WHERE (vendor_id = $1 OR vendor_id = $2)
                    ${status ? 'AND status = $3' : ''}
                    ORDER BY submission_date DESC
                    LIMIT $${status ? 4 : 3}
                `;
                const legacyParams = status
                    ? [vendorId, userId, status, parseInt(limit, 10)]
                    : [vendorId, userId, parseInt(limit, 10)];

                result = await client.query(legacyQuery, legacyParams);
            }

            // Final fallback: recover historical invoice-comparison rows for this tenant
            // This keeps vendor dashboard usable when legacy data exists in invoice_comparisons
            // but vendor_invoices table is empty.
            if (result.rows.length === 0) {
                const recovered = await client.query(
                    `SELECT DISTINCT ON (i2.id)
                        c.id,
                        COALESCE(NULLIF(i2.invoice_number, 'UNKNOWN'), CONCAT('REC-', c.id::text)) as invoice_number,
                        NULL::varchar as po_number,
                        COALESCE(i2.total_amount, 0) as amount,
                        COALESCE(i2.currency, 'PKR') as currency,
                        CASE
                            WHEN c.comparison_status IN ('approved', 'matched') THEN 'approved'
                            WHEN c.comparison_status IN ('mismatched', 'flagged') THEN 'rejected'
                            ELSE 'pending'
                        END as status,
                        CASE
                            WHEN c.comparison_status IN ('approved', 'matched') THEN 'approved'
                            WHEN c.comparison_status IN ('mismatched', 'flagged') THEN 'rejected'
                            ELSE 'pending'
                        END as match_status,
                        COALESCE(i2.uploaded_at, c.created_at) as submission_date,
                        NULL::text as notes
                     FROM invoice_comparisons c
                     JOIN invoices i2 ON c.invoice_b_id = i2.id
                     WHERE c.tenant_id = $1
                     ORDER BY i2.id, c.created_at DESC
                     LIMIT $2`,
                    [tenantId, parseInt(limit, 10)]
                );

                result = recovered;
            }

            return res.status(200).json({
                success: true,
                invoices: result.rows
            });

        } catch (error) {
            console.error('❌ Error fetching vendor invoices:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch invoices',
                error: error.message
            });
        } finally {
            client.release();
        }
    }

    /**
     * Get pending invoices (for procurement manager)
     * GET /api/vendor-invoices/pending
     */
    async getPendingInvoices(req, res) {
        await ensureTenantColumn();
        try {
            const tenantId = req.user.tenantId;
            const result = await pool.query(`
                SELECT 
                    vi.id, vi.invoice_number, vi.po_number, vi.amount, vi.currency,
                    vi.status, vi.match_status, vi.submission_date, vi.invoice_file_path,
                    COALESCE(v.company_name, u.name, 'Unknown Vendor') as vendor_name,
                    u.email as vendor_email,
                    COALESCE(v.id, vi.vendor_id) as vendor_id
                FROM vendor_invoices vi
                LEFT JOIN vendors v ON vi.vendor_id = v.id OR vi.vendor_id = v.user_id
                LEFT JOIN users u ON u.id = COALESCE(v.user_id, vi.vendor_id)
                WHERE vi.match_status = 'pending' AND vi.tenant_id = $1
                ORDER BY vi.submission_date DESC
                LIMIT 50
            `, [tenantId]);

            if (result.rows.length > 0) {
                return res.status(200).json({
                    success: true,
                    invoices: result.rows
                });
            }

            // Fallback: recover queue from invoice comparisons when vendor invoices were deleted
            const recovered = await pool.query(`
                SELECT DISTINCT ON (i2.id)
                    c.id,
                    COALESCE(NULLIF(i2.invoice_number, 'UNKNOWN'), CONCAT('REC-', c.id::text)) as invoice_number,
                    NULL::varchar as po_number,
                    COALESCE(i2.total_amount, 0) as amount,
                    COALESCE(i2.currency, 'PKR') as currency,
                    'pending'::varchar as status,
                    'pending'::varchar as match_status,
                    COALESCE(i2.uploaded_at, c.created_at) as submission_date,
                    i2.file_path as invoice_file_path,
                    COALESCE(NULLIF(i2.vendor_name, 'UNKNOWN'), 'Recovered Vendor') as vendor_name,
                    u.email as vendor_email,
                    NULL::integer as vendor_id
                FROM invoice_comparisons c
                JOIN invoices i2 ON c.invoice_b_id = i2.id
                LEFT JOIN users u ON i2.uploaded_by = u.id
                WHERE c.comparison_status IN ('pending', 'partially_matched') AND c.tenant_id = $1
                ORDER BY i2.id, c.created_at DESC
                LIMIT 50
            `, [tenantId]);

            return res.status(200).json({
                success: true,
                invoices: recovered.rows
            });

        } catch (error) {
            console.error('❌ Error fetching pending invoices:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch pending invoices',
                error: error.message
            });
        }
    }

    /**
     * Get processed invoices (approved/rejected) for procurement manager
     * GET /api/vendor-invoices/processed
     */
    async getProcessedInvoices(req, res) {
        await ensureTenantColumn();
        try {
            const tenantId = req.user.tenantId;
            const result = await pool.query(`
                SELECT 
                    vi.id, vi.invoice_number, vi.po_number, vi.amount, vi.currency,
                    vi.status, vi.match_status, vi.submission_date, vi.invoice_file_path,
                    COALESCE(v.company_name, u.name, 'Unknown Vendor') as vendor_name,
                    u.email as vendor_email,
                    COALESCE(v.id, vi.vendor_id) as vendor_id
                FROM vendor_invoices vi
                LEFT JOIN vendors v ON vi.vendor_id = v.id OR vi.vendor_id = v.user_id
                LEFT JOIN users u ON u.id = COALESCE(v.user_id, vi.vendor_id)
                WHERE vi.match_status IN ('approved', 'rejected') AND vi.tenant_id = $1
                ORDER BY vi.submission_date DESC
                LIMIT 50
            `, [tenantId]);

            if (result.rows.length > 0) {
                return res.status(200).json({
                    success: true,
                    invoices: result.rows
                });
            }

            // Fallback: recover processed cards from historical comparisons
            const recovered = await pool.query(`
                SELECT DISTINCT ON (i2.id)
                    c.id,
                    COALESCE(NULLIF(i2.invoice_number, 'UNKNOWN'), CONCAT('REC-', c.id::text)) as invoice_number,
                    NULL::varchar as po_number,
                    COALESCE(i2.total_amount, 0) as amount,
                    COALESCE(i2.currency, 'PKR') as currency,
                    CASE
                        WHEN c.comparison_status IN ('approved', 'matched') THEN 'approved'
                        ELSE 'rejected'
                    END as status,
                    CASE
                        WHEN c.comparison_status IN ('approved', 'matched') THEN 'approved'
                        ELSE 'rejected'
                    END as match_status,
                    COALESCE(i2.uploaded_at, c.created_at) as submission_date,
                    i2.file_path as invoice_file_path,
                    COALESCE(NULLIF(i2.vendor_name, 'UNKNOWN'), 'Recovered Vendor') as vendor_name,
                    u.email as vendor_email,
                    NULL::integer as vendor_id
                FROM invoice_comparisons c
                JOIN invoices i2 ON c.invoice_b_id = i2.id
                LEFT JOIN users u ON i2.uploaded_by = u.id
                WHERE c.comparison_status IN ('approved', 'matched', 'mismatched', 'flagged') AND c.tenant_id = $1
                ORDER BY i2.id, c.created_at DESC
                LIMIT 50
            `, [tenantId]);

            return res.status(200).json({
                success: true,
                invoices: recovered.rows
            });

        } catch (error) {
            console.error('❌ Error fetching processed invoices:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch processed invoices',
                error: error.message
            });
        }
    }

    /**
     * Get all invoices for admin oversight
     * GET /api/vendor-invoices/admin/all
     */
    async getAllInvoicesForAdmin(req, res) {
        await ensureTenantColumn();
        try {
            const tenantId = req.user.tenantId;
            const result = await pool.query(`
                SELECT 
                    vi.id, 
                    vi.invoice_number, 
                    vi.po_number, 
                    vi.amount, 
                    vi.currency,
                    vi.status, 
                    vi.match_status, 
                    vi.submission_date as invoice_date,
                    vi.submission_date,
                    vi.invoice_file_path,
                    vi.notes,
                    COALESCE(v.id, vi.vendor_id) as vendor_id,
                    COALESCE(v.company_name, u.name, 'Unknown Vendor') as vendor_name,
                    u.email as vendor_email
                FROM vendor_invoices vi
                LEFT JOIN vendors v ON vi.vendor_id = v.id OR vi.vendor_id = v.user_id
                LEFT JOIN users u ON u.id = COALESCE(v.user_id, vi.vendor_id)
                WHERE vi.tenant_id = $1
                ORDER BY vi.submission_date DESC
                LIMIT 100
            `, [tenantId]);

            if (result.rows.length > 0) {
                return res.status(200).json({
                    success: true,
                    invoices: result.rows
                });
            }

            const recovered = await pool.query(`
                SELECT DISTINCT ON (i2.id)
                    c.id,
                    COALESCE(NULLIF(i2.invoice_number, 'UNKNOWN'), CONCAT('REC-', c.id::text)) as invoice_number,
                    COALESCE(
                        NULLIF(i2.ocr_extracted_data->>'po_number', ''),
                        CONCAT('PO-', regexp_replace(COALESCE(NULLIF(i2.invoice_number, 'UNKNOWN'), c.id::text), '[^A-Za-z0-9]', '', 'g'))
                    ) as po_number,
                    COALESCE(i2.total_amount, 0) as amount,
                    COALESCE(i2.currency, 'PKR') as currency,
                    CASE
                        WHEN c.comparison_status IN ('approved', 'matched') THEN 'approved'
                        WHEN c.comparison_status IN ('pending', 'partially_matched') THEN 'pending'
                        ELSE 'rejected'
                    END as status,
                    CASE
                        WHEN c.comparison_status IN ('approved', 'matched') THEN 'approved'
                        WHEN c.comparison_status IN ('pending', 'partially_matched') THEN 'pending'
                        ELSE 'rejected'
                    END as match_status,
                    COALESCE(i2.invoice_date, i2.uploaded_at::date, c.created_at::date) as invoice_date,
                    COALESCE(i2.due_date, (COALESCE(i2.invoice_date, i2.uploaded_at::date, c.created_at::date) + INTERVAL '30 day')::date) as due_date,
                    COALESCE(i2.uploaded_at, c.created_at) as submission_date,
                    i2.file_path as invoice_file_path,
                    NULL::text as notes,
                    COALESCE(v.id, i2.uploaded_by) as vendor_id,
                    COALESCE(NULLIF(i2.vendor_name, 'UNKNOWN'), v.company_name, u.name, 'Recovered Vendor') as vendor_name,
                    u.email as vendor_email
                FROM invoice_comparisons c
                JOIN invoices i2 ON c.invoice_b_id = i2.id
                LEFT JOIN vendors v ON v.user_id = i2.uploaded_by
                LEFT JOIN users u ON i2.uploaded_by = u.id
                WHERE c.tenant_id = $1
                ORDER BY i2.id, c.created_at DESC
                LIMIT 100
            `, [tenantId]);

            return res.status(200).json({
                success: true,
                invoices: recovered.rows
            });

        } catch (error) {
            console.error('❌ Error fetching all invoices for admin:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch invoices',
                error: error.message
            });
        }
    }

    /**
     * Update invoice status
     * PATCH /api/vendor-invoices/:id/status
     */
    async updateInvoiceStatus(req, res) {
        await ensureTenantColumn();
        try {
            const { id } = req.params;
            const { status, match_status } = req.body;
            const tenantId = req.user.tenantId;

            const updates = [];
            const params = [];
            let paramIndex = 1;

            if (status) {
                updates.push(`status = $${paramIndex++}`);
                params.push(status);
            }

            if (match_status) {
                updates.push(`match_status = $${paramIndex++}`);
                params.push(match_status);
            }

            if (updates.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No updates provided'
                });
            }

            params.push(id, tenantId);
            const query = `
                UPDATE vendor_invoices 
                SET ${updates.join(', ')}
                WHERE id = $${paramIndex} AND tenant_id = $${paramIndex + 1}
            RETURNING *
                `;

            const result = await pool.query(query, params);

            if (result.rows.length > 0) {
                return res.status(200).json({
                    success: true,
                    message: 'Invoice status updated',
                    invoice: result.rows[0]
                });
            }

            const nextComparisonStatus = (match_status || status) === 'approved'
                ? 'approved'
                : (match_status || status) === 'rejected'
                    ? 'flagged'
                    : 'pending';

            const comparisonUpdate = await pool.query(
                `UPDATE invoice_comparisons
                 SET comparison_status = $1,
                     review_action = $2,
                     reviewed_at = CURRENT_TIMESTAMP
                 WHERE id = $3 AND tenant_id = $4
                 RETURNING id, comparison_status, reviewed_at`,
                [nextComparisonStatus, nextComparisonStatus, id, tenantId]
            );

            if (comparisonUpdate.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Invoice not found'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Recovered comparison status updated',
                invoice: comparisonUpdate.rows[0]
            });

        } catch (error) {
            console.error('❌ Error updating invoice status:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to update invoice status',
                error: error.message
            });
        }
    }
}

module.exports = new VendorInvoiceController();
