const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const { validateDueDate } = require('../src/middleware/deadlineCheck');
const { uploadMultiple, processUploadedFiles } = require('../src/middleware/uploadMiddleware');
const {
    createRFQ,
    getAllRFQs,
    getRFQById,
    updateRFQ,
    deleteRFQ,
    getRFQBids
} = require('../src/controllers/rfqController');

// All routes require authentication
router.use(auth);

// RFQ management routes
router.post('/', 
    authorize('procurement_officer', 'admin'),
    uploadMultiple('attachments', 5),
    processUploadedFiles,
    validateDueDate,
    createRFQ
);

router.get('/', getAllRFQs);
router.get('/:id', getRFQById);

router.put('/:id', 
    authorize('procurement_officer', 'admin'),
    validateDueDate,
    uploadMultiple('attachments', 5),
    processUploadedFiles,
    updateRFQ
);

router.delete('/:id', 
    authorize('procurement_officer', 'admin'), 
    deleteRFQ
);

// Get bids for a specific RFQ
router.get('/:id/bids', getRFQBids);

module.exports = router;
