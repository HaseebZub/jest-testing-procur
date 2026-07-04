/**
 * =====================================================
 * VENDOR INVOICE ROUTES
 * API endpoints for vendor invoice submission
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const VendorInvoiceController = require('../controllers/VendorInvoiceController');
const { auth, authorize } = require('../middleware/auth');

// Configure multer for file uploads
const fs = require('fs');
const uploadDir = process.env.UPLOAD_DIR || 'uploads/vendor-invoices';

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'vendor-invoice-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
        }
    }
});

router.use(auth);

router.post('/submit',
    authorize('vendor'),
    upload.single('invoice_file'),
    VendorInvoiceController.submitInvoice
);

router.get('/',
    VendorInvoiceController.getVendorInvoices
);

router.get('/pending',
    authorize('procurement_officer', 'admin'),
    VendorInvoiceController.getPendingInvoices
);

router.get('/processed',
    authorize('procurement_officer', 'admin'),
    VendorInvoiceController.getProcessedInvoices
);

router.get('/admin/all',
    authorize('admin'),
    VendorInvoiceController.getAllInvoicesForAdmin
);

router.patch('/:id/status',
    authorize('procurement_officer', 'admin'),
    VendorInvoiceController.updateInvoiceStatus
);

module.exports = router;
