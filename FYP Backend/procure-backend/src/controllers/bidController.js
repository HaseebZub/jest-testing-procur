const pool = require('../config/db');
const BidService = require('../services/BidService');
const NotificationService = require('../services/NotificationService');
const { logAudit } = require('./auditController');
const { createNotification, notifyAdmins } = require('./notificationController');

// Submit bid for RFQ
exports.submitBid = async (req, res) => {
    try {
        let { rfqId, items, paymentTerms, notes } = req.body;
        const { tenantId, id: userId, role, vendorId } = req.user;

        // Parse items if it's a JSON string (from FormData)
        if (typeof items === 'string') {
            try {
                items = JSON.parse(items);
            } catch (e) {
                return res.status(400).json({ error: 'Invalid items format' });
            }
        }

        // Only vendors can submit bids
        if (role !== 'vendor') {
            return res.status(403).json({ error: 'Only vendors can submit bids' });
        }

        // Validate vendor ID from JWT
        if (!vendorId) {
            return res.status(403).json({
                error: 'Vendor ID not found in token',
                code: 'NO_VENDOR_ID'
            });
        }

        // Validate input - items array is required for item-level pricing
        if (!rfqId) {
            return res.status(400).json({ error: 'RFQ ID is required' });
        }

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'At least one item is required' });
        }

        // Check if RFQ exists and is open
        const rfqResult = await pool.query(
            'SELECT * FROM rfqs WHERE id = $1 AND tenant_id = $2',
            [rfqId, tenantId]
        );

        if (rfqResult.rows.length === 0) {
            return res.status(404).json({ error: 'RFQ not found' });
        }

        const rfq = rfqResult.rows[0];

        // Check if RFQ is still open
        if (rfq.status !== 'open') {
            return res.status(400).json({ error: 'RFQ is not open for bidding' });
        }

        // Check if deadline has passed (handled by middleware but double-check)
        if (new Date(rfq.due_date) < new Date()) {
            return res.status(400).json({ error: 'RFQ deadline has passed' });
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
                return res.status(403).json({ error: 'You are not invited to bid on this RFQ' });
            }
        }

        // Check if vendor already submitted a bid
        const existingBid = await pool.query(
            'SELECT * FROM bids WHERE rfq_id = $1 AND vendor_id = $2',
            [rfqId, vendorId]
        );

        if (existingBid.rows.length > 0) {
            return res.status(400).json({ error: 'You have already submitted a bid for this RFQ' });
        }

        // Validate item structure
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (!item.itemId || !item.itemName) {
                return res.status(400).json({
                    error: `Item ${i + 1}: itemId and itemName are required`
                });
            }
            if (!item.availableQty || parseFloat(item.availableQty) <= 0) {
                return res.status(400).json({
                    error: `Item ${i + 1}: availableQty must be greater than 0`
                });
            }
            if (!item.unitPrice || parseFloat(item.unitPrice) <= 0) {
                return res.status(400).json({
                    error: `Item ${i + 1}: unitPrice must be greater than 0`
                });
            }
            if (!item.deliveryDays || parseInt(item.deliveryDays) <= 0) {
                return res.status(400).json({
                    error: `Item ${i + 1}: deliveryDays must be greater than 0`
                });
            }
        }

        // Get file attachments from middleware
        const attachments = req.filesMetadata || [];

        // Submit bid using BidService (calculates totals automatically)
        const bid = await BidService.submitBid({
            rfqId,
            vendorId,
            tenantId,
            userId,
            items,
            paymentTerms,
            notes,
            attachments
        });

        // Send notification
        NotificationService.notifyBidSubmitted(rfq.title, vendorId, bid.total_amount);

        // Add deadline warning if present
        const response = {
            message: 'Bid submitted successfully',
            bid: {
                ...bid,
                calculatedTotals: {
                    amount: bid.amount,
                    tax_amount: bid.tax_amount,
                    additional_fees: bid.additional_fees,
                    total_amount: bid.total_amount,
                    delivery_time: bid.delivery_time
                }
            }
        };

        if (req.deadlineWarning) {
            response.warning = req.deadlineWarning;
        }

        // Audit + Notification
        logAudit({ tenantId, userId, userName: req.user.email, userRole: role, action: 'CREATE', module: 'Bidding', details: `Submitted bid for RFQ #${rfqId} — $${bid.total_amount || 'N/A'}`, severity: 'info', entityType: 'bid', entityId: String(bid.id), ipAddress: req.ip });
        notifyAdmins({ tenantId, type: 'info', title: 'New Bid Submitted', message: `Vendor ${req.user.email} submitted a bid for RFQ #${rfqId}`, entityType: 'bid', entityId: String(bid.id) });
        // Notify the vendor themselves that bid was submitted successfully
        createNotification({ tenantId, userId, type: 'success', title: '✅ Bid Submitted', message: `Your bid for RFQ #${rfqId} has been submitted successfully.`, entityType: 'bid', entityId: String(bid.id) });
        // Notify the procurement officer who created the RFQ
        if (rfq.created_by) {
            createNotification({ tenantId, userId: rfq.created_by, type: 'warning', title: '🔔 New Bid Received', message: `Vendor ${req.user.email} submitted a bid for your RFQ #${rfqId} — $${bid.total_amount || 'N/A'}`, entityType: 'bid', entityId: String(bid.id) });
        }

        res.status(201).json(response);
    } catch (err) {
        console.error('Error in evaluateBids:', err);
        res.status(500).json({ error: err.message });
    }
};

