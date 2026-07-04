/**
 * Quick Analytics Controller
 * Provides INSTANT database-only analytics (< 500ms target)
 * No AI processing - pure SQL aggregations for fast page load
 */

const pool = require('../config/db');

/**
 * GET /api/analytics/quick
 * Returns instant KPIs and chart data from database
 */
async function getQuickAnalytics(req, res) {
    try {
        const tenantId = req.user.tenantId;
        const userId = req.user.userId;

        // Fetch all bids with vendor and RFQ data in one query
        const bidsQuery = `
            SELECT 
                b.id,
                b.amount,
                b.delivery_time,
                b.status,
                b.submitted_at as created_at,
                v.id as vendor_id,
                v.company_name as vendor_name,
                v.category as vendor_category,
                r.title as rfq_title,
                r.category as rfq_category,
                r.department
            FROM bids b
            INNER JOIN vendors v ON b.vendor_id = v.id
            INNER JOIN rfqs r ON b.rfq_id = r.id
            WHERE r.tenant_id = $1 AND b.status IN ('accepted', 'submitted', 'under_review')
            ORDER BY b.submitted_at DESC
        `;

        const result = await pool.query(bidsQuery, [tenantId]);
        const bids = result.rows;

        if (bids.length === 0) {
            return res.json({
                total_spend: 0,
                avg_spend_per_vendor: 0,
                top_vendor_spend_pct: 0,
                total_transactions: 0,
                top_vendors: [],
                top_categories: [],
                monthly_trend: [],
                vendor_monthly_trend: [],
                available_years: [],
                vendor_details: [],
                generated_at: new Date().toISOString()
            });
        }

        // Calculate Total Spend (all amounts assumed to be in PKR)
        const totalSpend = bids.reduce((sum, bid) => sum + parseFloat(bid.amount), 0);

        // Calculate Spend by Vendor
        const vendorSpend = {};
        bids.forEach(bid => {
            const vendorName = bid.vendor_name;
            const category = bid.vendor_category || 'General';
            const spend = parseFloat(bid.amount);

            if (!vendorSpend[vendorName]) {
                vendorSpend[vendorName] = { 
                    vendor_name: vendorName, 
                    category: category,
                    vendor_id: bid.vendor_id,
                    total_spend: 0,
                    transaction_count: 0
                };
            }
            vendorSpend[vendorName].total_spend += spend;
            vendorSpend[vendorName].transaction_count += 1;
        });

        const vendorArray = Object.values(vendorSpend).sort((a, b) => b.total_spend - a.total_spend);

        // Calculate Avg Spend per Vendor (KPI 2)
        const avgSpendPerVendor = vendorArray.length > 0 ? totalSpend / vendorArray.length : 0;

        // Calculate Top Vendor Percentage (KPI 3)
        const topVendorSpend = vendorArray.length > 0 ? vendorArray[0].total_spend : 0;
        const topVendorPct = totalSpend > 0 ? Math.round((topVendorSpend / totalSpend) * 100) : 0;

        // Top 10 Vendors for chart
        const topVendors = vendorArray.slice(0, 10);

        // Calculate Spend by Category
        const categorySpend = {};
        bids.forEach(bid => {
            const category = bid.rfq_category || bid.vendor_category || 'General';
            const spend = parseFloat(bid.amount);
            categorySpend[category] = (categorySpend[category] || 0) + spend;
        });

        const topCategories = Object.entries(categorySpend)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);

        // Calculate Monthly Trend (last 6 months)
        const monthlySpend = {};
        const vendorMonthlySpend = {};
        const availableYearsSet = new Set();
        bids.forEach(bid => {
            const date = new Date(bid.created_at);
            const year = date.getFullYear();
            const month = date.getMonth() + 1;
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const spend = parseFloat(bid.amount);
            monthlySpend[monthKey] = (monthlySpend[monthKey] || 0) + spend;

            availableYearsSet.add(year);
            const vendorMonthKey = `${bid.vendor_name}__${year}-${String(month).padStart(2, '0')}`;
            if (!vendorMonthlySpend[vendorMonthKey]) {
                vendorMonthlySpend[vendorMonthKey] = {
                    vendor_name: bid.vendor_name,
                    year,
                    month,
                    spend: 0
                };
            }
            vendorMonthlySpend[vendorMonthKey].spend += spend;
        });

        const monthlyTrend = Object.entries(monthlySpend)
            .map(([month, spend]) => ({ month, spend }))
            .sort((a, b) => a.month.localeCompare(b.month))
            .slice(-6);

        // Vendor Details for unified table (with placeholder risk)
        const vendorDetails = vendorArray.slice(0, 20).map(v => ({
            vendor_name: v.vendor_name,
            category: v.category,
            total_spend: Math.round(v.total_spend),
            risk_level: 'Loading' // Will be replaced by AI analysis
        }));

        // Response payload
        res.json({
            total_spend: Math.round(totalSpend),
            avg_spend_per_vendor: Math.round(avgSpendPerVendor),
            top_vendor_spend_pct: topVendorPct,
            total_transactions: bids.length,
            top_vendors: topVendors.map(v => ({
                vendor_name: v.vendor_name,
                total_spend: Math.round(v.total_spend),
                category: v.category
            })),
            top_categories: topCategories.map(c => ({
                name: c.name,
                value: Math.round(c.value)
            })),
            monthly_trend: monthlyTrend.map(m => ({
                month: m.month,
                spend: Math.round(m.spend)
            })),
            vendor_monthly_trend: Object.values(vendorMonthlySpend)
                .map(v => ({
                    vendor_name: v.vendor_name,
                    year: v.year,
                    month: v.month,
                    spend: Math.round(v.spend)
                }))
                .sort((a, b) => (a.year - b.year) || (a.month - b.month) || a.vendor_name.localeCompare(b.vendor_name)),
            available_years: Array.from(availableYearsSet).sort((a, b) => a - b),
            vendor_details: vendorDetails,
            generated_at: new Date().toISOString()
        });

    } catch (error) {
        console.error('Quick analytics error:', error);
        res.status(500).json({ 
            error: 'Failed to fetch quick analytics',
            message: error.message
        });
    }
}

module.exports = {
    getQuickAnalytics
};
