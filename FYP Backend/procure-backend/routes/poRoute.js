const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const { createPO, getPOs, getPOById, updatePOStatus, respondToPO } = require('../src/controllers/poController');

// All routes require authentication
router.use(auth);

// Create a new PO (procurement_officer / admin)
router.post('/', authorize('procurement_officer', 'admin'), createPO);

// Get POs (admin = all, procurement_officer = own)
router.get('/', getPOs);

// Get single PO
router.get('/:id', getPOById);

// Admin: approve or reject a PO
router.patch('/:id/status', authorize('admin'), updatePOStatus);

// Vendor: respond to approved PO (accepted/declined/in_progress)
router.patch('/:id/respond', authorize('vendor'), respondToPO);

module.exports = router;
