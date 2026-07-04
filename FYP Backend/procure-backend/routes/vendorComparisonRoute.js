const express = require('express');
const router = express.Router();
const multer = require('multer');
const { auth } = require('../src/middleware/auth');

router.use(auth);

// Use memory storage — CSV bytes stay in RAM, no disk writes needed
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const MAX_PARSE_ROWS = 10000;

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL   = 'llama-3.3-70b-versatile';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function parseDate(str) {
    if (!str || !str.trim()) return null;
    const d = new Date(str.trim());
    return isNaN(d.getTime()) ? null : d;
}

function daysBetween(d1, d2) {
    if (!d1 || !d2) return null;
    const diff = Math.round(Math.abs((d2 - d1) / (1000 * 60 * 60 * 24)));
    return diff;
}

function avg(arr) { return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0; }
function sum(arr) { return arr.reduce((a, b) => a + b, 0); }

// Normalize header string: lowercase, strip spaces/underscores
function norm(s) { return s.toLowerCase().replace(/[\s_\-]+/g, ''); }

// ─── POST /api/vendor-comparison/parse-csv ────────────────────────────────────
// Accepts: multipart/form-data with field "csv" (a .csv file)
// Returns: { vendorCount, vendors: { vendorName: { price, delivery, ... } } }
router.post('/parse-csv', upload.single('csv'), (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No CSV file uploaded. Use field name "csv".' });

        const filename = (req.file.originalname || '').toLowerCase();
        if (!filename.endsWith('.csv')) {
            return res.status(400).json({ error: 'Invalid file type. Only .csv files are allowed.' });
        }

        if (!req.file.buffer || req.file.buffer.length === 0) {
            return res.status(400).json({ error: 'Uploaded CSV is empty.' });
        }

        const text = req.file.buffer.toString('utf-8').replace(/^\uFEFF/, '');
        if (!text.trim()) {
            return res.status(400).json({ error: 'Uploaded CSV is empty.' });
        }

        const lines = text.trim().split(/\r?\n/).filter(l => l.trim());

        if (lines.length < 2) {
            return res.status(400).json({ error: 'CSV must have a header row and at least one data row.' });
        }

        if (lines.length - 1 > MAX_PARSE_ROWS) {
            return res.status(400).json({ error: `CSV has too many rows. Maximum supported rows: ${MAX_PARSE_ROWS}.` });
        }

        if (!lines[0].includes(',')) {
            return res.status(400).json({ error: 'Invalid CSV format. Header row must contain comma-separated columns.' });
        }

        // Parse header row
        const headers = lines[0].split(',').map(h => norm(h));

        // Map column names to indices
        const findCol = (...names) => {
            for (const name of names) {
                const i = headers.indexOf(norm(name));
                if (i !== -1) return i;
            }
            return -1;
        };

        const cols = {
            vendor:         findCol('VendorName', 'Vendor_Name', 'Vendor'),
            unitPrice:      findCol('UnitPrice', 'Unit_Price', 'Price'),
            quantity:       findCol('Quantity', 'Qty'),
            totalCost:      findCol('TotalCost', 'Total_Cost', 'Total'),
            currency:       findCol('Currency'),
            contractStatus: findCol('ContractStatus', 'Contract_Status', 'ContractState'),
            riskScore:      findCol('RiskScore', 'Risk_Score', 'Risk'),
            orderDate:      findCol('OrderDate', 'Order_Date'),
            deliveryDate:   findCol('DeliveryDate', 'Delivery_Date', 'DeliveryDate'),
            category:       findCol('Category', 'ProductCategory', 'Product_Category'),
            productName:    findCol('ProductName', 'Product_Name', 'Product'),
        };

        if (cols.vendor === -1) {
            return res.status(400).json({ error: 'CSV must have a "Vendor_Name" or "Vendor" column.' });
        }

        if (cols.totalCost === -1 && cols.unitPrice === -1) {
            return res.status(400).json({ error: 'CSV must include at least one spend column: "Total_Cost" or "Unit_Price".' });
        }

        // ─── Aggregate rows per vendor ────────────────────────────────────────
        const vendorMap = {};
        let invalidRowCount = 0;

        lines.slice(1).forEach((line) => {
            const cells = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
            const vendorName = cols.vendor !== -1 ? cells[cols.vendor] : null;
            if (!vendorName || !vendorName.trim()) {
                invalidRowCount += 1;
                return;
            }

            if (!vendorMap[vendorName]) {
                vendorMap[vendorName] = {
                    prices: [], totalCosts: [], riskScores: [],
                    deliveryDays: [], contractStatuses: [],
                    categories: new Set(), poCount: 0,
                };
            }

            const v = vendorMap[vendorName];
            v.poCount++;

            if (cols.unitPrice !== -1) {
                const p = parseFloat(cells[cols.unitPrice]);
                if (!isNaN(p) && p > 0) v.prices.push(p);
            }
            if (cols.totalCost !== -1) {
                const tc = parseFloat(cells[cols.totalCost]);
                if (!isNaN(tc) && tc > 0) v.totalCosts.push(tc);
            } else if (cols.unitPrice !== -1 && cols.quantity !== -1) {
                const p = parseFloat(cells[cols.unitPrice]);
                const q = parseFloat(cells[cols.quantity]);
                const derived = p * q;
                if (!isNaN(derived) && derived > 0) v.totalCosts.push(derived);
            }
            if (cols.riskScore !== -1) {
                const r = parseFloat(cells[cols.riskScore]);
                if (!isNaN(r)) v.riskScores.push(r);
            }
            if (cols.contractStatus !== -1 && cells[cols.contractStatus]) {
                v.contractStatuses.push(cells[cols.contractStatus].toLowerCase());
            }
            if (cols.orderDate !== -1 && cols.deliveryDate !== -1) {
                const od = parseDate(cells[cols.orderDate]);
                const dd = parseDate(cells[cols.deliveryDate]);
                const days = daysBetween(od, dd);
                if (days !== null && days >= 0 && days <= 365) v.deliveryDays.push(days);
            }
            if (cols.category !== -1 && cells[cols.category]) {
                v.categories.add(cells[cols.category]);
            }
        });

        if (Object.keys(vendorMap).length === 0) {
            return res.status(400).json({ error: 'No valid vendor rows found in CSV.' });
        }

        const totalRows = lines.length - 1;
        if (invalidRowCount === totalRows) {
            return res.status(400).json({ error: 'All CSV rows are invalid. Check vendor names and required columns.' });
        }

        // ─── Compute final metrics per vendor ─────────────────────────────────
        const result = {};

        for (const [vendor, d] of Object.entries(vendorMap)) {
            const avgRisk      = avg(d.riskScores);
            const avgPrice     = avg(d.prices);
            const totalSpend   = sum(d.totalCosts);

            // Avg delivery days (fallback 5 if no date data)
            const avgDelivery  = d.deliveryDays.length > 0 ? avg(d.deliveryDays) : 5;

            // Contract compliance = % of "active" contracts
            const activeCount        = d.contractStatuses.filter(s => s === 'active').length;
            const contractCompliance = d.contractStatuses.length > 0
                ? Math.round((activeCount / d.contractStatuses.length) * 100)
                : 80;

            // On-time delivery: derived from delivery speed (fewer days → higher on-time %)
            // Baseline: 1 day = 100%, 30 days = 0%, linear clamp
            const onTime = Math.max(10, Math.min(100, Math.round(100 - (avgDelivery - 1) * (90 / 29))));

            // Quality score: inversely related to risk (high risk → lower quality)
            const quality = Math.max(10, Math.min(100, Math.round(100 - avgRisk * 0.6)));

            // Invoice accuracy: slightly above contractCompliance (proxy)
            const invoiceAccuracy = Math.max(70, Math.min(100, Math.round(contractCompliance + (avgRisk < 40 ? 3 : -3))));

            result[vendor] = {
                price:              Math.round(avgPrice * 100) / 100,
                delivery:           Math.round(avgDelivery * 10) / 10,
                onTime,
                quality,
                risk:               Math.round(avgRisk),
                invoiceAccuracy,
                contractCompliance,
                totalSpend:         Math.round(totalSpend),
                categories:         Array.from(d.categories),
                poCount:            d.poCount,
            };
        }

        return res.json({
            message: 'CSV parsed successfully',
            vendorCount: Object.keys(result).length,
            ignoredRows: invalidRowCount,
            vendors: result,
        });

    } catch (err) {
        console.error('[VendorComparison] CSV parse error:', err);
        res.status(500).json({ error: err.message });
    }
});

