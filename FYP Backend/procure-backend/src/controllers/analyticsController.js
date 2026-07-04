/**
 * =====================================================
 * ANALYTICS CONTROLLER
 * ProcureSense AI - Procurement Intelligence
 * SRS Reference: UC-08 Spend Insights & Analytics
 * =====================================================
 */

const SpendAnalysisService = require('../services/SpendAnalysisService');

// Cache to avoid hammering Gemini on every request
const analysisCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * GET /api/analytics/spend
 * Run full spend analysis for the tenant
 */
exports.getSpendAnalysis = async (req, res) => {
    try {
        const { tenantId } = req.user;
        const forceRefresh = req.query.refresh === 'true';

        // Check cache
        const cacheKey = `spend_${tenantId}`;
        const cached = analysisCache.get(cacheKey);
        if (cached && !forceRefresh && (Date.now() - cached.timestamp) < CACHE_TTL) {
            console.log(`📦 Returning cached spend analysis for tenant ${tenantId}`);
            return res.json({ ...cached.data, cached: true });
        }

        console.log(`🤖 Starting spend analysis for tenant ${tenantId}`);
        const result = await SpendAnalysisService.runSpendAnalysis(tenantId);

        // Only cache AI results — don't cache rule-based fallback so next visit retries Gemini
        if (!result.usedFallback) {
            analysisCache.set(cacheKey, { data: result, timestamp: Date.now() });
        } else {
            console.log('⚠️ Fallback result — not caching, next request will retry Gemini');
        }

        res.json({ ...result, cached: false });

    } catch (error) {
        console.error('❌ Spend analysis error:', error);
        res.status(500).json({
            error: 'Spend analysis failed',
            message: error.message
        });
    }
};

/**
 * GET /api/analytics/spend/summary
 * Quick summary stats only (no AI, fast response)
 */
exports.getSpendSummary = async (req, res) => {
    try {
        const { tenantId } = req.user;

        const records = await SpendAnalysisService.fetchProcurementData(tenantId);
        const stats = SpendAnalysisService.calculateSpendStats(records);

        res.json({
            total_spend: Math.round(stats.totalSpend),
            total_transactions: records.length,
            total_vendors: stats.topVendors.length,
            top_categories: stats.topCategories.slice(0, 5),
            department_breakdown: stats.departmentBreakdown,
            monthly_trend: stats.monthlyTrend,
            generated_at: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ Spend summary error:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * POST /api/analytics/spend/csv
 * Run spend analysis from uploaded CSV data (array of row objects)
 */
exports.analyzeFromCSV = async (req, res) => {
    try {
        const { records } = req.body;

        if (!records || !Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ error: 'No CSV records provided' });
        }

        if (records.length > 5000) {
            return res.status(400).json({ error: 'Too many rows. Maximum 5000 rows allowed.' });
        }

        console.log(`📂 CSV analysis: ${records.length} rows from user upload`);
        const result = await SpendAnalysisService.runSpendAnalysisFromCSV(records);

        res.json({ ...result, source: 'csv', cached: false });

    } catch (error) {
        console.error('❌ CSV spend analysis error:', error);
        res.status(500).json({ error: 'CSV analysis failed', message: error.message });
    }
};