// Evaluate all bids for an RFQ (AI scoring)
exports.evaluateBids = async (req, res) => {
    try {
        const { rfqId } = req.params;
        const { tenantId, role } = req.user;

        // Only procurement officers and admins can evaluate
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can evaluate bids' });
        }

        // Check if RFQ exists
        const rfqResult = await pool.query(
            'SELECT * FROM rfqs WHERE id = $1 AND tenant_id = $2',
            [rfqId, tenantId]
        );

        if (rfqResult.rows.length === 0) {
            return res.status(404).json({ error: 'RFQ not found' });
        }

        // Get all bids for this RFQ
        const bidsResult = await pool.query(
            `SELECT b.*, v.company_name, v.performance_score 
             FROM bids b
             INNER JOIN vendors v ON b.vendor_id = v.id
             WHERE b.rfq_id = $1`,
            [rfqId]
        );

        if (bidsResult.rows.length === 0) {
            return res.status(404).json({ error: 'No bids found for this RFQ' });
        }

        const bids = bidsResult.rows;

        // Calculate min and max for normalization
        const amounts = bids.map(b => parseFloat(b.amount));
        const maxAmount = Math.max(...amounts);
        const minAmount = Math.min(...amounts);

        const deliveryTimes = bids.map(b => parseInt(b.delivery_time));
        const maxDelivery = Math.max(...deliveryTimes);
        const minDelivery = Math.min(...deliveryTimes);

        // Score each bid
        const scoredBids = await Promise.all(bids.map(async (bid) => {
            // Cost score (lower is better) - normalized 0-1
            const costScore = maxAmount === minAmount ? 1 :
                (maxAmount - parseFloat(bid.amount)) / (maxAmount - minAmount);

            // Delivery score (lower is better) - normalized 0-1
            const deliveryScore = maxDelivery === minDelivery ? 1 :
                (maxDelivery - parseInt(bid.delivery_time)) / (maxDelivery - minDelivery);

            // Vendor performance score (0-1 scale)
            const performanceScore = parseFloat(bid.performance_score) || 0.5;

            // Weighted final score
            const finalScore = (0.5 * costScore) + (0.3 * deliveryScore) + (0.2 * performanceScore);

            // Update bid with score
            await pool.query(
                'UPDATE bids SET score = $1, status = $2 WHERE id = $3',
                [finalScore.toFixed(4), 'under_review', bid.id]
            );

            return {
                ...bid,
                score: finalScore.toFixed(4),
                status: 'under_review'
            };
        }));

        // Sort by score descending
        scoredBids.sort((a, b) => parseFloat(b.score) - parseFloat(a.score));

        res.json({
            message: 'Bids evaluated successfully',
            bids: scoredBids
        });
    } catch (err) {
        console.error('Error in getBidRanking:', err);
        res.status(500).json({ error: err.message });
    }
};

