const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const { checkDeadline } = require('../src/middleware/deadlineCheck');
const { uploadMultiple, processUploadedFiles } = require('../src/middleware/uploadMiddleware');
const {
    submitBid,
    updateBid,
    withdrawBid,
    getMyBids,
    evaluateBids,
    getBidRanking,
    compareBids,
    approveBid,
    rejectBid,
    getBidHistory
} = require('../src/controllers/bidController');

// All routes require authentication
router.use(auth);

// Vendor routes
router.post('/submit', 
    authorize('vendor'),
    uploadMultiple('attachments', 5), 
    processUploadedFiles,
    checkDeadline,
    submitBid
);

router.put('/:bidId/update', 
    authorize('vendor'),
    uploadMultiple('attachments', 5),
    processUploadedFiles,
    updateBid
);

router.put('/:bidId/withdraw', 
    authorize('vendor'),
    withdrawBid
);

router.get('/my-bids', 
    authorize('vendor'), 
    getMyBids
);

router.get('/:bidId/history', 
    getBidHistory
);

// Procurement officer routes
router.get('/rfq/:rfqId/evaluate', 
    authorize('procurement_officer', 'admin'), 
    evaluateBids
);

router.get('/rfq/:rfqId/ranking', 
    authorize('procurement_officer', 'admin'), 
    getBidRanking
);

router.get('/compare/:bidId1/:bidId2', 
    authorize('procurement_officer', 'admin'), 
    compareBids
);

router.put('/:bidId/approve', 
    authorize('procurement_officer', 'admin'), 
    approveBid
);

router.put('/:bidId/reject', 
    authorize('procurement_officer', 'admin'), 
    rejectBid
);

module.exports = router;