// ─── POST /api/vendor-comparison/ai-recommend ────────────────────────────────
// Accepts: { vendors: { vendorName: { price, delivery, onTime, quality, risk, ... } } }
// Returns: { recommendation: { recommendedVendor, score, reasoning, rankings, keyStrengths } }
router.post('/ai-recommend', express.json(), async (req, res) => {
    try {
        const { vendors } = req.body;

        if (!vendors || Object.keys(vendors).length === 0) {
            return res.status(400).json({ error: 'No vendor data provided.' });
        }

        if (Object.keys(vendors).length < 2) {
            return res.status(400).json({ error: 'At least 2 vendors are required for comparison.' });
        }

        // ─── Build the Groq prompt ──────────────────────────────────────────────────
        const vendorSummary = Object.entries(vendors)
            .map(([name, d]) => `
Vendor: ${name}
  - Average Unit Price: $${d.price}
  - Delivery Speed: ${d.delivery} days
  - On-Time Delivery: ${d.onTime}%
  - Quality Score: ${d.quality}/100
  - Risk Score: ${d.risk}/100 (lower is better)
  - Contract Compliance: ${d.contractCompliance}%
  - Invoice Accuracy: ${d.invoiceAccuracy}%
  - Total Spend (historical): $${d.totalSpend.toLocaleString()}
  - Purchase Orders Analysed: ${d.poCount || 'N/A'}
  - Product Categories: ${(d.categories || []).join(', ') || 'N/A'}`)
            .join('\n');

        const prompt = `You are a senior procurement AI analyst. Analyze the following vendors extracted from purchase-order CSV data and recommend the BEST overall vendor for a procurement officer.

${vendorSummary}

Scoring weights to use:
  - Price efficiency  (lower unit price is better): 20%
  - Risk score        (lower is better):            20%
  - On-time delivery  (higher is better):           25%
  - Quality score     (higher is better):           20%
  - Contract compliance (higher is better):         15%

Compute a composite 0-100 score for each vendor using the above weights.

Respond ONLY with a valid JSON object — no markdown, no code fences, no explanation outside the JSON:

{
  "recommendedVendor": "EXACT_VENDOR_NAME",
  "score": 85.4,
  "reasoning": "2-3 sentence explanation of why this vendor wins, citing specific metrics.",
  "rankings": [
    { "vendor": "VendorA", "score": 85.4, "rank": 1 },
    { "vendor": "VendorB", "score": 72.1, "rank": 2 }
  ],
  "keyStrengths": ["Lowest risk score of X", "Best on-time delivery at Y%", "High quality score Z/100"]
}`;

        // ─── Call Groq API ─────────────────────────────────────────────────────
        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`,
            },
            body: JSON.stringify({
                model: GROQ_MODEL,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.2,
                max_tokens: 4096,
            }),
        });

        if (!groqResponse.ok) {
            const errText = await groqResponse.text();
            throw new Error(`Groq API error ${groqResponse.status}: ${errText}`);
        }

        const groqData  = await groqResponse.json();
        const rawContent = groqData.choices?.[0]?.message?.content || '';

        // ─── Parse JSON from Groq output ───────────────────────────────────────
        let parsed;
        try {
            const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
            parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawContent);
        } catch (_e) {
            // Fallback if Groq doesn't return clean JSON
            const vendorList = Object.keys(vendors);
            parsed = {
                recommendedVendor: vendorList[0],
                score: 75,
                reasoning: rawContent.slice(0, 400) || 'AI analysis completed.',
                rankings: vendorList.map((v, i) => ({ vendor: v, score: 75 - i * 8, rank: i + 1 })),
                keyStrengths: ['Analysis completed — see reasoning for details'],
            };
        }

        // Validate recommendedVendor exists in our list
        if (!vendors[parsed.recommendedVendor]) {
            parsed.recommendedVendor = Object.keys(vendors)[0];
        }

        return res.json({
            message: 'AI analysis complete',
            recommendation: parsed,
        });

    } catch (err) {
        console.error('[VendorComparison] Groq AI error:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
