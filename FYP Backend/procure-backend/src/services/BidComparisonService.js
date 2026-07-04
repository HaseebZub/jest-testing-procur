const pool = require('../config/db');

/**
 * Bid Comparison Service
 * Compares and ranks bids using AI-like scoring
 */
class BidComparisonService {
    /**
     * Evaluate and score all bids for an RFQ
     */
    async evaluateBids(rfqId, tenantId) {
        // Get RFQ details
        const rfqResult = await pool.query(
            'SELECT * FROM rfqs WHERE id = $1 AND tenant_id = $2',
            [rfqId, tenantId]
        );

        if (rfqResult.rows.length === 0) {
            throw new Error('RFQ not found');
        }

        const rfq = rfqResult.rows[0];

        // Get all bids with vendor performance
        const bidsResult = await pool.query(
            `SELECT b.*, v.company_name, v.performance_score 
             FROM bids b
             INNER JOIN vendors v ON b.vendor_id = v.id
             WHERE b.rfq_id = $1`,
            [rfqId]
        );

        if (bidsResult.rows.length === 0) {
            throw new Error('No bids found for this RFQ');
        }

        const bids = bidsResult.rows;

        // Calculate scores for each bid
        const scoredBids = bids.map(bid => {
            const scores = this.calculateBidScore(bid, bids, rfq);
            return {
                ...bid,
                score: scores.totalScore,
                score_breakdown: scores
            };
        });

        // Update scores in database
        const updatePromises = scoredBids.map(bid =>
            pool.query(
                `UPDATE bids 
                 SET score = $1, score_breakdown = $2, status = 'under_review'
                 WHERE id = $3`,
                [bid.score, JSON.stringify(bid.score_breakdown), bid.id]
            )
        );

        await Promise.all(updatePromises);

        // Sort by score (highest first)
        scoredBids.sort((a, b) => b.score - a.score);

        return scoredBids;
    }

    /**
     * Calculate score for a single bid
     * Scoring criteria:
     * - Price (40%): Lower is better (uses total_amount from item-level calculation)
     * - Delivery Time (30%): Faster is better (uses max delivery_time from items)
     * - Vendor Performance (30%): Higher is better
     */
    calculateBidScore(bid, allBids, rfq) {
        const weights = {
            price: 0.40,
            delivery: 0.30,
            vendor: 0.30
        };

        // Price Score (normalized, inverted - lower price = higher score)
        // Uses total_amount which includes item-level pricing + tax + fees
        const prices = allBids.map(b => parseFloat(b.total_amount || b.amount));
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const priceRange = maxPrice - minPrice || 1;
        const normalizedPrice = (maxPrice - parseFloat(bid.total_amount || bid.amount)) / priceRange;
        const priceScore = normalizedPrice * 100;

        // Delivery Time Score (normalized, inverted - faster = higher score)
        // Uses max delivery_time calculated from item-level deliveryDays
        const deliveryTimes = allBids.map(b => parseInt(b.delivery_time));
        const minDelivery = Math.min(...deliveryTimes);
        const maxDelivery = Math.max(...deliveryTimes);
        const deliveryRange = maxDelivery - minDelivery || 1;
        const normalizedDelivery = (maxDelivery - parseInt(bid.delivery_time)) / deliveryRange;
        const deliveryScore = normalizedDelivery * 100;

        // Vendor Performance Score (0-100)
        const vendorScore = parseFloat(bid.performance_score || 50);

        // Calculate weighted total
        const totalScore = (
            priceScore * weights.price +
            deliveryScore * weights.delivery +
            vendorScore * weights.vendor
        );

        return {
            priceScore: parseFloat(priceScore.toFixed(2)),
            deliveryScore: parseFloat(deliveryScore.toFixed(2)),
            vendorScore: parseFloat(vendorScore.toFixed(2)),
            totalScore: parseFloat(totalScore.toFixed(4)),
            weights: weights,
            details: {
                bidAmount: parseFloat(bid.total_amount || bid.amount),
                deliveryTime: parseInt(bid.delivery_time),
                vendorPerformance: vendorScore
            }
        };
    }

    /**
     * Compare two specific bids
     */
    async compareTwoBids(bidId1, bidId2, tenantId) {
        const result = await pool.query(
            `SELECT b.*, 
                    v.company_name,
                    v.performance_score,
                    r.tenant_id
             FROM bids b
             JOIN vendors v ON b.vendor_id = v.id
             JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.id IN ($1, $2) AND r.tenant_id = $3`,
            [bidId1, bidId2, tenantId]
        );

        if (result.rows.length !== 2) {
            throw new Error('One or both bids not found');
        }

        const [bid1, bid2] = result.rows;

        return {
            bid1: {
                ...bid1,
                score_breakdown: bid1.score_breakdown
            },
            bid2: {
                ...bid2,
                score_breakdown: bid2.score_breakdown
            },
            comparison: {
                priceDifference: parseFloat(bid2.total_amount || bid2.amount) - parseFloat(bid1.total_amount || bid1.amount),
                deliveryDifference: parseInt(bid2.delivery_time) - parseInt(bid1.delivery_time),
                scoreDifference: parseFloat(bid1.score || 0) - parseFloat(bid2.score || 0),
                recommendation: parseFloat(bid1.score || 0) > parseFloat(bid2.score || 0) ? 'bid1' : 'bid2'
            }
        };
    }

    /**
     * Get ranking of all bids for an RFQ
     */
    async getBidRanking(rfqId, tenantId) {
        const result = await pool.query(
            `SELECT b.*, 
                    v.company_name,
                    v.email as vendor_email,
                    v.performance_score,
                    RANK() OVER (ORDER BY b.score DESC NULLS LAST) as rank
             FROM bids b
             INNER JOIN vendors v ON b.vendor_id = v.id
             INNER JOIN rfqs r ON b.rfq_id = r.id
             WHERE b.rfq_id = $1 AND r.tenant_id = $2
             ORDER BY b.score DESC NULLS LAST`,
            [rfqId, tenantId]
        );

        return result.rows;
    }
}

module.exports = new BidComparisonService();
