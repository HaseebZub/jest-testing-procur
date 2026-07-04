const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const {
    getDashboardStatistics,
    getRFQTrendData,
    getVendorStats,
    getVendorPerformance,
    getVendorPerformanceTrend
} = require('../src/controllers/dashboardController');

// All routes require authentication
router.use(auth);

// Dashboard statistics endpoint
router.get('/statistics', getDashboardStatistics);

// Vendor-specific stats for vendor dashboard home
router.get('/vendor-stats', getVendorStats);

// RFQ trend data endpoint
router.get('/trend', getRFQTrendData);

// ── Vendor Performance sub-router (mounted at /api/vendor-performance) ──
const perfRouter = express.Router();
perfRouter.use(auth);
perfRouter.get('/my', getVendorPerformance);
perfRouter.get('/trend', getVendorPerformanceTrend);

module.exports = router;
module.exports.perfRouter = perfRouter;