// Approve/Accept a bid
exports.approveBid = async (req, res) => {
    try {
        const { bidId } = req.params;
        const { tenantId, role } = req.user;

        // Only procurement officers and admins can approve
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can approve bids' });
        }

        // Get bid details with RFQ info
        const bidResult = await pool.query(
            `SELECT b.*, r.tenant_id, r.id as rfq_id
             FROM bids b
             INNER JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.id = $1`,
            [bidId]
        );

        if (bidResult.rows.length === 0) {
            return res.status(404).json({ error: 'Bid not found' });
        }

        const bid = bidResult.rows[0];

        // Check tenant access
        if (bid.tenant_id !== tenantId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Update bid status to accepted
        await pool.query(
            'UPDATE bids SET status = $1 WHERE id = $2',
            ['accepted', bidId]
        );

        // Reject all other bids for this RFQ
        await pool.query(
            'UPDATE bids SET status = $1 WHERE rfq_id = $2 AND id != $3 AND status != $4',
            ['rejected', bid.rfq_id, bidId, 'rejected']
        );

        // Update RFQ status to awarded
        await pool.query(
            'UPDATE rfqs SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            ['awarded', bid.rfq_id]
        );

        // Audit + Notification
        logAudit({ tenantId, userId: req.user.id, userName: req.user.email, userRole: role, action: 'APPROVE', module: 'Bidding', details: `Approved bid #${bidId} for RFQ #${bid.rfq_id}. RFQ awarded.`, severity: 'info', entityType: 'bid', entityId: String(bidId), ipAddress: req.ip, metadata: { previousStatus: 'pending', newStatus: 'accepted', rfqId: bid.rfq_id } });
        notifyAdmins({ tenantId, type: 'success', title: 'Bid Approved', message: `Bid #${bidId} approved and RFQ #${bid.rfq_id} awarded`, entityType: 'bid', entityId: String(bidId) });
        createNotification({ tenantId, userId: bid.vendor_id || bid.user_id, type: 'success', title: 'Your Bid Was Accepted!', message: `Your bid #${bidId} for RFQ #${bid.rfq_id} has been approved`, entityType: 'bid', entityId: String(bidId) });

        res.json({
            message: 'Bid approved successfully. RFQ awarded.',
            bidId
        });
    } catch (err) {
        console.error('Error in compareBids:', err);
        res.status(500).json({ error: err.message });
    }
};

