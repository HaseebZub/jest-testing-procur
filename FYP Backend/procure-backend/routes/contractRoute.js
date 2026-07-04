const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const {
    createContract,
    getContracts,
    getContractById,
    updateContract,
    approveContract,
    rejectContract,
    terminateContract,
    renewContract,
    getPendingContracts,
    getVendorContracts,
    getContractStats,
    deleteContract
} = require('../src/controllers/contractController');

// All routes require authentication
router.use(auth);

// Get contract statistics
router.get('/stats', getContractStats);

// Admin only - Get pending contracts
router.get('/pending/list', authorize('admin'), getPendingContracts);

// Get all contracts
router.get('/', getContracts);

// Create contract
router.post('/',
    authorize('procurement_officer', 'admin'),
    createContract
);

// Get vendor contracts
router.get('/vendor/:vendorId', getVendorContracts);

// Get contract by ID
router.get('/:id', getContractById);

// Update contract (before approval)
router.put('/:id',
    authorize('procurement_officer', 'admin'),
    updateContract
);

// Delete contract (pending only)
router.delete('/:id',
    authorize('procurement_officer', 'admin'),
    deleteContract
);

// Admin only routes
router.post('/:id/approve',
    authorize('admin'),
    approveContract
);

router.post('/:id/reject',
    authorize('admin'),
    rejectContract
);

router.post('/:id/terminate',
    authorize('admin'),
    terminateContract
);

// Procurement officer - Request renewal
router.post('/:id/renew',
    authorize('procurement_officer', 'admin'),
    renewContract
);

// Contract PDF download — generates a summary PDF on the fly
router.get('/:id/pdf', async (req, res) => {
    try {
        const { tenantId } = req.user;
        const { id } = req.params;
        const pool = require('../src/config/db');
        const result = await pool.query(
            `SELECT * FROM contracts WHERE id = $1 AND tenant_id = $2`,
            [id, tenantId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Contract not found' });
        }
        const c = result.rows[0];
        const content = [
            `CONTRACT SUMMARY`,
            `================`,
            `Contract #: ${c.contract_number || c.id}`,
            `Title: ${c.title || 'N/A'}`,
            `Vendor: ${c.vendor_name || 'N/A'}`,
            `Value: ${c.currency || 'USD'} ${Number(c.value || 0).toLocaleString()}`,
            `Start: ${c.start_date ? new Date(c.start_date).toLocaleDateString() : 'N/A'}`,
            `End: ${c.end_date ? new Date(c.end_date).toLocaleDateString() : 'N/A'}`,
            `Status: ${c.status || 'N/A'}`,
            ``,
            `Terms:`,
            c.terms || 'No terms specified.',
            ``,
            `Generated: ${new Date().toISOString()}`
        ].join('\n');

        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="contract-${c.contract_number || c.id}.txt"`);
        res.send(content);
    } catch (err) {
        console.error('Contract PDF error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
