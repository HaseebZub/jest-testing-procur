/**
 * Unified Analytics Controller
 * Combines Spend Analysis + Risk Scoring in ONE AI call
 * Uses Gemini AI as "Chief Procurement Officer" for critical analysis
 */

const pool = require('../config/db');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * GET /api/analytics/unified
 * Returns AI-powered unified analysis (spend anomalies + vendor risk)
 */
async function getUnifiedAnalysis(req, res) {
    try {
        const tenantId = req.user.tenantId;
        const forceRefresh = req.query.refresh === 'true';

        // Fetch comprehensive bid data with vendor and RFQ info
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
                v.performance_score as vendor_rating,
                r.title as rfq_title,
                r.category as rfq_category,
                r.department,
                r.created_at as rfq_created_at
            FROM bids b
            INNER JOIN vendors v ON b.vendor_id = v.id
            INNER JOIN rfqs r ON b.rfq_id = r.id
            WHERE r.tenant_id = $1
            ORDER BY b.submitted_at DESC
        `;

        const result = await pool.query(bidsQuery, [tenantId]);
        const bids = result.rows;

        if (bids.length === 0) {
            return res.json({
                global_risk_score: 0,
                savings_potential: 0,
                anomalies_detected: [],
                cost_saving_opportunities: [],
                strategic_recommendations: [],
                vendor_risks: [],
                generated_at: new Date().toISOString()
            });
        }

        // Prepare vendor-level aggregations for AI analysis (all amounts in PKR)
        const vendorStats = {};
        bids.forEach(bid => {
            const vendorName = bid.vendor_name;
            const spend = parseFloat(bid.amount);

            if (!vendorStats[vendorName]) {
                vendorStats[vendorName] = {
                    vendor_id: bid.vendor_id,
                    vendor_name: vendorName,
                    category: bid.vendor_category || 'General',
                    rating: bid.vendor_rating || 0,
                    total_bids: 0,
                    approved_bids: 0,
                    rejected_bids: 0,
                    pending_bids: 0,
                    total_spend: 0,
                    avg_delivery_time: 0,
                    delivery_times: [],
                    amounts: []
                };
            }

            vendorStats[vendorName].total_bids += 1;
            if (bid.status === 'approved') vendorStats[vendorName].approved_bids += 1;
            if (bid.status === 'rejected') vendorStats[vendorName].rejected_bids += 1;
            if (bid.status === 'pending') vendorStats[vendorName].pending_bids += 1;
            vendorStats[vendorName].total_spend += spend;
            vendorStats[vendorName].delivery_times.push(bid.delivery_time || 0);
            vendorStats[vendorName].amounts.push(spend);
        });

        // Calculate variance and success rates
        Object.values(vendorStats).forEach(vendor => {
            vendor.avg_delivery_time = vendor.delivery_times.length > 0
                ? Math.round(vendor.delivery_times.reduce((a, b) => a + b, 0) / vendor.delivery_times.length)
                : 0;

            vendor.success_rate = vendor.total_bids > 0 
                ? Math.round((vendor.approved_bids / vendor.total_bids) * 100)
                : 0;

            // Calculate spend variance (coefficient of variation)
            const amounts = vendor.amounts;
            if (amounts.length > 1) {
                const mean = amounts.reduce((a, b) => a + b) / amounts.length;
                const variance = amounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / amounts.length;
                const stdDev = Math.sqrt(variance);
                vendor.spend_variance = mean > 0 ? Math.round((stdDev / mean) * 100) : 0;
            } else {
                vendor.spend_variance = 0;
            }

            // Cleanup temporary arrays
            delete vendor.delivery_times;
            delete vendor.amounts;
        });

        const vendorArray = Object.values(vendorStats);

        // ==================== DATA THINNING (Token Optimization) ====================
        // Top 25 by spend + High variance vendors (> 5%)
        const top25BySpend = [...vendorArray]
            .sort((a, b) => b.total_spend - a.total_spend)
            .slice(0, 25);
        
        const highVarianceVendors = vendorArray
            .filter(v => v.spend_variance > 5)
            .filter(v => !top25BySpend.find(t => t.vendor_name === v.vendor_name));
        
        const optimizedVendors = [...top25BySpend, ...highVarianceVendors]
            .slice(0, 35)
            .map(v => ({
                name: v.vendor_name,
                category: v.category,
                total_spend: Math.round(v.total_spend),
                total_bids: v.total_bids,
                success_rate: v.success_rate,
                avg_delivery_days: v.avg_delivery_time,
                spend_variance_pct: v.spend_variance,
                rating: v.rating
            }));

        const aiPromptData = {
            total_vendors: vendorArray.length,
            total_transactions: bids.length,
            total_spend_pkr: Math.round(vendorArray.reduce((sum, v) => sum + v.total_spend, 0)),
            top_vendors: optimizedVendors
        };

        console.log(`[DB] Data thinning: ${vendorArray.length} → ${optimizedVendors.length} vendors (${highVarianceVendors.length} high-variance)`);

        // ==================== GEMINI AI CALL WITH ROBUST ERROR HANDLING ====================
        // Audit Log: AI Request Started (SRS 3.2.15 Compliance)
        const auditTimestamp = new Date().toISOString();
        const userId = req.user.email || req.user.id;
        const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-pro';
        console.log(`[AUDIT] AI Request Started | Timestamp: ${auditTimestamp} | User: ${userId} | Tenant: ${tenantId} | Model: ${modelName}`);

        let aiStatus = 'success';
        let parsedAI = null;

        try {
            // Using model from .env (gemini-2.5-flash)
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                generationConfig: {
                    maxOutputTokens: 8192,
                    temperature: 0.1
                }
            });

            const systemInstruction = `Return ONLY a valid JSON object. Do not include any markdown backticks or explanations.
Ensure every property and string is closed.
If you cannot finish the analysis, return an empty anomalies array rather than a broken object.

You are a Chief Procurement Officer analyzing procurement data.

CRITICAL RULES:
1. DO NOT explain anything. Give ONLY the JSON response.
2. Keep ALL text fields under 80 characters each.
3. Include ONLY the TOP 5 MOST CRITICAL vendors in anomalies_detected.
4. Include ONLY the top 5 cost_saving_opportunities.
5. Include ONLY the top 10 vendor_risks.
6. NO markdown formatting. NO additional commentary.

Return this exact JSON structure:
{
  "global_risk_score": <number 0-100>,
  "savings_potential": <number>,
  "anomalies_detected": [
    {"vendor": "name", "issue": "brief issue (max 80 chars)", "risk_level": "High/Medium/Low", "potential_savings": <number>}
  ],
  "cost_saving_opportunities": [
    {"recommendation": "brief action (max 80 chars)", "estimated_savings": <number>, "priority": "High/Medium/Low"}
  ],
  "strategic_recommendations": ["brief rec1", "brief rec2", "brief rec3"],
  "vendor_risks": [
    {"vendor_name": "name", "risk_score": <0-100>, "risk_level": "High/Medium/Low", "primary_concern": "brief concern (max 60 chars)"}
  ]
}`;

            const aiPrompt = `${systemInstruction}

Procurement Data:
${JSON.stringify(aiPromptData, null, 2)}

Analyze the following vendors but ONLY return the TOP 5 most critical anomalies in the 'anomalies_detected' array. Be extremely concise in the 'issue' description to save space. Return strict JSON with NO explanations.`;

            // Wrap API call with 60-second timeout (CSV needs more time)
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('AI request timeout after 60 seconds')), 60000);
            });
            
            const aiResponse = await Promise.race([
                model.generateContent(aiPrompt),
                timeoutPromise
            ]);
            let aiResult = aiResponse.response.text();

            console.log(`[DB] Received ${aiResult.length} characters from Gemini`);

            // ==================== BULLETPROOF JSON REPAIR LOGIC ====================
            // Step 1: Clean markdown artifacts
            aiResult = aiResult.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

            // Step 2: If response is truncated, repair it
            if (!aiResult.endsWith('}')) {
                console.warn('[DB] AI response truncated, repairing...');
                
                // 2a: Cut back to last complete key:value pair
                // Find last occurrence of a properly closed value
                const lastCompleteValue = Math.max(
                    aiResult.lastIndexOf('",' ),   // string value followed by comma
                    aiResult.lastIndexOf('},'),     // object followed by comma
                    aiResult.lastIndexOf('],'),     // array followed by comma
                    aiResult.lastIndexOf('0,'),     // number ending in 0
                    aiResult.lastIndexOf('1,'),
                    aiResult.lastIndexOf('2,'),
                    aiResult.lastIndexOf('3,'),
                    aiResult.lastIndexOf('4,'),
                    aiResult.lastIndexOf('5,'),
                    aiResult.lastIndexOf('6,'),
                    aiResult.lastIndexOf('7,'),
                    aiResult.lastIndexOf('8,'),
                    aiResult.lastIndexOf('9,'),
                    aiResult.lastIndexOf('"}'  ),   // string value closing object
                    aiResult.lastIndexOf(']}'  ),   // array closing then object
                );
                
                if (lastCompleteValue > 0) {
                    // Keep up to and including the value, but drop the trailing comma
                    let cutPoint = lastCompleteValue + 1; // include the char before comma
                    aiResult = aiResult.substring(0, cutPoint);
                    console.warn(`[DB] Cut to last complete value at position ${cutPoint}`);
                }
                
                // 2b: Remove ALL trailing commas (the key fix!)
                aiResult = aiResult.replace(/,\s*$/, '');
                
                // 2c: Auto-close unclosed structures
                const openBraces = (aiResult.match(/{/g) || []).length;
                const closeBraces = (aiResult.match(/}/g) || []).length;
                const openBrackets = (aiResult.match(/\[/g) || []).length;
                const closeBrackets = (aiResult.match(/]/g) || []).length;
                
                for (let i = 0; i < (openBrackets - closeBrackets); i++) aiResult += ']';
                for (let i = 0; i < (openBraces - closeBraces); i++) aiResult += '}';
                
                // 2d: Fix any remaining ",]" or ",}" patterns (trailing commas inside)
                aiResult = aiResult.replace(/,\s*]/g, ']');
                aiResult = aiResult.replace(/,\s*}/g, '}');
                
                console.warn(`[DB] Repaired JSON: ${aiResult.length} chars, closed ${openBrackets - closeBrackets} brackets, ${openBraces - closeBraces} braces`);
            }

            try {
                parsedAI = JSON.parse(aiResult);
                console.log(`[AUDIT] AI Request Success | Timestamp: ${new Date().toISOString()} | User: ${userId} | Duration: ${Math.round((Date.now() - new Date(auditTimestamp).getTime()) / 1000)}s`);
            } catch (parseError) {
                console.error('[AI ERROR] JSON Parse Failed:', parseError.message);
                console.error('[AI ERROR] Repaired Response:', aiResult);
                
                // Last resort: regex extraction from partial response
                const globalRiskMatch = aiResult.match(/"global_risk_score"\s*:\s*(\d+)/);
                const savingsPotentialMatch = aiResult.match(/"savings_potential"\s*:\s*(\d+)/);
                
                if (globalRiskMatch || savingsPotentialMatch) {
                    console.warn('[DB] Partial data extraction from broken JSON...');
                    parsedAI = {
                        global_risk_score: globalRiskMatch ? parseInt(globalRiskMatch[1]) : 50,
                        savings_potential: savingsPotentialMatch ? parseInt(savingsPotentialMatch[1]) : 0,
                        anomalies_detected: [],
                        cost_saving_opportunities: [],
                        strategic_recommendations: ['AI response was incomplete. Partial data extracted.'],
                        vendor_risks: []
                    };
                } else {
                    throw new Error(`AI returned invalid JSON: ${parseError.message}`);
                }
            }

        } catch (aiError) {
            // Robust Error Handling (SRS 3.3.4 Compliance - High Availability)
            aiStatus = 'error';
            console.error(`[AUDIT] AI Request Failed | Timestamp: ${new Date().toISOString()} | User: ${userId} | Error: ${aiError.message}`);
            console.error('[AI ERROR] Full Details:', {
                name: aiError.name,
                message: aiError.message,
                status: aiError.status,
                statusText: aiError.statusText
            });

            // Fallback Response - System still returns data without AI insights
            console.log('[FALLBACK] Returning base analytics without AI insights (zero-crash mode)');
            parsedAI = {
                global_risk_score: 0,
                savings_potential: 0,
                anomalies_detected: [],
                cost_saving_opportunities: [],
                strategic_recommendations: ['AI service temporarily unavailable. Please retry later or contact support.'],
                vendor_risks: []
            };
        }

        // Response payload with AI status indicator
        res.json({
            global_risk_score: parsedAI.global_risk_score || 0,
            savings_potential: parsedAI.savings_potential || 0,
            anomalies_detected: parsedAI.anomalies_detected || [],
            cost_saving_opportunities: parsedAI.cost_saving_opportunities || [],
            strategic_recommendations: parsedAI.strategic_recommendations || [],
            vendor_risks: parsedAI.vendor_risks || [],
            ai_status: aiStatus, // 'success' or 'error' for frontend graceful handling
            generated_at: new Date().toISOString()
        });

    } catch (error) {
        console.error('Unified AI analysis error:', error);
        res.status(500).json({ 
            error: 'Failed to fetch unified AI analysis',
            message: error.message
        });
    }
}

/**
 * POST /api/analytics/unified/csv
 * Optimized CSV Analysis - Handles 100+ vendors with token optimization
 * SRS Compliance: 3.2.8 (CSV Upload), 3.3.7 (Large Data Handling)
 */
async function getUnifiedAnalysisFromCSV(req, res) {
    try {
        const userId = req.user.email || req.user.id;
        const csvPayload = req.body;

        // Validate payload
        if (!csvPayload || !csvPayload.top_vendors || !Array.isArray(csvPayload.top_vendors)) {
            return res.status(400).json({ error: 'Invalid CSV payload. Expected { top_vendors: [...] }' });
        }

        if (csvPayload.top_vendors.length === 0) {
            return res.json({
                global_risk_score: 0,
                savings_potential: 0,
                anomalies_detected: [],
                cost_saving_opportunities: [],
                strategic_recommendations: ['No vendor data provided in CSV'],
                vendor_risks: [],
                ai_status: 'success',
                generated_at: new Date().toISOString()
            });
        }

        console.log(`[CSV] Processing ${csvPayload.total_vendors} vendors (${csvPayload.top_vendors.length} sent to AI) | User: ${userId}`);

        // ==================== DATA THINNING (Token Optimization) ====================
        // Step 1: Filter to Top 25 by Spend + Any vendor with Variance > 5%
        const top25BySpend = [...csvPayload.top_vendors]
            .sort((a, b) => b.total_spend - a.total_spend)
            .slice(0, 25);
        
        const highVarianceVendors = csvPayload.top_vendors
            .filter(v => v.spend_variance_pct > 5)
            .filter(v => !top25BySpend.find(t => t.name === v.name)); // Deduplicate
        
        const optimizedVendors = [...top25BySpend, ...highVarianceVendors].slice(0, 35); // Max 35 vendors to AI
        
        console.log(`[CSV] Data thinning: ${csvPayload.top_vendors.length} → ${optimizedVendors.length} vendors (${highVarianceVendors.length} high-variance)`);

        // ==================== GEMINI AI CALL (CSV MODE - OPTIMIZED) ====================
        const auditTimestamp = new Date().toISOString();
        const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-pro';
        console.log(`[AUDIT] CSV AI Request Started | Timestamp: ${auditTimestamp} | User: ${userId} | Model: ${modelName} | Vendors: ${optimizedVendors.length}`);

        let aiStatus = 'success';
        let parsedAI = null;

        try {
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                generationConfig: {
                    maxOutputTokens: 8192,
                    temperature: 0.1
                }
            });

            // Ultra-strict system instruction for large datasets
            const systemInstruction = `Return ONLY a valid JSON object. Do not include any markdown backticks or explanations.
Ensure every property and string is closed.
If you cannot finish the analysis, return an empty anomalies array rather than a broken object.

You are a Chief Procurement Officer analyzing CSV procurement data.

CRITICAL RULES:
1. DO NOT explain anything. Give ONLY the JSON response.
2. Keep ALL text fields under 80 characters each.
3. Include ONLY the TOP 5 MOST CRITICAL vendors in anomalies_detected (not all vendors).
4. Include ONLY the top 5 cost_saving_opportunities.
5. Include ONLY the top 10 vendor_risks.
6. NO markdown formatting. NO additional commentary.

Return this exact JSON structure:
{
  "global_risk_score": <number 0-100>,
  "savings_potential": <number>,
  "anomalies_detected": [
    {"vendor": "name", "issue": "brief issue (max 80 chars)", "risk_level": "High/Medium/Low", "potential_savings": <number>}
  ],
  "cost_saving_opportunities": [
    {"recommendation": "brief action (max 80 chars)", "estimated_savings": <number>, "priority": "High/Medium/Low"}
  ],
  "strategic_recommendations": ["brief rec1", "brief rec2", "brief rec3"],
  "vendor_risks": [
    {"vendor_name": "name", "risk_score": <0-100>, "risk_level": "High/Medium/Low", "primary_concern": "brief concern (max 60 chars)"}
  ]
}`;

            const aiPrompt = `${systemInstruction}

CSV Procurement Data Summary:
- Total Vendors in CSV: ${csvPayload.total_vendors}
- Total Transactions: ${csvPayload.total_transactions}
- Total Spend: PKR ${csvPayload.total_spend_pkr?.toLocaleString()}
- Optimized Vendor Sample: ${optimizedVendors.length} (top spenders + high variance)

Vendor Data for Analysis:
${JSON.stringify(optimizedVendors, null, 2)}

Analyze the following ${optimizedVendors.length} vendors but ONLY return the TOP 5 most critical anomalies in the 'anomalies_detected' array. Be extremely concise in the 'issue' description to save space. Return strict JSON with NO explanations.`;

            console.log(`[CSV] Sending ${aiPrompt.length} characters to Gemini AI...`);
            
            // Wrap API call with 60-second timeout (large CSV datasets need time)
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('AI request timeout after 60 seconds')), 60000);
            });
            
            const aiResponse = await Promise.race([
                model.generateContent(aiPrompt),
                timeoutPromise
            ]);
            let aiResult = aiResponse.response.text();

            console.log(`[CSV] Received ${aiResult.length} characters from Gemini`);

            // ==================== BULLETPROOF JSON REPAIR LOGIC ====================
            // Step 1: Clean markdown artifacts
            aiResult = aiResult.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

            // Step 2: If truncated, repair
            if (!aiResult.endsWith('}')) {
                console.warn('[CSV] AI response truncated, repairing...');
                
                // 2a: Cut back to last complete value
                const lastCompleteValue = Math.max(
                    aiResult.lastIndexOf('",' ),
                    aiResult.lastIndexOf('},'),
                    aiResult.lastIndexOf('],'),
                    aiResult.lastIndexOf('0,'),
                    aiResult.lastIndexOf('1,'),
                    aiResult.lastIndexOf('2,'),
                    aiResult.lastIndexOf('3,'),
                    aiResult.lastIndexOf('4,'),
                    aiResult.lastIndexOf('5,'),
                    aiResult.lastIndexOf('6,'),
                    aiResult.lastIndexOf('7,'),
                    aiResult.lastIndexOf('8,'),
                    aiResult.lastIndexOf('9,'),
                    aiResult.lastIndexOf('"}'  ),
                    aiResult.lastIndexOf(']}'  ),
                );
                
                if (lastCompleteValue > 0) {
                    let cutPoint = lastCompleteValue + 1;
                    aiResult = aiResult.substring(0, cutPoint);
                    console.warn(`[CSV] Cut to last complete value at position ${cutPoint}`);
                }
                
                // 2b: Remove ALL trailing commas
                aiResult = aiResult.replace(/,\s*$/, '');
                
                // 2c: Auto-close unclosed structures
                const openBraces = (aiResult.match(/{/g) || []).length;
                const closeBraces = (aiResult.match(/}/g) || []).length;
                const openBrackets = (aiResult.match(/\[/g) || []).length;
                const closeBrackets = (aiResult.match(/]/g) || []).length;
                
                for (let i = 0; i < (openBrackets - closeBrackets); i++) aiResult += ']';
                for (let i = 0; i < (openBraces - closeBraces); i++) aiResult += '}';
                
                // 2d: Fix internal trailing commas
                aiResult = aiResult.replace(/,\s*]/g, ']');
                aiResult = aiResult.replace(/,\s*}/g, '}');
                
                console.warn(`[CSV] Repaired JSON: ${aiResult.length} chars`);
            }

            // Step 4: Attempt to parse
            try {
                parsedAI = JSON.parse(aiResult);
                const duration = Math.round((Date.now() - new Date(auditTimestamp).getTime()) / 1000);
                console.log(`[AUDIT] CSV AI Request Success | Timestamp: ${new Date().toISOString()} | User: ${userId} | Duration: ${duration}s`);
            } catch (parseError) {
                // Step 5: Last resort - try to extract valid JSON from partial response
                console.error('[CSV AI ERROR] JSON Parse Failed after repair attempts');
                console.error('[CSV AI ERROR] Parse Error:', parseError.message);
                console.error('[CSV AI ERROR] Response length:', aiResult.length);
                console.error('[CSV AI ERROR] First 500 chars:', aiResult.substring(0, 500));
                console.error('[CSV AI ERROR] Last 300 chars:', aiResult.substring(Math.max(0, aiResult.length - 300)));
                
                // Try regex-based extraction as last resort
                try {
                    const globalRiskMatch = aiResult.match(/"global_risk_score"\s*:\s*(\d+)/);
                    const savingsPotentialMatch = aiResult.match(/"savings_potential"\s*:\s*(\d+)/);
                    
                    if (globalRiskMatch || savingsPotentialMatch) {
                        console.warn('[CSV] Attempting partial data extraction from broken JSON...');
                        parsedAI = {
                            global_risk_score: globalRiskMatch ? parseInt(globalRiskMatch[1]) : 50,
                            savings_potential: savingsPotentialMatch ? parseInt(savingsPotentialMatch[1]) : 0,
                            anomalies_detected: [],
                            cost_saving_opportunities: [],
                            strategic_recommendations: ['AI response was incomplete. Please retry analysis.'],
                            vendor_risks: []
                        };
                        console.warn('[CSV] Partial data extraction successful');
                    } else {
                        throw new Error(`AI returned invalid JSON: ${parseError.message}`);
                    }
                } catch (extractError) {
                    throw new Error(`AI returned invalid JSON: ${parseError.message}`);
                }
            }

        } catch (aiError) {
            // Robust Error Handling (SRS 3.3.4 Compliance)
            aiStatus = 'error';
            console.error(`[AUDIT] CSV AI Request Failed | Timestamp: ${new Date().toISOString()} | User: ${userId} | Error: ${aiError.message}`);
            console.error('[CSV AI ERROR] Full Details:', {
                name: aiError.name,
                message: aiError.message,
                status: aiError.status,
                statusText: aiError.statusText
            });

            // Fallback Response - Zero-crash mode
            console.log('[FALLBACK] CSV mode returning base analytics without AI insights');
            parsedAI = {
                global_risk_score: 0,
                savings_potential: 0,
                anomalies_detected: [],
                cost_saving_opportunities: [],
                strategic_recommendations: [
                    'AI service temporarily unavailable for CSV analysis.',
                    'Your spend data has been processed successfully.',
                    'Quick analytics are available in the dashboard.',
                    'Please retry AI analysis or switch to database mode for full insights.'
                ],
                vendor_risks: []
            };
        }

        // Response payload
        res.json({
            global_risk_score: parsedAI.global_risk_score || 0,
            savings_potential: parsedAI.savings_potential || 0,
            anomalies_detected: parsedAI.anomalies_detected || [],
            cost_saving_opportunities: parsedAI.cost_saving_opportunities || [],
            strategic_recommendations: parsedAI.strategic_recommendations || [],
            vendor_risks: parsedAI.vendor_risks || [],
            ai_status: aiStatus,
            generated_at: new Date().toISOString(),
            source: 'csv'
        });

    } catch (error) {
        console.error('[CSV] Unified analysis error:', error);
        res.status(500).json({
            error: 'CSV unified analysis failed',
            message: error.message,
            ai_status: 'error'
        });
    }
}

module.exports = {
    getUnifiedAnalysis,
    getUnifiedAnalysisFromCSV
};
