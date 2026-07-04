/**
 * =====================================================
 * SPEND ANALYSIS SERVICE
 * ProcureSense AI - Procurement Intelligence
 * 
 * Uses Rule-Based Algorithms + Gemini AI
 * SRS Reference: UC-08 - Spend Insights and Analytics
 * =====================================================
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const pool = require('../config/db');

class SpendAnalysisService {
    constructor() {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({
            model: process.env.GEMINI_MODEL || 'gemini-2.5-flash'
        });
    }

    /**
     * Fetch all procurement data for a tenant
     */
    async fetchProcurementData(tenantId) {
        const result = await pool.query(
            `SELECT 
                b.id AS bid_id,
                b.amount,
                b.delivery_time,
                b.status AS bid_status,
                b.submitted_at,
                b.score,
                v.id AS vendor_id,
                v.company_name AS vendor_name,
                v.category AS vendor_category,
                v.performance_score,
                r.id AS rfq_id,
                r.title AS rfq_title,
                r.category AS rfq_category,
                r.department,
                r.expected_budget,
                r.items,
                r.status AS rfq_status
            FROM bids b
            JOIN vendors v ON b.vendor_id = v.id
            JOIN rfqs r ON b.rfq_id = r.id
            WHERE r.tenant_id = $1
            ORDER BY b.submitted_at DESC`,
            [tenantId]
        );
        return result.rows;
    }

    /**
     * Calculate spend statistics from raw data
     * @param {Array} records - procurement records
     * @param {string} matchMode - 'category' for live bids (compare within category), 'product' for CSV (exact product match)
     */
    calculateSpendStats(records, matchMode = 'category') {
        if (!records || records.length === 0) {
            return {
                totalSpend: 0,
                topVendors: [],
                topCategories: [],
                departmentBreakdown: [],
                monthlyTrend: [],
                purchaseRecords: []
            };
        }

        // Currency conversion rates to PKR (approximate)
        const toPKR = (amount, currency) => {
            const rates = { PKR: 1, USD: 280, SAR: 74.7, EUR: 305, AED: 76.2, GBP: 354, CNY: 38.5 };
            const rate = rates[(currency || 'PKR').toUpperCase().trim()] || 1;
            return parseFloat(amount || 0) * rate;
        };

        // Total spend — all amounts converted to PKR
        const totalSpend = records.reduce((sum, r) => sum + toPKR(r.amount, r.currency), 0);

        // Vendor spend aggregation
        const vendorSpendMap = {};
        records.forEach(r => {
            const key = r.vendor_name;
            if (!vendorSpendMap[key]) {
                vendorSpendMap[key] = {
                    vendor_name: r.vendor_name,
                    vendor_id: r.vendor_id,
                    total_spend: 0,
                    transaction_count: 0,
                    categories: new Set()
                };
            }
            vendorSpendMap[key].total_spend += toPKR(r.amount, r.currency);
            vendorSpendMap[key].transaction_count += 1;
            if (r.vendor_category) vendorSpendMap[key].categories.add(r.vendor_category);
        });

        const topVendors = Object.values(vendorSpendMap)
            .map(v => ({
                vendor_name: v.vendor_name,
                vendor_id: v.vendor_id,
                total_spend: Math.round(v.total_spend),
                transaction_count: v.transaction_count,
                spend_percentage: totalSpend > 0 ? ((v.total_spend / totalSpend) * 100).toFixed(1) : 0,
                category: [...v.categories][0] || 'General'
            }))
            .sort((a, b) => b.total_spend - a.total_spend)
            .slice(0, 10);

        // Category spend aggregation (from rfq_category)
        const categoryMap = {};
        records.forEach(r => {
            const key = r.rfq_category || r.vendor_category || 'General';
            if (!categoryMap[key]) categoryMap[key] = 0;
            categoryMap[key] += toPKR(r.amount, r.currency);
        });

        const topCategories = Object.entries(categoryMap)
            .map(([name, value]) => ({
                name,
                value: Math.round(value),
                percentage: totalSpend > 0 ? ((value / totalSpend) * 100).toFixed(1) : 0
            }))
            .sort((a, b) => b.value - a.value);

        // Department breakdown
        const deptMap = {};
        records.forEach(r => {
            const key = r.department || 'General';
            if (!deptMap[key]) deptMap[key] = 0;
            deptMap[key] += toPKR(r.amount, r.currency);
        });

        const departmentBreakdown = Object.entries(deptMap)
            .map(([department, spend]) => ({
                department,
                spend: Math.round(spend),
                percentage: totalSpend > 0 ? ((spend / totalSpend) * 100).toFixed(1) : 0
            }))
            .sort((a, b) => b.spend - a.spend);

        // Monthly spend trend (last 6 months)
        const monthlyMap = {};
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        records.forEach(r => {
            if (!r.submitted_at) return;
            const date = new Date(r.submitted_at);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const label = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
            if (!monthlyMap[key]) monthlyMap[key] = { month: label, spend: 0, count: 0, key };
            monthlyMap[key].spend += toPKR(r.amount, r.currency);
            monthlyMap[key].count += 1;
        });

        const monthlyTrend = Object.values(monthlyMap)
            .sort((a, b) => a.key.localeCompare(b.key))
            .slice(-6)
            .map(m => ({ month: m.month, spend: Math.round(m.spend), count: m.count }));

        // Build purchase records for AI analysis
        // Pass 1: extract unit_price_pkr for every record first
        const rawRecords = records.map(r => {
            let items = [];
            try { items = typeof r.items === 'string' ? JSON.parse(r.items) : (r.items || []); } catch { items = []; }
            
            // Handle both snake_case (CSV) and camelCase (live DB) field names
            const firstItem = items.length > 0 ? items[0] : {};
            const rawUnitPrice = parseFloat(firstItem.unit_price || firstItem.unitPrice || 0);
            const qty = parseFloat(firstItem.quantity || 1);
            const itemName = firstItem.name || firstItem.itemName || r.rfq_title || 'Unknown Item';
            
            const unitPricePKR = rawUnitPrice > 0 ? toPKR(rawUnitPrice, r.currency) : 0;
            const normalizedItemKey = (itemName || 'Unknown Item')
                .toString()
                .toLowerCase()
                .replace(/\s+/g, ' ')
                .trim();
            return {
                vendor_name: r.vendor_name,
                vendor_id: r.vendor_id,
                department: r.department || 'General',
                category: r.rfq_category || r.vendor_category || 'General',
                item_name: itemName,
                item_key: normalizedItemKey,
                quantity: qty,
                unit_price_pkr: unitPricePKR,
                total_amount_pkr: toPKR(r.amount, r.currency),
                purchase_date: r.submitted_at ? new Date(r.submitted_at).toISOString().split('T')[0] : null,
                currency: r.currency || 'PKR'
            };
        });

        // Pass 2: Compute historical average based on matchMode
        // 'category' mode: compare with other vendors in same category (for live bids with few records)
        // 'product' mode: compare with exact same product entries (for CSV with many records)
        const purchaseRecords = rawRecords.map(r => {
            let otherEntries;

            if (matchMode === 'product') {
                // CSV mode: exact product match
                otherEntries = rawRecords.filter(x =>
                    x !== r &&
                    x.item_key === r.item_key &&
                    x.unit_price_pkr > 0
                );
            } else {
                // Live bids mode: compare with other vendors in same category
                otherEntries = rawRecords.filter(x =>
                    x !== r &&
                    x.vendor_id !== r.vendor_id &&
                    x.category === r.category &&
                    x.unit_price_pkr > 0
                );
            }

            const historicalAvg = otherEntries.length > 0
                ? otherEntries.reduce((sum, x) => sum + x.unit_price_pkr, 0) / otherEntries.length
                : null;

            return {
                vendor_name: r.vendor_name,
                department: r.department,
                category: r.category,
                item_name: r.item_name,
                quantity: r.quantity,
                unit_price: r.unit_price_pkr,        // already PKR
                total_amount: r.total_amount_pkr,    // already PKR
                purchase_date: r.purchase_date,
                historical_average_price: historicalAvg ? Math.round(historicalAvg) : null
            };
        });

        const uniqueVendorCount = Object.keys(vendorSpendMap).length;
        return { totalSpend, uniqueVendorCount, topVendors, topCategories, departmentBreakdown, monthlyTrend, purchaseRecords };
    }

    /**
     * Build Gemini AI prompt for spend analysis
     */
    buildGeminiPrompt(purchaseRecords, stats) {
        return `You are a procurement AI assistant analyzing a company's purchase order dataset. Your task is to generate actionable insights and anomaly detection for cost optimization.

BACKEND-PROVIDED STATISTICS (DO NOT RECALCULATE):
- Total Spend: PKR ${Math.round(stats.totalSpend).toLocaleString()}
- Total Vendors: ${stats.uniqueVendorCount}
- Total Transactions: ${purchaseRecords.length}
- Top Categories: ${stats.topCategories.slice(0, 3).map(c => c.name).join(', ')}
- Top Departments: ${stats.departmentBreakdown.slice(0, 3).map(d => d.department).join(', ')}

PURCHASE RECORDS WITH BACKEND-CALCULATED HISTORICAL AVERAGES:
(unit_price and historical_average_price are already converted to PKR)
${JSON.stringify(purchaseRecords.slice(0, 50), null, 2)}

INSTRUCTIONS:

1. Only use the structured dataset provided. Do NOT recalculate totals, averages, or currency conversions — backend math is correct. Do NOT invent historical averages — use the historical_average_price field provided.

2. Detect anomalies (mark exactly 5–8 maximum, prioritize largest potential savings):
    - High Risk: unit_price > 25% above historical_average_price
    - Medium Risk: unit_price 20–25% above historical_average_price
    - Low Risk: unit_price 15–20% above historical_average_price
   - Skip records where historical_average_price is null (no comparison baseline)

3. For each anomaly output: vendor name, item name, unit_price (PKR), historical_average_price (PKR), % difference, potential_savings (PKR), risk_level, suggestion.

4. potential_savings = (unit_price - historical_average_price) × quantity

5. Identify cost-saving opportunities: vendor consolidation, bulk purchase, category negotiation.

6. OUTPUT FORMAT — Return ONLY valid JSON, no markdown, no explanation text:
{
  "summary": "2-3 sentence executive summary referencing backend-provided total spend and vendor count",
  "anomalies_detected": [
    {
      "item": "item name",
      "vendor": "vendor name",
      "issue": "Price X% above historical average of PKR Y",
      "risk_level": "High | Medium | Low",
      "potential_savings": number
    }
  ],
  "cost_saving_opportunities": [
    {
      "recommendation": "specific actionable recommendation",
      "estimated_savings": number,
      "priority": "Low | Medium | High"
    }
  ],
  "strategic_recommendations": [
    "recommendation 1",
    "recommendation 2",
    "recommendation 3"
  ]
}

CRITICAL RULES:
- Do NOT invent historical_average_price values — only use what is in the data.
- Do NOT say vendor count is different from the backend-provided value (${stats.uniqueVendorCount} vendors).
- Return ONLY the JSON object. No markdown fences. No trailing commas.`;
    }

    /**
     * Get AI insights from Gemini
     */
    async getGeminiInsights(purchaseRecords, stats) {
        try {
            if (!purchaseRecords || purchaseRecords.length === 0) {
                return {
                    summary: 'Insufficient procurement data for analysis. Please add more transactions.',
                    anomalies_detected: [],
                    cost_saving_opportunities: [],
                    strategic_recommendations: ['Add more procurement transactions to enable AI analysis']
                };
            }

            const prompt = this.buildGeminiPrompt(purchaseRecords, stats);
            const geminiTimeoutMs = Math.max(0, parseInt(process.env.GEMINI_TIMEOUT_MS || '0', 10) || 0);
            let result;
            let lastError;

            // Single attempt — if rate-limited, wait 60s then try once more before fallback
            for (let attempt = 1; attempt <= 2; attempt++) {
                try {
                    if (geminiTimeoutMs > 0) {
                        const timeoutPromise = new Promise((_, reject) =>
                            setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), geminiTimeoutMs)
                        );
                        result = await Promise.race([
                            this.model.generateContent(prompt),
                            timeoutPromise
                        ]);
                    } else {
                        result = await this.model.generateContent(prompt);
                    }
                    break; // success
                } catch (error) {
                    lastError = error;
                    const msg = error.message || '';
                    if (msg.includes('GEMINI_TIMEOUT')) {
                        console.warn(`⚠️ Gemini timeout`);
                        break;
                    }
                    if (msg.includes('429') || msg.includes('quota') || msg.includes('503') || msg.includes('overloaded')) {
                        if (attempt === 1) {
                            console.warn(`⚠️ Gemini rate-limited — waiting 60s before retry...`);
                            await new Promise(r => setTimeout(r, 60000));
                        }
                    } else {
                        throw error;
                    }
                }
            }

            if (!result) {
                console.warn('⚠️ Gemini unavailable after retries — using rule-based fallback');
                return this.fallbackInsights(purchaseRecords, stats);
            }

            const text = result.response.text();

            // Robust JSON extraction — handles markdown fences, trailing commas, truncation
            let cleanedText = text
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '')
                .trim();

            // Extract only the outermost { ... } block in case of extra text
            const jsonStart = cleanedText.indexOf('{');
            const jsonEnd = cleanedText.lastIndexOf('}');
            if (jsonStart !== -1 && jsonEnd !== -1) {
                cleanedText = cleanedText.substring(jsonStart, jsonEnd + 1);
            }

            // Remove trailing commas before } or ] (common Gemini mistake)
            cleanedText = cleanedText.replace(/,\s*([\]}])/g, '$1');

            return JSON.parse(cleanedText);

        } catch (error) {
            console.error('❌ Gemini spend analysis failed:', error.message);
            // Fallback: rule-based basic insights
            return this.fallbackInsights(purchaseRecords, stats);
        }
    }

    /**
     * Fallback rule-based insights when Gemini fails
     */
    fallbackInsights(purchaseRecords, stats) {
        const baseAnomalies = purchaseRecords
            .filter(r => r.historical_average_price && r.unit_price > r.historical_average_price * 1.15)
            .map(r => {
                const pctDiff = ((r.unit_price - r.historical_average_price) / r.historical_average_price) * 100;
                const risk_level = pctDiff >= 25 ? 'High' : pctDiff >= 20 ? 'Medium' : 'Low';
                return {
                    item: r.item_name,
                    vendor: r.vendor_name,
                    issue: `Price ${pctDiff.toFixed(0)}% above historical average`,
                    risk_level,
                    potential_savings: Math.round((r.unit_price - r.historical_average_price) * r.quantity)
                };
            });

        // Collapse duplicate vendor+item anomalies (keep highest leakage entry)
        const dedupedAnomalies = Array.from(
            baseAnomalies.reduce((map, anomaly) => {
                const key = `${anomaly.vendor}::${anomaly.item}`;
                const existing = map.get(key);
                if (!existing || anomaly.potential_savings > existing.potential_savings) {
                    map.set(key, anomaly);
                }
                return map;
            }, new Map()).values()
        )
            // Sort by potential savings descending, take top 8
            .sort((a, b) => b.potential_savings - a.potential_savings)
            .slice(0, 8);

        const totalLeakage = dedupedAnomalies.reduce((s, a) => s + a.potential_savings, 0);

        return {
            usedFallback: true,
            summary: `Analyzed ${purchaseRecords.length} procurement records totaling PKR ${Math.round(stats.totalSpend).toLocaleString()} across ${stats.uniqueVendorCount} vendors. ${dedupedAnomalies.length} pricing anomalies detected with PKR ${totalLeakage.toLocaleString()} recoverable leakage.`,
            anomalies_detected: dedupedAnomalies,
            cost_saving_opportunities: stats.topVendors.length > 3 ? [{
                recommendation: 'Consider consolidating vendors in similar categories to leverage bulk pricing',
                estimated_savings: Math.round(totalLeakage),
                priority: 'Medium'
            }] : [],
            strategic_recommendations: [
                'Regularly review vendor pricing against market benchmarks',
                'Establish preferred vendor agreements for high-frequency purchases',
                'Implement approval workflows for purchases exceeding budget thresholds'
            ]
        };
    }

    /**
     * Build shared result object from stats + AI insights
     */
    buildResult(stats, aiInsights, totalRecords) {
        const totalLeakage = (aiInsights.anomalies_detected || [])
            .reduce((sum, a) => sum + (a.potential_savings || 0), 0);

        // If no statistical anomalies, use Gemini's cost_saving_opportunities estimated_savings
        const aiOpsSavings = (aiInsights.cost_saving_opportunities || [])
            .reduce((sum, o) => sum + (o.estimated_savings || 0), 0);

        const savingsPotential = totalLeakage > 0 ? Math.round(totalLeakage) : Math.round(aiOpsSavings);

        return {
            usedFallback: aiInsights.usedFallback === true,
            total_spend: Math.round(stats.totalSpend),
            avg_spend_per_vendor: stats.uniqueVendorCount > 0
                ? Math.round(stats.totalSpend / stats.uniqueVendorCount)
                : 0,
            top_vendor_spend_pct: stats.topVendors.length > 0
                ? parseFloat(stats.topVendors[0]?.spend_percentage || 0)
                : 0,
            savings_potential: savingsPotential,
            total_transactions: totalRecords,
            top_vendors: stats.topVendors,
            top_categories: stats.topCategories,
            department_breakdown: stats.departmentBreakdown,
            monthly_trend: stats.monthlyTrend,
            summary: aiInsights.summary,
            anomalies_detected: aiInsights.anomalies_detected || [],
            cost_saving_opportunities: aiInsights.cost_saving_opportunities || [],
            strategic_recommendations: aiInsights.strategic_recommendations || [],
            generated_at: new Date().toISOString()
        };
    }

    /**
     * Run spend analysis from uploaded CSV data (no DB fetch)
     * csvRecords: array of objects from parsed CSV
     * Expected columns: Vendor_Name, Category, Total_Cost, Currency, Order_Date,
     *                   Product_Name, Unit_Price, Quantity, Department (optional)
     */
    async runSpendAnalysisFromCSV(csvRecords) {
        console.log(`📂 Running CSV spend analysis on ${csvRecords.length} records...`);

        // Normalize CSV rows into the same internal format as fetchProcurementData
        const records = csvRecords.map((r, idx) => {
            const amount = parseFloat(
                (r.Total_Cost || r.total_cost || r.TotalCost || r['Total Cost'] || 0)
                    .toString().replace(/,/g, '')
            );
            const unitPrice = parseFloat(
                (r.Unit_Price || r.unit_price || r.UnitPrice || r['Unit Price'] || amount)
                    .toString().replace(/,/g, '')
            );
            const qty = parseFloat(r.Quantity || r.quantity || 1);
            const category = r.Category || r.category || r.Product_Name || 'General';
            const vendorName = r.Vendor_Name || r.vendor_name || r.VendorName || r['Vendor Name'] || `Vendor_${idx}`;
            const dept = r.Department || r.department || category;
            const productName = r.Product_Name || r.product_name || r.ProductName || r['Product Name'] || 'Product';
            const orderDate = r.Order_Date || r.order_date || r.OrderDate || r['Order Date'] || null;
            const currency = (r.Currency || r.currency || 'PKR').toUpperCase().trim();

            return {
                bid_id: idx,
                vendor_id: `csv_${vendorName}`,
                vendor_name: vendorName,
                vendor_category: category,
                rfq_category: category,
                department: dept,
                rfq_title: productName,
                amount,
                currency,
                submitted_at: orderDate ? new Date(orderDate).toISOString() : new Date().toISOString(),
                items: JSON.stringify([{ name: productName, quantity: qty, unit_price: unitPrice }])
            };
        }).filter(r => r.amount > 0); // skip rows with no amount

        // CSV: use 'product' mode for exact product matching
        const stats = this.calculateSpendStats(records, 'product');
        const aiInsights = await this.getGeminiInsights(stats.purchaseRecords, stats);
        return this.buildResult(stats, aiInsights, records.length);
    }

    /**
     * Main: Run full spend analysis
     */
    async runSpendAnalysis(tenantId) {
        console.log(`🤖 Running spend analysis for tenant ${tenantId}...`);

        const records = await this.fetchProcurementData(tenantId);
        console.log(`📊 Found ${records.length} procurement records`);

        // Live bids: use 'category' mode for broader vendor comparison
        const stats = this.calculateSpendStats(records, 'category');
        const aiInsights = await this.getGeminiInsights(stats.purchaseRecords, stats);
        return this.buildResult(stats, aiInsights, records.length);
    }
}

module.exports = new SpendAnalysisService();
