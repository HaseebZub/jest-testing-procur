const pool = require('../config/db');
const RFQService = require('../services/RFQService');
const NotificationService = require('../services/NotificationService');
const FileUploadService = require('../services/FileUploadService');
const { logAudit } = require('./auditController');
const { createNotification, notifyAdmins } = require('./notificationController');

// Create RFQ
exports.createRFQ = async (req, res) => {
    try {
        const {
            title, description, category, dueDate, priority, items,
            deliveryRequirements, termsAndConditions,
            isUrgent, expectedBudget, vendorIds
        } = req.body;
        const { tenantId, id: userId, role } = req.user;

        // Validate role
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can create RFQs' });
        }

        // Validate input
        if (!title || !dueDate) {
            return res.status(400).json({ error: 'Title and due date are required' });
        }

        // Validate due date is in the future
        if (new Date(dueDate) <= new Date()) {
            return res.status(400).json({ error: 'Due date must be in the future' });
        }

        // Validate priority if provided
        const validPriorities = ['Normal', 'Critical'];
        if (priority && !validPriorities.includes(priority)) {
            return res.status(400).json({
                error: `Priority must be one of: ${validPriorities.join(', ')}`
            });
        }

        // Process file attachments if uploaded
        let attachments = [];
        if (req.filesMetadata) {
            attachments = req.filesMetadata;
        }

        // Create RFQ using service
        const rfq = await RFQService.createRFQ({
            tenantId,
            createdBy: userId,
            title,
            description,
            category,
            dueDate,
            priority: priority || 'Normal',
            items: items || [],
            deliveryRequirements,
            termsAndConditions,
            attachments,
            isUrgent: isUrgent || false,
            expectedBudget,
            vendorIds
        });

        // Get invited vendors for notification
        if (vendorIds && vendorIds.length > 0) {
            const vendorsResult = await pool.query(
                'SELECT * FROM vendors WHERE id = ANY($1) AND tenant_id = $2',
                [vendorIds, tenantId]
            );
            await NotificationService.notifyRFQCreated(rfq, vendorsResult.rows);
        }

        // Audit + Notification
        logAudit({ tenantId, userId, userName: req.user.email, userRole: role, action: 'CREATE', module: 'RFQ', details: `Created RFQ "${title}" (priority: ${priority || 'normal'})`, severity: 'info', entityType: 'rfq', entityId: String(rfq.id), ipAddress: req.ip });
        notifyAdmins({ tenantId, type: 'info', title: 'New RFQ Created', message: `${req.user.email} created RFQ "${title}"`, entityType: 'rfq', entityId: String(rfq.id) });
        createNotification({ tenantId, userId, type: 'success', title: '✅ RFQ Published', message: `Your RFQ "${title}" has been published and vendors can now submit bids.`, entityType: 'rfq', entityId: String(rfq.id) });
        // Broadcast to all vendors (user_id = NULL means visible to all users in the tenant)
        createNotification({ tenantId, userId: null, type: 'info', title: `New RFQ: ${title}`, message: `A new RFQ has been published. Deadline: ${dueDate || 'TBD'}. Submit your bid now.`, entityType: 'rfq', entityId: String(rfq.id) });

        res.status(201).json({
            message: 'RFQ created successfully',
            rfq
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all RFQs (with tenant filtering)
exports.getAllRFQs = async (req, res) => {
    try {
        const { tenantId, role, id: userId, vendorId } = req.user;
        const { status, category, isUrgent } = req.query;

        // Build filters
        const filters = {};
        if (status) filters.status = status;
        if (category) filters.category = category;
        if (isUrgent !== undefined) filters.isUrgent = isUrgent === 'true';

        // Get RFQs using service (all RFQs for tenant)
        const rfqs = await RFQService.getRFQs(tenantId, filters);

        // If vendor role, add bid status for each RFQ
        if (role === 'vendor' && vendorId) {
            // Get all bids submitted by this vendor
            const bidsResult = await pool.query(
                'SELECT rfq_id, status FROM bids WHERE vendor_id = $1',
                [vendorId]
            );

            // Create a map of RFQ ID to bid status
            const bidStatusMap = {};
            bidsResult.rows.forEach(bid => {
                bidStatusMap[bid.rfq_id] = bid.status;
            });

            // Add vendor_bid_status to each RFQ
            rfqs.forEach(rfq => {
                if (bidStatusMap[rfq.id]) {
                    const bidStatus = bidStatusMap[rfq.id];
                    if (bidStatus === 'submitted' || bidStatus === 'under_review') {
                        rfq.vendor_bid_status = 'Submitted';
                    } else if (bidStatus === 'accepted' || bidStatus === 'awarded') {
                        rfq.vendor_bid_status = 'Awarded';
                    } else if (bidStatus === 'rejected' || bidStatus === 'declined') {
                        rfq.vendor_bid_status = 'Rejected';
                    } else {
                        rfq.vendor_bid_status = 'Submitted';
                    }
                } else {
                    rfq.vendor_bid_status = 'Pending';
                }
            });
        }

        res.json(rfqs);
    } catch (err) {
        console.error('❌ Error in getAllRFQs:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get RFQ by ID
exports.getRFQById = async (req, res) => {
    try {
        const { id } = req.params;
        const { tenantId } = req.user;

        // Get RFQ using service
        const rfq = await RFQService.getRFQById(id, tenantId);

        if (!rfq) {
            return res.status(404).json({ error: 'RFQ not found' });
        }

        res.json(rfq);
    } catch (err) {
        console.error('❌ Error in getRFQById:', err);
        res.status(500).json({ error: err.message });
    }
};

// Update RFQ
exports.updateRFQ = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const { tenantId, role } = req.user;

        // Validate role
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can update RFQs' });
        }

        // Process file attachments if uploaded
        if (req.filesMetadata) {
            updates.attachments = req.filesMetadata;
        }

        // Update RFQ using service
        const rfq = await RFQService.updateRFQ(id, tenantId, updates);

        if (!rfq) {
            return res.status(404).json({ error: 'RFQ not found' });
        }

        // Audit + Notification
        logAudit({ tenantId, userId: req.user.id, userName: req.user.email, userRole: role, action: 'UPDATE', module: 'RFQ', details: `Updated RFQ #${id}`, severity: 'info', entityType: 'rfq', entityId: String(id), ipAddress: req.ip });
        notifyAdmins({ tenantId, type: 'info', title: 'RFQ Updated', message: `${req.user.email} updated RFQ #${id}`, entityType: 'rfq', entityId: String(id) });

        res.json({
            message: 'RFQ updated successfully',
            rfq
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete/Close RFQ
exports.deleteRFQ = async (req, res) => {
    try {
        const { id } = req.params;
        const { tenantId, role } = req.user;

        // Validate role
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can delete RFQs' });
        }

        // Soft delete using service
        const rfq = await RFQService.deleteRFQ(id, tenantId);

        if (!rfq) {
            return res.status(404).json({ error: 'RFQ not found' });
        }

        // Audit + Notification
        logAudit({ tenantId, userId: req.user.id, userName: req.user.email, userRole: role, action: 'DELETE', module: 'RFQ', details: `Cancelled RFQ #${id}`, severity: 'warning', entityType: 'rfq', entityId: String(id), ipAddress: req.ip });
        notifyAdmins({ tenantId, type: 'warning', title: 'RFQ Cancelled', message: `${req.user.email} cancelled RFQ #${id}`, entityType: 'rfq', entityId: String(id) });

        res.json({ message: 'RFQ cancelled successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all bids for an RFQ
exports.getRFQBids = async (req, res) => {
    try {
        const { id } = req.params;
        const { tenantId } = req.user;

        // Check if RFQ exists and belongs to tenant
        const rfqCheck = await pool.query(
            'SELECT * FROM rfqs WHERE id = $1 AND tenant_id = $2',
            [id, tenantId]
        );

        if (rfqCheck.rows.length === 0) {
            return res.status(404).json({ error: 'RFQ not found' });
        }

        // Get bids with vendor info
        const result = await pool.query(
            `SELECT b.*, v.company_name, v.email as vendor_email, v.performance_score
             FROM bids b
             INNER JOIN vendors v ON b.vendor_id = v.id
             WHERE b.rfq_id = $1
             ORDER BY b.score DESC NULLS LAST, b.submitted_at ASC`,
            [id]
        );

        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
