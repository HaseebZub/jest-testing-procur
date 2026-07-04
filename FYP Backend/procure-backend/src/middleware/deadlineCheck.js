const pool = require('../config/db');

/**
 * Deadline Validation Middleware
 * Checks if RFQ deadline has passed before allowing bid submission
 */
const checkDeadline = async (req, res, next) => {
    try {
        // Handle both JSON and FormData (after multer processes it)
        const rfqId = req.body.rfqId || (req.body.items && JSON.parse(req.body.items)[0]?.rfqId);

        if (!rfqId) {
            return res.status(400).json({ error: 'RFQ ID is required' });
        }

        // Get RFQ details
        const result = await pool.query(
            'SELECT due_date, status FROM rfqs WHERE id = $1',
            [rfqId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'RFQ not found' });
        }

        const rfq = result.rows[0];

        // Check if RFQ is still open
        if (rfq.status !== 'open') {
            return res.status(400).json({ 
                error: 'RFQ is no longer accepting bids',
                status: rfq.status
            });
        }

        // Check if deadline has passed
        const dueDate = new Date(rfq.due_date);
        const currentDate = new Date();

        if (dueDate < currentDate) {
            return res.status(400).json({ 
                error: 'RFQ deadline has passed',
                dueDate: rfq.due_date,
                currentDate: currentDate.toISOString()
            });
        }

        // Calculate hours remaining
        const hoursRemaining = (dueDate - currentDate) / (1000 * 60 * 60);
        req.hoursRemaining = Math.round(hoursRemaining * 10) / 10;

        // Add warning if deadline is approaching (less than 24 hours)
        if (hoursRemaining < 24) {
            req.deadlineWarning = {
                message: 'Deadline is approaching soon',
                hoursRemaining: req.hoursRemaining
            };
        }

        next();
    } catch (error) {
        console.error('Deadline check error:', error);
        res.status(500).json({ error: 'Error checking deadline' });
    }
};

/**
 * Deadline Check for RFQ Updates
 * Prevents updating RFQ due date to a past date
 */
const validateDueDate = (req, res, next) => {
    const { dueDate } = req.body;

    if (dueDate) {
        const due = new Date(dueDate);
        const now = new Date();

        if (due <= now) {
            return res.status(400).json({ 
                error: 'Due date must be in the future',
                providedDate: dueDate
            });
        }

        // Minimum 1 hour from now
        const minDate = new Date(now.getTime() + (60 * 60 * 1000));
        if (due < minDate) {
            return res.status(400).json({ 
                error: 'Due date must be at least 1 hour in the future'
            });
        }
    }

    next();
};

module.exports = {
    checkDeadline,
    validateDueDate
};
