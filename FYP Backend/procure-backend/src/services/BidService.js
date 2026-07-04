const pool = require('../config/db');
const AuditLogService = require('./AuditLogService');

/**
 * Bid Service
 * Handles all bid-related business logic
 */
class BidService {
    /**
     * Calculate bid totals from item-level pricing
     * Supports frontend QuotationForm structure
     */
    calculateBidTotals(items) {
        if (!items || !Array.isArray(items) || items.length === 0) {
            throw new Error('At least one item is required');
        }

        let subtotal = 0;
        let totalTax = 0;
        let totalFees = 0;
        let maxDeliveryDays = 0;

        items.forEach(item => {
            const qty = parseFloat(item.availableQty) || 0;
            const price = parseFloat(item.unitPrice) || 0;
            const tax = parseFloat(item.taxPercent) || 0;
            const fees = parseFloat(item.additionalFees) || 0;
            const delivery = parseInt(item.deliveryDays) || 0;

            // Calculate item subtotal
            const itemSubtotal = qty * price;
            const itemTax = (itemSubtotal * tax) / 100;

            subtotal += itemSubtotal;
            totalTax += itemTax;
            totalFees += fees;

            // Track maximum delivery time
            if (delivery > maxDeliveryDays) {
                maxDeliveryDays = delivery;
            }
        });

        return {
            amount: parseFloat(subtotal.toFixed(2)),
            tax_amount: parseFloat(totalTax.toFixed(2)),
            additional_fees: parseFloat(totalFees.toFixed(2)),
            total_amount: parseFloat((subtotal + totalTax + totalFees).toFixed(2)),
            delivery_time: maxDeliveryDays
        };
    }

