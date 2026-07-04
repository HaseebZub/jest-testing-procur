const pool = require('../config/db');

const buildRecentMonths = (months = 6) => {
    const now = new Date();
    const result = [];
    for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        result.push({ month: d.toLocaleDateString('en-US', { month: 'short' }) });
    }
    return result;
};

const resolveVendorForUser = async (tenantId, userId) => {
    const vendorLookup = await pool.query(
        `SELECT id, company_name
         FROM vendors
         WHERE tenant_id = $1 AND user_id = $2
         ORDER BY id ASC
         LIMIT 1`,
        [tenantId, userId]
    );

    if (vendorLookup.rows.length === 0) {
        return null;
    }

    return {
        id: vendorLookup.rows[0].id,
        companyName: vendorLookup.rows[0].company_name || null
    };
};

/**
 * Get RFQ and Bid Statistics for Dashboard
 * Returns ALL-TIME total counts + this-month trend compared to previous month
 */
exports.getDashboardStatistics = async (req, res) => {
    try {
        const { tenantId, role, id: userId, vendorId } = req.user;
        // For vendors: bids.vendor_id → vendors.id, use vendorId from JWT
        const vId = (role === 'vendor') ? (vendorId || userId) : userId;

        // Date ranges for trend calculation only
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        let totalRFQCount, thisMonthRFQ, prevMonthRFQ;
        let totalBidsCount, thisMonthBids, prevMonthBids;
        let urgentRFQCount;

        if (role === 'vendor') {
            // Total all-time open RFQs where vendor hasn't bid
            const totalRes = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs 
                 WHERE tenant_id = $1 AND status = 'open'
                 AND id NOT IN (SELECT rfq_id FROM bids WHERE vendor_id = $2)`,
                [tenantId, vId]
            );
            totalRFQCount = parseInt(totalRes.rows[0].count);

            // This month open RFQs
            const thisRes = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs 
                 WHERE tenant_id = $1 AND status = 'open'
                 AND created_at >= $2 AND created_at <= $3
                 AND id NOT IN (SELECT rfq_id FROM bids WHERE vendor_id = $4)`,
                [tenantId, thisMonthStart, thisMonthEnd, vId]
            );
            thisMonthRFQ = parseInt(thisRes.rows[0].count);

            // Previous month
            const prevRes = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs 
                 WHERE tenant_id = $1 AND status = 'open'
                 AND created_at >= $2 AND created_at <= $3
                 AND id NOT IN (SELECT rfq_id FROM bids WHERE vendor_id = $4)`,
                [tenantId, prevMonthStart, prevMonthEnd, vId]
            );
            prevMonthRFQ = parseInt(prevRes.rows[0].count);

            // Total all-time bids by this vendor
            const totalBidsRes = await pool.query(
                `SELECT COUNT(*) as count FROM bids WHERE vendor_id = $1`,
                [vId]
            );
            totalBidsCount = parseInt(totalBidsRes.rows[0].count);

            // This month bids
            const thisBidsRes = await pool.query(
                `SELECT COUNT(*) as count FROM bids 
                 WHERE vendor_id = $1 AND submitted_at >= $2 AND submitted_at <= $3`,
                [vId, thisMonthStart, thisMonthEnd]
            );
            thisMonthBids = parseInt(thisBidsRes.rows[0].count);

            const prevBidsRes = await pool.query(
                `SELECT COUNT(*) as count FROM bids 
                 WHERE vendor_id = $1 AND submitted_at >= $2 AND submitted_at <= $3`,
                [vId, prevMonthStart, prevMonthEnd]
            );
            prevMonthBids = parseInt(prevBidsRes.rows[0].count);

            // Urgent
            const urgentRes = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs 
                 WHERE tenant_id = $1 AND status = 'open' AND priority = 'Critical'
                 AND id NOT IN (SELECT rfq_id FROM bids WHERE vendor_id = $2)`,
                [tenantId, vId]
            );
            urgentRFQCount = parseInt(urgentRes.rows[0].count);
        } else {
            // Procurement officer: total ALL RFQs (any status)
            const totalRes = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs WHERE tenant_id = $1`,
                [tenantId]
            );
            totalRFQCount = parseInt(totalRes.rows[0].count);

            // This month RFQs
            const thisRes = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs 
                 WHERE tenant_id = $1 AND created_at >= $2 AND created_at <= $3`,
                [tenantId, thisMonthStart, thisMonthEnd]
            );
            thisMonthRFQ = parseInt(thisRes.rows[0].count);

            const prevRes = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs 
                 WHERE tenant_id = $1 AND created_at >= $2 AND created_at <= $3`,
                [tenantId, prevMonthStart, prevMonthEnd]
            );
            prevMonthRFQ = parseInt(prevRes.rows[0].count);

            // Total ALL bids
            const totalBidsRes = await pool.query(
                `SELECT COUNT(*) as count FROM bids 
                 WHERE rfq_id IN (SELECT id FROM rfqs WHERE tenant_id = $1)`,
                [tenantId]
            );
            totalBidsCount = parseInt(totalBidsRes.rows[0].count);

            // This month bids
            const thisBidsRes = await pool.query(
                `SELECT COUNT(*) as count FROM bids 
                 WHERE rfq_id IN (SELECT id FROM rfqs WHERE tenant_id = $1)
                 AND submitted_at >= $2 AND submitted_at <= $3`,
                [tenantId, thisMonthStart, thisMonthEnd]
            );
            thisMonthBids = parseInt(thisBidsRes.rows[0].count);

            const prevBidsRes = await pool.query(
                `SELECT COUNT(*) as count FROM bids 
                 WHERE rfq_id IN (SELECT id FROM rfqs WHERE tenant_id = $1)
                 AND submitted_at >= $2 AND submitted_at <= $3`,
                [tenantId, prevMonthStart, prevMonthEnd]
            );
            prevMonthBids = parseInt(prevBidsRes.rows[0].count);

            // Urgent
            const urgentRes = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs 
                 WHERE tenant_id = $1 AND status = 'open' AND priority = 'Critical'`,
                [tenantId]
            );
            urgentRFQCount = parseInt(urgentRes.rows[0].count);
        }

        const rfqTrend = thisMonthRFQ - prevMonthRFQ;
        const bidsTrend = thisMonthBids - prevMonthBids;

        res.json({
            activeRFQs: {
                count: totalRFQCount,
                trend: rfqTrend,
                trendDirection: rfqTrend > 0 ? 'up' : rfqTrend < 0 ? 'down' : 'neutral'
            },
            submittedQuotes: {
                count: totalBidsCount,
                trend: bidsTrend,
                trendDirection: bidsTrend > 0 ? 'up' : bidsTrend < 0 ? 'down' : 'neutral'
            },
            urgentRFQs: {
                count: urgentRFQCount
            }
        });
    } catch (err) {
        console.error('Error fetching dashboard statistics:', err);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Get RFQ Activity Trend Data
 * Returns RFQ counts per month for the last N months (covers all existing data)
 */
exports.getRFQTrendData = async (req, res) => {
    try {
        const { tenantId } = req.user;
        const { months = 12 } = req.query; // Default to 12 months to capture older data

        const trendData = [];
        const currentDate = new Date();

        // Generate data for last N months
        for (let i = parseInt(months) - 1; i >= 0; i--) {
            const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
            const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

            // Count RFQs for this month
            const result = await pool.query(
                `SELECT COUNT(*) as count FROM rfqs 
                 WHERE tenant_id = $1 
                 AND created_at >= $2 
                 AND created_at <= $3`,
                [tenantId, monthStart, monthEnd]
            );

            const monthName = monthDate.toLocaleDateString('en-US', { month: 'short' });
            const count = parseInt(result.rows[0].count);

            trendData.push({
                month: monthName,
                count: count,
                orders: count // For compatibility with existing chart
            });
        }

        res.json(trendData);
    } catch (err) {
        console.error('Error fetching RFQ trend data:', err);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Get Vendor-specific Dashboard Stats
 * Returns counts for RFQs, bids, invoices, contracts, and a calculated performance score
 */
exports.getVendorStats = async (req, res) => {
    try {
        const { tenantId, id: userId } = req.user;

        const vendor = await resolveVendorForUser(tenantId, userId);
        const resolvedVendorId = vendor?.id || null;
        const vendorCompanyName = vendor?.companyName || null;

        // Active RFQs are shared for all vendors in the same tenant.
        const activeRfqs = await pool.query(
            `SELECT COUNT(*) as count FROM rfqs
             WHERE tenant_id = $1 AND status = 'open'`,
            [tenantId]
        );

        // Awarded bids
        const awardedBids = resolvedVendorId
            ? await pool.query(
                `SELECT COUNT(*) as count
                 FROM bids b
                 JOIN rfqs r ON r.id = b.rfq_id
                 WHERE b.vendor_id = $1
                   AND r.tenant_id = $2
                   AND LOWER(b.status) IN ('approved', 'awarded', 'accepted')`,
                [resolvedVendorId, tenantId]
            )
            : { rows: [{ count: 0 }] };

        // Pending RFQs — RFQs where the vendor hasn't submitted a bid yet
        // This matches what the RFQ module shows as "Pending"
        const pendingBids = resolvedVendorId
            ? await pool.query(
                `SELECT COUNT(*) as count FROM rfqs
                 WHERE tenant_id = $1
                   AND status = 'open'
                   AND id NOT IN (SELECT rfq_id FROM bids WHERE vendor_id = $2)`,
                [tenantId, resolvedVendorId]
            )
            : activeRfqs;

        // Rejected bids
        const rejectedBids = resolvedVendorId
            ? await pool.query(
                `SELECT COUNT(*) as count
                 FROM bids b
                 JOIN rfqs r ON r.id = b.rfq_id
                 WHERE b.vendor_id = $1
                   AND r.tenant_id = $2
                   AND LOWER(b.status) = 'rejected'`,
                [resolvedVendorId, tenantId]
            )
            : { rows: [{ count: 0 }] };

                // Invoices scoped strictly to this vendor and tenant.
        let invoiceStats = [];
        if (resolvedVendorId) {
            const invoiceBreakdown = await pool.query(
                `SELECT LOWER(status) as status, COUNT(*) as count
                 FROM vendor_invoices
                 WHERE vendor_id = $1
                   AND tenant_id = $2
                 GROUP BY LOWER(status)`,
                [resolvedVendorId, tenantId]
            );
            invoiceStats = invoiceBreakdown.rows || [];
        }

        let invoiceTotal = invoiceStats.reduce((sum, row) => sum + parseInt(row.count || 0), 0);
        let invoiceApproved = invoiceStats
            .filter((row) => ['approved', 'paid'].includes(String(row.status || '').toLowerCase()))
            .reduce((sum, row) => sum + parseInt(row.count || 0), 0);

        // Contracts — by vendor_id first, then fallback by company name
        let contractCount = 0;
        try {
            if (resolvedVendorId) {
                const c1 = await pool.query(
                    `SELECT COUNT(*) as count
                     FROM contracts
                     WHERE tenant_id = $1
                       AND vendor_id = $2
                       AND approval_status = 'approved'`,
                    [tenantId, resolvedVendorId]
                );
                contractCount = parseInt(c1.rows[0].count);
            }
            if (resolvedVendorId && contractCount === 0 && vendorCompanyName) {
                const c2 = await pool.query(
                    `SELECT COUNT(*) as count FROM contracts
                     WHERE tenant_id = $1
                       AND approval_status = 'approved'
                       AND LOWER(vendor_name) = LOWER($2)`,
                    [tenantId, vendorCompanyName]
                );
                contractCount = parseInt(c2.rows[0].count);
            }
        } catch { /* contracts table might not exist */ }

        // Performance score calculation
        const totalBidsCount = resolvedVendorId
            ? parseInt((await pool.query(
                `SELECT COUNT(*) as count
                 FROM bids b
                 JOIN rfqs r ON r.id = b.rfq_id
                 WHERE b.vendor_id = $1
                   AND r.tenant_id = $2`,
                [resolvedVendorId, tenantId]
            )).rows[0].count)
            : 0;
        const awardedCount = parseInt(awardedBids.rows[0].count);
        const rejectedCount = parseInt(rejectedBids.rows[0].count);

        const deliveryScore = totalBidsCount > 0 ? Math.round((awardedCount / totalBidsCount) * 100) : 0;
        const qualityScore = invoiceTotal > 0 ? Math.round((invoiceApproved / invoiceTotal) * 100) : 0;
        let performanceScore = 0;
        if (totalBidsCount > 0 || invoiceTotal > 0) {
            const weights = [];
            if (totalBidsCount > 0) weights.push(deliveryScore);
            if (invoiceTotal > 0) weights.push(qualityScore);
            performanceScore = Math.round(weights.reduce((a, b) => a + b, 0) / weights.length);
        }

        // Monthly bid trend — generate ALL 6 months (0 for months with no bids)
        const bidTrend = [];
        try {
            const now = new Date();
            for (let i = 5; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const start = new Date(d.getFullYear(), d.getMonth(), 1);
                const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
                const monthName = d.toLocaleDateString('en-US', { month: 'short' });
                if (resolvedVendorId) {
                    const bt = await pool.query(
                        `SELECT COUNT(*) as count
                         FROM bids b
                         JOIN rfqs r ON r.id = b.rfq_id
                         WHERE b.vendor_id = $1
                           AND r.tenant_id = $2
                           AND b.submitted_at >= $3
                           AND b.submitted_at <= $4`,
                        [resolvedVendorId, tenantId, start, end]
                    );
                    bidTrend.push({ month: monthName, count: parseInt(bt.rows[0].count) });
                } else {
                    bidTrend.push({ month: monthName, count: 0 });
                }
            }
        } catch { /* ignore */ }

        res.json({
            active_rfqs: parseInt(activeRfqs.rows[0].count),
            awarded_rfqs: awardedCount,
            pending_rfqs: parseInt(pendingBids.rows[0].count),
            rejected_quotations: rejectedCount,
            invoices_submitted: invoiceTotal,
            invoices_approved: invoiceApproved,
            contract_count: contractCount,
            performance_score: performanceScore,
            delivery_score: deliveryScore,
            quality_score: qualityScore,
            invoice_stats: invoiceStats,
            bid_trend: bidTrend,
        });
    } catch (err) {
        console.error('Error fetching vendor stats:', err);
        res.status(500).json({ error: err.message });
    }
};

/**
 * GET /api/vendor-performance/my
 * Calculate real performance metrics for the logged-in vendor
 */
exports.getVendorPerformance = async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;

        const vendor = await resolveVendorForUser(tenantId, userId);
        if (!vendor) {
            return res.json({
                delivery_performance: 0,
                quality_rating: 0,
                timeliness_score: 0,
                overall_score: 0,
                avg_delay_days: 0,
                total_bids: 0,
                awarded_bids: 0,
                rejected_bids: 0,
                total_invoices: 0,
                approved_invoices: 0,
                rejected_invoices: 0,
            });
        }

        const resolvedVendorId = vendor.id;

        // Bid stats
        const totalBids = await pool.query(
            `SELECT COUNT(*) as count
             FROM bids b
             JOIN rfqs r ON r.id = b.rfq_id
             WHERE b.vendor_id = $1
               AND r.tenant_id = $2`,
            [resolvedVendorId, tenantId]
        );
        const awardedBids = await pool.query(
            `SELECT COUNT(*) as count
             FROM bids b
             JOIN rfqs r ON r.id = b.rfq_id
             WHERE b.vendor_id = $1
               AND r.tenant_id = $2
               AND LOWER(b.status) IN ('approved', 'awarded', 'accepted')`,
            [resolvedVendorId, tenantId]
        );
        const rejectedBids = await pool.query(
            `SELECT COUNT(*) as count
             FROM bids b
             JOIN rfqs r ON r.id = b.rfq_id
             WHERE b.vendor_id = $1
               AND r.tenant_id = $2
               AND LOWER(b.status) = 'rejected'`,
            [resolvedVendorId, tenantId]
        );
        const avgDelivery = await pool.query(
            `SELECT AVG(b.delivery_time) as avg_days
             FROM bids b
             JOIN rfqs r ON r.id = b.rfq_id
             WHERE b.vendor_id = $1
               AND r.tenant_id = $2`,
            [resolvedVendorId, tenantId]
        );

        // Invoice stats
        const totalInvoices = await pool.query(
            `SELECT COUNT(*) as count
             FROM vendor_invoices
             WHERE vendor_id = $1 AND tenant_id = $2`,
            [resolvedVendorId, tenantId]
        );
        const approvedInvoices = await pool.query(
            `SELECT COUNT(*) as count
             FROM vendor_invoices
             WHERE vendor_id = $1
               AND tenant_id = $2
               AND LOWER(status) IN ('approved', 'paid')`,
            [resolvedVendorId, tenantId]
        );
        const rejectedInvoices = await pool.query(
            `SELECT COUNT(*) as count
             FROM vendor_invoices
             WHERE vendor_id = $1
               AND tenant_id = $2
               AND LOWER(status) = 'rejected'`,
            [resolvedVendorId, tenantId]
        );

        const tBids = parseInt(totalBids.rows[0].count);
        const aBids = parseInt(awardedBids.rows[0].count);
        const rBids = parseInt(rejectedBids.rows[0].count);
        const tInv = parseInt(totalInvoices.rows[0].count);
        const aInv = parseInt(approvedInvoices.rows[0].count);
        const rInv = parseInt(rejectedInvoices.rows[0].count);
        const avgDays = parseFloat(avgDelivery.rows[0].avg_days) || 0;

        // Delivery Performance = bid acceptance rate
        const delivery = tBids > 0 ? Math.round((aBids / tBids) * 100) : 0;
        // Quality Rating = invoice approval rate
        const quality = tInv > 0 ? Math.round((aInv / tInv) * 100) : 0;
        // Timeliness = based on avg delivery time (lower is better; 30 days = 0%, 1 day = 100%)
        const timeliness = avgDays > 0 ? Math.max(0, Math.min(100, Math.round(100 - (avgDays - 1) * (100 / 29)))) : 0;
        // Overall = weighted average of available scores
        const scores = [];
        if (tBids > 0) scores.push(delivery);
        if (tInv > 0) scores.push(quality);
        if (avgDays > 0) scores.push(timeliness);
        const overall = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

        res.json({
            delivery_performance: delivery,
            quality_rating: quality,
            timeliness_score: timeliness,
            overall_score: overall,
            avg_delay_days: Math.round(avgDays),
            total_bids: tBids,
            awarded_bids: aBids,
            rejected_bids: rBids,
            total_invoices: tInv,
            approved_invoices: aInv,
            rejected_invoices: rInv,
        });
    } catch (err) {
        console.error('Error fetching vendor performance:', err);
        res.status(500).json({ error: err.message });
    }
};

/**
 * GET /api/vendor-performance/trend
 * Monthly performance trend for the last 6 months
 */
exports.getVendorPerformanceTrend = async (req, res) => {
    try {
        const { id: userId, tenantId } = req.user;

        const vendor = await resolveVendorForUser(tenantId, userId);
        if (!vendor) {
            return res.json(buildRecentMonths().map((m) => ({ ...m, delivery: 0, quality: 0 })));
        }

        const resolvedVendorId = vendor.id;

        const trend = [];
        const now = new Date();

        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const start = new Date(d.getFullYear(), d.getMonth(), 1);
            const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
            const monthName = d.toLocaleDateString('en-US', { month: 'short' });

            const bidsTotal = await pool.query(
                `SELECT COUNT(*) as total,
                        SUM(CASE WHEN LOWER(status) IN ('approved','awarded','accepted') THEN 1 ELSE 0 END) as awarded
                 FROM bids b
                 JOIN rfqs r ON r.id = b.rfq_id
                 WHERE b.vendor_id = $1
                   AND r.tenant_id = $2
                   AND b.submitted_at >= $3
                   AND b.submitted_at <= $4`,
                [resolvedVendorId, tenantId, start, end]
            );
            const invTotal = await pool.query(
                `SELECT COUNT(*) as total,
                        SUM(CASE WHEN LOWER(status) IN ('approved','paid') THEN 1 ELSE 0 END) as approved
                 FROM vendor_invoices
                 WHERE vendor_id = $1
                   AND tenant_id = $2
                   AND submission_date >= $3
                   AND submission_date <= $4`,
                [resolvedVendorId, tenantId, start, end]
            );

            const bt = parseInt(bidsTotal.rows[0].total);
            const ba = parseInt(bidsTotal.rows[0].awarded) || 0;
            const it = parseInt(invTotal.rows[0].total);
            const ia = parseInt(invTotal.rows[0].approved) || 0;

            // Return 0 for months with no data so all 6 months always appear in charts
            const delivery = bt > 0 ? Math.round((ba / bt) * 100) : 0;
            const quality = it > 0 ? Math.round((ia / it) * 100) : 0;

            trend.push({ month: monthName, delivery, quality });
        }

        res.json(trend);
    } catch (err) {
        console.error('Error fetching vendor performance trend:', err);
        res.status(500).json({ error: err.message });
    }
};
