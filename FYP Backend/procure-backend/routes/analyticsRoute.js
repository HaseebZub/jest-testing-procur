/**
 * =====================================================
 * ANALYTICS ROUTE
 * ProcureSense AI - Procurement Intelligence
 * SRS Reference: UC-08 Spend Insights & Analytics
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../src/middleware/auth');
const {
    getSpendAnalysis,
    getSpendSummary,
    analyzeFromCSV
} = require('../src/controllers/analyticsController');
const { getQuickAnalytics } = require('../src/controllers/quickAnalyticsController');
const { getUnifiedAnalysis, getUnifiedAnalysisFromCSV } = require('../src/controllers/unifiedAnalyticsController');
const { getForecastingInsights } = require('../src/controllers/forecastingController');

// All analytics routes require authentication
router.use(auth);

// ==================== NEW UNIFIED INTELLIGENCE ENDPOINTS ====================
// Quick Analytics - Instant DB-only KPIs (< 500ms target)
router.get(
    '/quick',
    authorize('procurement_officer', 'admin'),
    getQuickAnalytics
);

// Unified AI Analysis - Combined Spend + Risk Analysis (Gemini AI)
router.get(
    '/unified',
    authorize('procurement_officer', 'admin'),
    getUnifiedAnalysis
);

// Forecasting Engine - API-first with safe fallback when data is not available
router.get(
    '/forecasting',
    authorize('procurement_officer', 'admin'),
    getForecastingInsights
);

// Unified AI Analysis from CSV - Optimized for 100+ vendors
router.post(
    '/unified/csv',
    authorize('procurement_officer', 'admin'),
    getUnifiedAnalysisFromCSV
);

// ==================== LEGACY ENDPOINTS (Still Active) ====================
// Spend Analysis - Full AI Analysis (Procurement Officer + Admin)
router.get(
    '/spend',
    authorize('procurement_officer', 'admin'),
    getSpendAnalysis
);

// Spend Summary - Quick stats without AI (All roles)
router.get(
    '/spend/summary',
    authorize('procurement_officer', 'admin'),
    getSpendSummary
);

// CSV Upload Analysis - Run spend analysis from uploaded CSV data
router.post(
    '/spend/csv',
    authorize('procurement_officer', 'admin'),
    analyzeFromCSV
);

module.exports = router;
