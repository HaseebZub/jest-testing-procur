/**
 * =====================================================
 * INVOICE MATCHING API ROUTES
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const { body, param, query } = require('express-validator');
const InvoiceMatchingController = require('../controllers/InvoiceMatchingController');
const { auth, authorize } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.memoryStorage(); // Store in memory for processing
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB max
        files: 2 // Max 2 files
    },
    fileFilter: (req, file, cb) => {
        // Accept images and PDFs only
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PNG, JPEG, JPG, and PDF are allowed.'));
        }
    }
});

// =====================================================
// VALIDATION MIDDLEWARE
// =====================================================

const validateCompareInvoices = [
    // No body validation needed for file upload
    // Files are validated by multer
];

const validateGetComparison = [
    param('id').isInt().withMessage('Comparison ID must be an integer')
];

const validateGetComparisons = [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('status').optional().isIn(['pending', 'matched', 'partially_matched', 'mismatched', 'approved', 'flagged'])
        .withMessage('Invalid status')
];

const validateApproveComparison = [
    param('id').isInt().withMessage('Comparison ID must be an integer'),
    body('comments').optional().isString().trim()
];

const validateFlagComparison = [
    param('id').isInt().withMessage('Comparison ID must be an integer'),
    body('reason').notEmpty().withMessage('Reason is required').isString().trim()
];

// =====================================================
// ROUTES
// =====================================================

/**
 * @route   POST /api/invoice-matching/compare
 * @desc    Upload and compare two invoices
 * @access  Private (procurement_officer/admin)
 */
router.post(
    '/compare',
    auth,
    authorize('procurement_officer', 'admin'),
    upload.array('invoices', 2),
    validateCompareInvoices,
    InvoiceMatchingController.compareInvoices
);

/**
 * @route   GET /api/invoice-matching/comparison/:id
 * @desc    Get comparison details by ID
 */
router.get(
    '/comparison/:id',
    auth,
    validateGetComparison,
    InvoiceMatchingController.getComparisonById
);

/**
 * @route   GET /api/invoice-matching/comparisons
 * @desc    Get all comparisons for current user/tenant
 */
router.get(
    '/comparisons',
    auth,
    validateGetComparisons,
    InvoiceMatchingController.getComparisons
);

/**
 * @route   PATCH /api/invoice-matching/comparison/:id/approve
 * @desc    Approve a comparison
 */
router.patch(
    '/comparison/:id/approve',
    auth,
    authorize('procurement_officer', 'admin'),
    validateApproveComparison,
    InvoiceMatchingController.approveComparison
);

/**
 * @route   PATCH /api/invoice-matching/comparison/:id/flag
 * @desc    Flag a comparison for review
 */
router.patch(
    '/comparison/:id/flag',
    auth,
    authorize('procurement_officer', 'admin'),
    validateFlagComparison,
    InvoiceMatchingController.flagComparison
);

// =====================================================
// ERROR HANDLING MIDDLEWARE
// =====================================================

router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File size too large. Maximum size is 10MB.'
            });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                message: 'Too many files. Please upload exactly 2 invoices.'
            });
        }
    }

    return res.status(400).json({
        success: false,
        message: error.message
    });
});

module.exports = router;