// Reject a bid
exports.rejectBid = async (req, res) => {
    try {
        const { bidId } = req.params;
        const { tenantId, role } = req.user;

        // Only procurement officers and admins can reject
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can reject bids' });
        }

        // Get bid details
        const bidResult = await pool.query(
            `SELECT b.*, r.tenant_id
             FROM bids b
             INNER JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.id = $1`,
            [bidId]
        );

        if (bidResult.rows.length === 0) {
            return res.status(404).json({ error: 'Bid not found' });
        }

        const bid = bidResult.rows[0];

        // Check tenant access
        if (bid.tenant_id !== tenantId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Update bid status to rejected
        await pool.query(
            'UPDATE bids SET status = $1 WHERE id = $2',
            ['rejected', bidId]
        );

        // Audit + Notification
        logAudit({ tenantId, userId: req.user.id, userName: req.user.email, userRole: role, action: 'REJECT', module: 'Bidding', details: `Rejected bid #${bidId}`, severity: 'warning', entityType: 'bid', entityId: String(bidId), ipAddress: req.ip, metadata: { previousStatus: 'pending', newStatus: 'rejected' } });
        createNotification({ tenantId, userId: bid.vendor_id || bid.user_id, type: 'warning', title: 'Bid Rejected', message: `Your bid #${bidId} has been rejected`, entityType: 'bid', entityId: String(bidId) });

        res.json({
            message: 'Bid rejected successfully',
            bidId
        });
    } catch (err) {
        console.error('Error in getBidHistory:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get vendor's own bids
exports.getMyBids = async (req, res) => {
    try {
        const { tenantId, id: userId, role, vendorId } = req.user;

        if (role !== 'vendor') {
            return res.status(403).json({ error: 'Only vendors can view their bids' });
        }

        // Validate vendor ID from JWT
        if (!vendorId) {
            return res.status(403).json({
                error: 'Vendor ID not found in token',
                code: 'NO_VENDOR_ID'
            });
        }

        // Get all bids by this vendor
        const result = await pool.query(
            `SELECT b.*, r.title as rfq_title, r.status as rfq_status, r.due_date
             FROM bids b
             INNER JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.vendor_id = $1
             ORDER BY b.submitted_at DESC`,
            [vendorId]
        );

        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update bid
exports.updateBid = async (req, res) => {
    try {
        const { bidId } = req.params;
        const { amount, deliveryTime, comments } = req.body;
        const { tenantId, id: userId, role, vendorId } = req.user;

        if (role !== 'vendor') {
            return res.status(403).json({ error: 'Only vendors can update bids' });
        }

        // Validate vendor ID from JWT
        if (!vendorId) {
            return res.status(403).json({
                error: 'Vendor ID not found in token',
                code: 'NO_VENDOR_ID'
            });
        }

        // Check if bid exists and belongs to vendor
        const bidResult = await pool.query(
            'SELECT b.*, r.due_date FROM bids b INNER JOIN rfqs r ON b.rfq_id = r.id WHERE b.id = $1 AND b.vendor_id = $2',
            [bidId, vendorId]
        );

        if (bidResult.rows.length === 0) {
            return res.status(404).json({ error: 'Bid not found' });
        }

        const bid = bidResult.rows[0];

        // Check if bid can be updated (only submitted status)
        if (bid.status !== 'submitted') {
            return res.status(400).json({ error: 'Only submitted bids can be updated' });
        }

        // Check if deadline has passed
        if (new Date(bid.due_date) < new Date()) {
            return res.status(400).json({ error: 'RFQ deadline has passed' });
        }

        // Update bid
        const result = await pool.query(
            `UPDATE bids 
             SET amount = COALESCE($1, amount), 
                 delivery_time = COALESCE($2, delivery_time), 
                 comments = COALESCE($3, comments),
                 submitted_at = NOW()
             WHERE id = $4
             RETURNING *`,
            [amount, deliveryTime, comments, bidId]
        );

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Withdraw bid
exports.withdrawBid = async (req, res) => {
    try {
        const { bidId } = req.params;
        const { tenantId, id: userId, role, vendorId } = req.user;

        if (role !== 'vendor') {
            return res.status(403).json({ error: 'Only vendors can withdraw bids' });
        }

        // Validate vendor ID from JWT
        if (!vendorId) {
            return res.status(403).json({
                error: 'Vendor ID not found in token',
                code: 'NO_VENDOR_ID'
            });
        }

        // Check if bid exists and belongs to vendor
        const bidResult = await pool.query(
            'SELECT * FROM bids WHERE id = $1 AND vendor_id = $2',
            [bidId, vendorId]
        );

        if (bidResult.rows.length === 0) {
            return res.status(404).json({ error: 'Bid not found' });
        }

        // Update bid status to rejected
        const result = await pool.query(
            `UPDATE bids 
             SET status = 'rejected'
             WHERE id = $1
             RETURNING *`,
            [bidId]
        );

        res.json({ message: 'Bid withdrawn successfully', bid: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get bid ranking for RFQ
exports.getBidRanking = async (req, res) => {
    try {
        const { rfqId } = req.params;
        const { tenantId } = req.user;

        // Get all bids for this RFQ with ranking
        const result = await pool.query(
            `SELECT 
                b.*,
                v.company_name,
                v.rating as vendor_rating,
                RANK() OVER (ORDER BY b.score DESC) as rank
             FROM bids b
             INNER JOIN vendors v ON b.vendor_id = v.id
             INNER JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.rfq_id = $1 AND r.tenant_id = $2
             ORDER BY b.score DESC`,
            [rfqId, tenantId]
        );

        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Compare two bids
exports.compareBids = async (req, res) => {
    try {
        const { bidId1, bidId2 } = req.params;
        const { tenantId } = req.user;

        // Get both bids with vendor details
        const result = await pool.query(
            `SELECT 
                b.*,
                v.company_name,
                v.rating as vendor_rating,
                r.title as rfq_title
             FROM bids b
             INNER JOIN vendors v ON b.vendor_id = v.id
             INNER JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.id IN ($1, $2) AND r.tenant_id = $3`,
            [bidId1, bidId2, tenantId]
        );

        if (result.rows.length !== 2) {
            return res.status(404).json({ error: 'One or both bids not found' });
        }

        const [bid1, bid2] = result.rows;

        // Calculate comparison metrics
        const comparison = {
            bid1: bid1,
            bid2: bid2,
            priceDifference: Math.abs(bid1.amount - bid2.amount),
            deliveryDifference: Math.abs(bid1.delivery_time - bid2.delivery_time),
            scoreDifference: Math.abs((bid1.score || 0) - (bid2.score || 0)),
            recommendation: (bid1.score || 0) > (bid2.score || 0) ? 'bid1' : 'bid2'
        };

        res.json(comparison);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get bid action history
exports.getBidHistory = async (req, res) => {
    try {
        const { bidId } = req.params;
        const { tenantId } = req.user;

        // Get bid history (if you have audit logs table)
        const result = await pool.query(
            `SELECT b.*, v.company_name
             FROM bids b
             INNER JOIN vendors v ON b.vendor_id = v.id
             INNER JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.id = $1 AND r.tenant_id = $2`,
            [bidId, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Bid not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
