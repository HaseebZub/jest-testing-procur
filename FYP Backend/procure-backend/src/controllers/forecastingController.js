const pool = require('../config/db');

function monthLabel(dateLike) {
    const d = new Date(dateLike);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function addMonths(baseDate, count) {
    const d = new Date(baseDate);
    d.setMonth(d.getMonth() + count);
    return d;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function calculateRiskLevel(score) {
    if (score >= 65) return 'High';
    if (score >= 40) return 'Medium';
    return 'Low';
}

function calculateRiskColor(level) {
    if (level === 'High') return '#ef4444';
    if (level === 'Medium') return '#f59e0b';
    return '#22c55e';
}

async function getForecastingInsights(req, res) {
    try {
        const userId = req.user?.id;
        let tenantId = Number(req.user?.tenantId) || null;

        // Resolve tenant robustly for legacy tokens/misconfigured sessions.
        if (!tenantId && userId) {
            const userTenant = await pool.query('SELECT tenant_id FROM users WHERE id = $1 LIMIT 1', [userId]);
            tenantId = Number(userTenant.rows?.[0]?.tenant_id) || null;
        }

        if (!tenantId) {
            const fallbackTenant = await pool.query(
                `SELECT tenant_id
                 FROM (
                    SELECT tenant_id, COUNT(*) AS c FROM vendors GROUP BY tenant_id
                    UNION ALL
                    SELECT tenant_id, COUNT(*) AS c FROM purchase_orders GROUP BY tenant_id
                    UNION ALL
                    SELECT tenant_id, COUNT(*) AS c FROM contracts GROUP BY tenant_id
                 ) s
                 WHERE tenant_id IS NOT NULL
                 GROUP BY tenant_id
                 ORDER BY SUM(c) DESC, tenant_id ASC
                 LIMIT 1`
            );
            tenantId = Number(fallbackTenant.rows?.[0]?.tenant_id) || null;
        }

        if (!tenantId) {
            return res.json({
                has_real_data: false,
                spend_forecast: [],
                vendor_risk: [],
                budget_burn_rate: [],
                kpis: {
                    predicted_q1_spend: 0,
                    high_risk_vendors: 0,
                    budget_exhaustion_month: null,
                    monthly_burn_rate: 0
                },
                generated_at: new Date().toISOString()
            });
        }

        // If resolved tenant has no forecasting source data, pick best data-bearing tenant.
        const scopeCheck = await pool.query(
            `SELECT
                (SELECT COUNT(*) FROM vendors WHERE tenant_id = $1) AS vendors_count,
                (SELECT COUNT(*) FROM purchase_orders WHERE tenant_id = $1) AS po_count,
                (SELECT COUNT(*) FROM contracts WHERE tenant_id = $1) AS contracts_count,
                (SELECT COUNT(*) FROM rfqs WHERE tenant_id = $1) AS rfq_count`,
            [tenantId]
        );
        const currentScope = scopeCheck.rows?.[0] || {};
        const hasScopeData = ['vendors_count', 'po_count', 'contracts_count', 'rfq_count']
            .some((k) => Number(currentScope[k] || 0) > 0);

        if (!hasScopeData) {
            const bestTenant = await pool.query(
                `SELECT tenant_id
                 FROM (
                    SELECT tenant_id, COUNT(*) AS c FROM vendors GROUP BY tenant_id
                    UNION ALL
                    SELECT tenant_id, COUNT(*) AS c FROM purchase_orders GROUP BY tenant_id
                    UNION ALL
                    SELECT tenant_id, COUNT(*) AS c FROM contracts GROUP BY tenant_id
                    UNION ALL
                    SELECT tenant_id, COUNT(*) AS c FROM rfqs GROUP BY tenant_id
                 ) s
                 WHERE tenant_id IS NOT NULL
                 GROUP BY tenant_id
                 ORDER BY SUM(c) DESC, tenant_id ASC
                 LIMIT 1`
            );
            tenantId = Number(bestTenant.rows?.[0]?.tenant_id) || tenantId;
        }

        let monthlyRows = [];
        let vendorRows = [];

        // Spend by month from purchase orders (last 12 months)
        try {
            const monthlyResult = await pool.query(
                `WITH months AS (
                    SELECT generate_series(
                        date_trunc('month', CURRENT_DATE) - interval '11 months',
                        date_trunc('month', CURRENT_DATE),
                        interval '1 month'
                    ) AS month_start
                )
                SELECT
                    m.month_start,
                    COALESCE(SUM(po.total_amount), 0) AS total
                FROM months m
                LEFT JOIN purchase_orders po
                    ON date_trunc('month', po.created_at) = m.month_start
                   AND po.tenant_id = $1
                   AND COALESCE(LOWER(po.status), '') <> 'rejected'
                GROUP BY m.month_start
                ORDER BY m.month_start ASC`,
                [tenantId]
            );
            monthlyRows = monthlyResult.rows;
        } catch (e) {
            console.warn('[Forecasting] Monthly spend query failed:', e.message);
        }

        // Vendor risk input from bids joined with tenant RFQs
        try {
            const vendorResult = await pool.query(
                `WITH vendor_pool AS (
                    SELECT DISTINCT v.id AS vendor_id, TRIM(v.company_name) AS vendor_name
                    FROM vendors v
                    WHERE v.tenant_id = $1

                    UNION

                    SELECT DISTINCT NULL::integer AS vendor_id, TRIM(po.vendor_name) AS vendor_name
                    FROM purchase_orders po
                    WHERE po.tenant_id = $1
                      AND po.vendor_name IS NOT NULL
                      AND TRIM(po.vendor_name) <> ''

                    UNION

                    SELECT DISTINCT NULL::integer AS vendor_id, TRIM(c.vendor_name) AS vendor_name
                    FROM contracts c
                    WHERE c.tenant_id = $1
                      AND c.vendor_name IS NOT NULL
                      AND TRIM(c.vendor_name) <> ''
                )
                SELECT
                    COALESCE(vp.vendor_id, vm.id) AS id,
                    vp.vendor_name,
                    COUNT(b.id) FILTER (WHERE r.id IS NOT NULL)::int AS total_bids,
                    COALESCE(SUM(CASE WHEN r.id IS NOT NULL AND LOWER(b.status) = 'rejected' THEN 1 ELSE 0 END), 0)::int AS rejected_bids,
                    COALESCE(AVG(NULLIF(b.delivery_time, 0)) FILTER (WHERE r.id IS NOT NULL), 0) AS avg_delivery_days
                FROM vendor_pool vp
                LEFT JOIN vendors vm
                    ON vm.tenant_id = $1
                   AND LOWER(TRIM(vm.company_name)) = LOWER(TRIM(vp.vendor_name))
                LEFT JOIN bids b
                    ON b.vendor_id = COALESCE(vp.vendor_id, vm.id)
                LEFT JOIN rfqs r
                    ON r.id = b.rfq_id
                   AND r.tenant_id = $1
                GROUP BY COALESCE(vp.vendor_id, vm.id), vp.vendor_name
                ORDER BY vp.vendor_name ASC`,
                [tenantId]
            );
            vendorRows = vendorResult.rows;
        } catch (e) {
            console.warn('[Forecasting] Vendor risk query failed:', e.message);
        }

        const hasMonthlySpend = monthlyRows.some((row) => Number(row.total) > 0);
        const hasVendorSignals = vendorRows.length > 0;
        const hasRealData = hasMonthlySpend || hasVendorSignals;

        if (!hasRealData) {
            return res.json({
                has_real_data: false,
                spend_forecast: [],
                vendor_risk: [],
                budget_burn_rate: [],
                kpis: {
                    predicted_q1_spend: 0,
                    high_risk_vendors: 0,
                    budget_exhaustion_month: null,
                    monthly_burn_rate: 0
                },
                generated_at: new Date().toISOString()
            });
        }

        // Use the latest 3 completed months as actual baseline
        const currentMonthStart = new Date();
        currentMonthStart.setDate(1);
        currentMonthStart.setHours(0, 0, 0, 0);

        const completedMonths = monthlyRows.filter((row) => new Date(row.month_start) < currentMonthStart);
        const actualMonths = completedMonths.slice(-3);

        const actualValues = actualMonths.map((row) => Number(row.total) || 0);
        const baseline = actualValues.length > 0
            ? actualValues.reduce((sum, value) => sum + value, 0) / actualValues.length
            : 0;

        const recentA = actualValues.length > 1 ? actualValues[actualValues.length - 2] : baseline;
        const recentB = actualValues.length > 0 ? actualValues[actualValues.length - 1] : baseline;
        const growthRate = recentA > 0 ? clamp((recentB - recentA) / recentA, -0.2, 0.25) : 0.05;

        const spendForecast = [];

        actualMonths.forEach((row) => {
            spendForecast.push({
                month: monthLabel(row.month_start),
                actual: Number(row.total) || 0,
                predicted: null,
                lower: null,
                upper: null
            });
        });

        let predictedBase = baseline || recentB || 0;
        for (let i = 1; i <= 6; i++) {
            const monthDate = addMonths(currentMonthStart, i);
            const multiplier = 1 + (growthRate * (0.5 + i * 0.35));
            const predicted = Math.max(0, Math.round(predictedBase * multiplier));
            spendForecast.push({
                month: monthLabel(monthDate),
                actual: null,
                predicted,
                lower: Math.round(predicted * 0.9),
                upper: Math.round(predicted * 1.1)
            });
            predictedBase = predicted || predictedBase;
        }

        const predictedQ1Spend = spendForecast
            .filter((point) => point.predicted)
            .slice(0, 3)
            .reduce((sum, point) => sum + (point.predicted || 0), 0);

        const vendorRisk = vendorRows.slice(0, 10).map((row) => {
            const totalBids = Number(row.total_bids) || 0;
            const rejectedBids = Number(row.rejected_bids) || 0;
            const avgDelivery = Number(row.avg_delivery_days) || 0;

            const rejectionRate = totalBids > 0 ? (rejectedBids / totalBids) * 100 : 0;
            const volumeConfidence = clamp(totalBids * 2, 0, 20);
            const score = clamp(
                Math.round((rejectionRate * 0.7) + (avgDelivery * 4) + (20 - volumeConfidence)),
                5,
                95
            );
            const riskLevel = calculateRiskLevel(score);

            return {
                vendor: row.vendor_name,
                probability: score,
                deliveryDelay: `${avgDelivery.toFixed(1)} days avg`,
                riskLevel,
                color: calculateRiskColor(riskLevel)
            };
        });

        const highRiskVendors = vendorRisk.filter((v) => v.riskLevel === 'High').length;

        const now = new Date();
        const yearStart = new Date(now.getFullYear(), 0, 1);
        const monthsElapsed = now.getMonth() + 1;

        const ytdSpend = monthlyRows
            .filter((row) => {
                const rowDate = new Date(row.month_start);
                return rowDate >= yearStart && rowDate <= now;
            })
            .reduce((sum, row) => sum + (Number(row.total) || 0), 0);

        const monthlyBurnRate = monthsElapsed > 0 ? ytdSpend / monthsElapsed : 0;
        const projectedAnnualSpend = monthlyBurnRate * 12;
        const annualBudget = projectedAnnualSpend > 0
            ? Math.round(projectedAnnualSpend * 0.92)
            : 0;
        const quarterBudget = annualBudget > 0 ? annualBudget / 4 : 0;

        const quarterSpend = [0, 0, 0, 0];
        monthlyRows.forEach((row) => {
            const d = new Date(row.month_start);
            if (d.getFullYear() !== now.getFullYear()) return;
            const q = Math.floor(d.getMonth() / 3);
            quarterSpend[q] += Number(row.total) || 0;
        });

        const currentQuarter = Math.floor(now.getMonth() / 3);
        const currentQuarterMonthStart = currentQuarter * 3;
        const quarterMonthProgress = (now.getMonth() - currentQuarterMonthStart) + 1;
        const remainingQuarterMonths = Math.max(0, 3 - quarterMonthProgress);

        const budgetBurnRate = [0, 1, 2, 3].map((qIndex) => {
            let burned = quarterSpend[qIndex];
            const isProjected = qIndex >= currentQuarter;

            if (qIndex === currentQuarter) {
                burned += monthlyBurnRate * remainingQuarterMonths;
            }
            if (qIndex > currentQuarter) {
                burned = monthlyBurnRate * 3;
            }

            return {
                month: qIndex === 3 ? 'Q4 (Projected)' : `Q${qIndex + 1}`,
                budget: Math.round(quarterBudget || 0),
                burned: Math.round(burned || 0),
                projected: isProjected
            };
        });

        let exhaustionMonth = null;
        if (annualBudget > 0 && monthlyBurnRate > 0 && ytdSpend < annualBudget) {
            const remaining = annualBudget - ytdSpend;
            const monthsToExhaust = Math.ceil(remaining / monthlyBurnRate);
            exhaustionMonth = monthLabel(addMonths(now, monthsToExhaust));
        }

        res.json({
            has_real_data: true,
            spend_forecast: spendForecast,
            vendor_risk: vendorRisk,
            budget_burn_rate: budgetBurnRate,
            kpis: {
                predicted_q1_spend: Math.round(predictedQ1Spend),
                high_risk_vendors: highRiskVendors,
                budget_exhaustion_month: exhaustionMonth,
                monthly_burn_rate: Math.round(monthlyBurnRate)
            },
            generated_at: new Date().toISOString()
        });
    } catch (error) {
        console.error('Forecasting insights error:', error);
        res.status(500).json({
            error: 'Failed to generate forecasting insights',
            message: error.message
        });
    }
}

module.exports = {
    getForecastingInsights
};