    /**
     * Submit a new bid
     */
    async submitBid(data) {
        const {
            rfqId,
            vendorId,
            tenantId,
            userId,
            items,
            amount,
            taxAmount,
            additionalFees,
            totalAmount,
            deliveryTime,
            paymentTerms,
            notes,
            comments,
            attachments
        } = data;

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Calculate totals from items if provided (frontend item-level pricing)
            let calculatedTotals = {};
            if (items && Array.isArray(items) && items.length > 0) {
                calculatedTotals = this.calculateBidTotals(items);
            }

            // Use calculated values or fallback to provided values
            const finalAmount = calculatedTotals.amount || amount;
            const finalTaxAmount = calculatedTotals.tax_amount || taxAmount || 0;
            const finalAdditionalFees = calculatedTotals.additional_fees || additionalFees || 0;
            const finalTotalAmount = calculatedTotals.total_amount || totalAmount || finalAmount;
            const finalDeliveryTime = calculatedTotals.delivery_time || deliveryTime;

            // Insert bid
            const result = await client.query(
                `INSERT INTO bids (
                    rfq_id, vendor_id, items, amount, tax_amount, 
                    additional_fees, total_amount, delivery_time, 
                    payment_terms, notes, comments, attachments, status
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'submitted')
                RETURNING *`,
                [
                    rfqId, vendorId, JSON.stringify(items || []), finalAmount,
                    finalTaxAmount, finalAdditionalFees, finalTotalAmount,
                    finalDeliveryTime, paymentTerms, notes, comments,
                    JSON.stringify(attachments || [])
                ]
            );

            const bid = result.rows[0];

            // Log action
            await AuditLogService.logBidAction(client, {
                bidId: bid.id,
                action: 'submitted',
                performedBy: userId,
                newStatus: 'submitted',
                comments: 'Bid submitted successfully'
            });

            await client.query('COMMIT');
            return bid;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Update/Edit a bid (only if not reviewed yet)
     */
    async updateBid(bidId, vendorId, tenantId, userId, updates) {
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Check if bid exists and belongs to vendor
            const checkResult = await client.query(
                `SELECT b.*, r.tenant_id 
                 FROM bids b
                 JOIN rfqs r ON b.rfq_id = r.id
                 WHERE b.id = $1 AND b.vendor_id = $2`,
                [bidId, vendorId]
            );

            if (checkResult.rows.length === 0) {
                throw new Error('Bid not found or access denied');
            }

            const bid = checkResult.rows[0];

            if (bid.tenant_id !== tenantId) {
                throw new Error('Access denied');
            }

            if (bid.status !== 'submitted') {
                throw new Error('Cannot edit bid that has been reviewed');
            }

            // Update bid
            const allowedFields = [
                'items', 'amount', 'tax_amount', 'additional_fees', 
                'total_amount', 'delivery_time', 'payment_terms', 
                'notes', 'comments', 'attachments'
            ];

            const setClause = [];
            const params = [bidId];
            let paramIndex = 2;

            Object.keys(updates).forEach(key => {
                if (allowedFields.includes(key)) {
                    let value = updates[key];
                    if (key === 'items' || key === 'attachments') {
                        value = JSON.stringify(value);
                    }
                    setClause.push(`${key} = $${paramIndex}`);
                    params.push(value);
                    paramIndex++;
                }
            });

            if (setClause.length === 0) {
                throw new Error('No valid fields to update');
            }

            const query = `
                UPDATE bids 
                SET ${setClause.join(', ')}
                WHERE id = $1
                RETURNING *
            `;

            const result = await client.query(query, params);
            const updatedBid = result.rows[0];

            // Log action
            await AuditLogService.logBidAction(client, {
                bidId: bidId,
                action: 'edited',
                performedBy: userId,
                oldStatus: 'submitted',
                newStatus: 'submitted',
                comments: 'Bid updated'
            });

            await client.query('COMMIT');
            return updatedBid;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Withdraw a bid
     */
    async withdrawBid(bidId, vendorId, userId) {
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            const result = await client.query(
                `UPDATE bids 
                 SET status = 'rejected', rejection_reason = 'Withdrawn by vendor'
                 WHERE id = $1 AND vendor_id = $2 AND status = 'submitted'
                 RETURNING *`,
                [bidId, vendorId]
            );

            if (result.rows.length === 0) {
                throw new Error('Bid not found or cannot be withdrawn');
            }

            const bid = result.rows[0];

            // Log action
            await AuditLogService.logBidAction(client, {
                bidId: bidId,
                action: 'withdrawn',
                performedBy: userId,
                oldStatus: 'submitted',
                newStatus: 'rejected',
                comments: 'Bid withdrawn by vendor'
            });

            await client.query('COMMIT');
            return bid;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get vendor's own bids
     */
    async getVendorBids(vendorId, tenantId, filters = {}) {
        const { status, rfqId } = filters;

        let query = `
            SELECT b.*, 
                   r.title as rfq_title,
                   r.rfq_number as rfq_number,
                   r.due_date as rfq_due_date,
                   r.status as rfq_status
            FROM bids b
            JOIN rfqs r ON b.rfq_id = r.id
            WHERE b.vendor_id = $1 AND r.tenant_id = $2
        `;

        const params = [vendorId, tenantId];
        let paramIndex = 3;

        if (status) {
            query += ` AND b.status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }

        if (rfqId) {
            query += ` AND b.rfq_id = $${paramIndex}`;
            params.push(rfqId);
            paramIndex++;
        }

        query += ' ORDER BY b.submitted_at DESC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    /**
     * Get bid by ID with full details
     */
    async getBidById(bidId, tenantId) {
        const result = await pool.query(
            `SELECT b.*, 
                    r.title as rfq_title,
                    r.category as rfq_category,
                    r.tenant_id,
                    v.company_name,
                    v.email as vendor_email,
                    v.performance_score,
                    u.name as reviewed_by_name
             FROM bids b
             JOIN rfqs r ON b.rfq_id = r.id
             JOIN vendors v ON b.vendor_id = v.id
             LEFT JOIN users u ON b.reviewed_by = u.id
             WHERE b.id = $1 AND r.tenant_id = $2`,
            [bidId, tenantId]
        );

        return result.rows[0];
    }

    /**
     * Get all bids for an RFQ
     */
    async getRFQBids(rfqId, tenantId) {
        const result = await pool.query(
            `SELECT b.*, 
                    v.company_name,
                    v.email as vendor_email,
                    v.performance_score,
                    v.phone as vendor_phone
             FROM bids b
             INNER JOIN vendors v ON b.vendor_id = v.id
             INNER JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.rfq_id = $1 AND r.tenant_id = $2
             ORDER BY b.score DESC NULLS LAST, b.submitted_at ASC`,
            [rfqId, tenantId]
        );

        return result.rows;
    }

    /**
     * Check if vendor can submit bid
     */
    async canSubmitBid(rfqId, vendorId, tenantId) {
        // Check if RFQ exists and is open
        const rfqResult = await pool.query(
            'SELECT * FROM rfqs WHERE id = $1 AND tenant_id = $2',
            [rfqId, tenantId]
        );

        if (rfqResult.rows.length === 0) {
            return { canSubmit: false, reason: 'RFQ not found' };
        }

        const rfq = rfqResult.rows[0];

        if (rfq.status !== 'open') {
            return { canSubmit: false, reason: 'RFQ is not open for bidding' };
        }

        if (new Date(rfq.due_date) < new Date()) {
            return { canSubmit: false, reason: 'RFQ deadline has passed' };
        }

        // Check if vendor already submitted
        const existingBid = await pool.query(
            'SELECT * FROM bids WHERE rfq_id = $1 AND vendor_id = $2',
            [rfqId, vendorId]
        );

        if (existingBid.rows.length > 0) {
            return { canSubmit: false, reason: 'You have already submitted a bid for this RFQ' };
        }

        // Check if vendor is invited (if rfq_vendors has entries)
        const inviteCheck = await pool.query(
            'SELECT COUNT(*) as count FROM rfq_vendors WHERE rfq_id = $1',
            [rfqId]
        );

        if (parseInt(inviteCheck.rows[0].count) > 0) {
            const vendorInvited = await pool.query(
                'SELECT * FROM rfq_vendors WHERE rfq_id = $1 AND vendor_id = $2',
                [rfqId, vendorId]
            );

            if (vendorInvited.rows.length === 0) {
                return { canSubmit: false, reason: 'You are not invited to bid on this RFQ' };
            }
        }

        return { canSubmit: true };
    }
}

module.exports = new BidService();
