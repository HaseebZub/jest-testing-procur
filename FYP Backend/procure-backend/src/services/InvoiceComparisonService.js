/**
 * =====================================================
 * INVOICE COMPARISON SERVICE
 * Compares two invoices and returns matching/conflicting/missing analysis
 * =====================================================
 */

const TextSimilarity = require('../utils/textSimilarity');

class InvoiceComparisonService {

    /**
     * Compare two invoices and generate 3-way analysis
     * @param {Object} invoiceA - First invoice data
     * @param {Object} invoiceB - Second invoice data
     * @returns {Object} Comparison results
     */
    compareInvoices(invoiceA, invoiceB) {
        console.log('🔍 Starting invoice comparison...');

        const comparison = {
            matching_fields: this.findMatchingFields(invoiceA, invoiceB),
            conflicting_fields: this.findConflictingFields(invoiceA, invoiceB),
            missing_fields: this.findMissingFields(invoiceA, invoiceB),
            line_items: this.compareLineItems(invoiceA.line_items, invoiceB.line_items),
            clauses: this.compareClauses(invoiceA.clauses, invoiceB.clauses),
            match_score: 0,
            fraud_indicators: this.detectFraudIndicators(invoiceA, invoiceB),
            ai_recommendation: null
        };

        // Calculate overall match score
        comparison.match_score = this.calculateMatchScore(comparison);

        // Generate AI recommendation
        comparison.ai_recommendation = this.generateRecommendation(comparison);

        console.log('✅ Comparison complete. Match score:', comparison.match_score);

        return comparison;
    }

    /**
     * Find matching fields between invoices
     */
    /**
     * Find matching fields between invoices
     */
    findMatchingFields(invoiceA, invoiceB) {
        const matching = {};
        const fieldsToCompare = [
            'invoice_number', 'invoice_date', 'vendor_name', 'customer_name',
            'subtotal', 'tax_amount', 'total_amount', 'currency',
            'payment_terms', 'delivery_terms', 'warranty_terms'
        ];

        for (const field of fieldsToCompare) {
            const valueA = invoiceA[field];
            const valueB = invoiceB[field];

            // Skip if both are null/empty
            if (!valueA && !valueB) continue;

            // Skip if either is null (will be caught in missing fields)
            if (!valueA || !valueB) continue;

            // String comparison
            if (typeof valueA === 'string' && typeof valueB === 'string') {
                const similarity = TextSimilarity.calculateSimilarity(valueA, valueB);
                // VERY STRICT THRESHOLD: 0.98 for exact matches (INV-001 vs INV-002 should NOT match)
                // For critical fields like invoice_number and invoice_date, require near-perfect match
                const threshold = (field === 'invoice_number' || field === 'invoice_date') ? 0.98 : 0.95;
                if (similarity >= threshold) {
                    matching[field] = {
                        value: valueA,
                        similarity: parseFloat((similarity * 100).toFixed(2))
                    };
                }
            }
            // Number comparison
            else if (typeof valueA === 'number' && typeof valueB === 'number') {
                const diff = Math.abs(valueA - valueB);
                // For amounts, allow small floating point diff
                if (diff < 0.05) {
                    matching[field] = {
                        valueA,
                        valueB,
                        match_score: 100
                    };
                }
            }
        }

        return matching;
    }

    /**
     * Find conflicting fields between invoices
     */
    findConflictingFields(invoiceA, invoiceB) {
        const conflicts = {};
        const fieldsToCompare = [
            'invoice_number', 'invoice_date', 'vendor_name', 'customer_name',
            'subtotal', 'tax_amount', 'total_amount', 'currency',
            'payment_terms', 'delivery_terms', 'warranty_terms'
        ];

        for (const field of fieldsToCompare) {
            const valueA = invoiceA[field];
            const valueB = invoiceB[field];

            // Skip if missing in either (handled by finderMissing)
            if (!valueA || !valueB) continue;

            // String conflicts
            if (typeof valueA === 'string' && typeof valueB === 'string') {
                const similarity = TextSimilarity.calculateSimilarity(valueA, valueB);
                // Conflict if similarity is less than strict threshold
                // For critical fields, use stricter threshold
                const threshold = (field === 'invoice_number' || field === 'invoice_date') ? 0.98 : 0.95;
                if (similarity < threshold) {
                    conflicts[field] = {
                        invoiceA: valueA,
                        invoiceB: valueB,
                        similarity: parseFloat((similarity * 100).toFixed(2))
                    };
                }
            }
            // Number conflicts
            else if (typeof valueA === 'number' && typeof valueB === 'number') {
                const diff = Math.abs(valueA - valueB);
                if (diff >= 0.05) {
                    const maxVal = Math.max(valueA, valueB);
                    const percentDiff = maxVal > 0 ? (diff / maxVal) * 100 : 100;

                    conflicts[field] = {
                        invoiceA: valueA,
                        invoiceB: valueB,
                        difference: diff,
                        percentDiff: `${parseFloat(percentDiff.toFixed(2))}%`
                    };
                }
            }
        }

        return conflicts;
    }

    /**
     * Find missing fields
     */
    findMissingFields(invoiceA, invoiceB) {
        const fieldsToCheck = [
            'invoice_number', 'invoice_date', 'vendor_name', 'customer_name',
            'subtotal', 'tax_amount', 'total_amount', 'currency',
            'payment_terms', 'delivery_terms', 'warranty_terms', 'notes'
        ];

        const missingInA = [];
        const missingInB = [];

        for (const field of fieldsToCheck) {
            const valueA = invoiceA[field];
            const valueB = invoiceB[field];

            const hasValueA = valueA !== null && valueA !== undefined && valueA !== '';
            const hasValueB = valueB !== null && valueB !== undefined && valueB !== '';

            // Missing in A (present in B)
            if (!hasValueA && hasValueB) {
                missingInA.push({
                    field: field,
                    value: valueB,
                    presentIn: 'Invoice B'
                });
            }

            // Missing in B (present in A)
            if (hasValueA && !hasValueB) {
                missingInB.push({
                    field: field,
                    value: valueA,
                    presentIn: 'Invoice A'
                });
            }
        }

        return {
            missing_in_A: missingInA,
            missing_in_B: missingInB
        };
    }

    /**
     * Compare line items
     */
    compareLineItems(itemsA = [], itemsB = []) {
        const matches = [];
        const conflicts = [];
        const unmatchedA = [...itemsA];
        const unmatchedB = [...itemsB];

        // Try to match items by description
        for (let i = unmatchedA.length - 1; i >= 0; i--) {
            const itemA = unmatchedA[i];
            const bestMatch = TextSimilarity.findBestMatch(
                itemA.description,
                unmatchedB.map(item => item.description),
                0.7
            );

            if (bestMatch) {
                const itemB = unmatchedB[bestMatch.index];

                // Check if quantities and prices match
                const qtyMatch = itemA.quantity === itemB.quantity;
                const priceMatch = Math.abs(itemA.unit_price - itemB.unit_price) < 0.01;
                const amountMatch = Math.abs(itemA.amount - itemB.amount) < 0.01;

                if (qtyMatch && priceMatch && amountMatch) {
                    matches.push({
                        description: itemA.description,
                        quantity: itemA.quantity,
                        unit_price: itemA.unit_price,
                        amount: itemA.amount,
                        similarity: parseFloat((bestMatch.similarity * 100).toFixed(2))
                    });
                } else {
                    conflicts.push({
                        description: itemA.description,
                        invoiceA: itemA,
                        invoiceB: itemB,
                        differences: {
                            quantity: !qtyMatch,
                            unit_price: !priceMatch,
                            amount: !amountMatch
                        }
                    });
                }

                // Remove matched items
                unmatchedA.splice(i, 1);
                unmatchedB.splice(bestMatch.index, 1);
            }
        }

        return {
            matches: matches,
            conflicts: conflicts,
            unmatched_in_A: unmatchedA,
            unmatched_in_B: unmatchedB
        };
    }

    /**
     * Compare clauses (CRITICAL for your requirement!)
     */
    compareClauses(clausesA = [], clausesB = []) {
        const matchingClauses = [];
        const conflictingClauses = [];
        const unmatchedA = [...clausesA];
        const unmatchedB = [...clausesB];

        // Standard required clauses to check for
        const standardClauses = [
            { keyword: 'payment', example: 'Payment Terms (e.g., Net 30, Due on receipt)' },
            { keyword: 'delivery', example: 'Delivery Terms (e.g., Delivery within 7 days)' },
            { keyword: 'warranty', example: 'Warranty Terms (e.g., 90-day warranty)' },
            { keyword: 'return', example: 'Return Policy (e.g., Returns within 30 days)' }
        ];

        // Find matching clauses
        for (let i = unmatchedA.length - 1; i >= 0; i--) {
            const clauseA = unmatchedA[i];
            const bestMatch = TextSimilarity.findBestMatch(
                clauseA,
                unmatchedB,
                0.7
            );

            if (bestMatch) {
                const similarity = bestMatch.similarity;

                if (similarity >= 0.85) {
                    // High similarity = matching clause
                    matchingClauses.push({
                        clause: clauseA,
                        similarity: parseFloat((similarity * 100).toFixed(2))
                    });
                } else {
                    // Medium similarity = conflicting clause
                    conflictingClauses.push({
                        invoiceA: clauseA,
                        invoiceB: bestMatch.match,
                        similarity: parseFloat((similarity * 100).toFixed(2))
                    });
                }

                // Remove matched clauses
                unmatchedA.splice(i, 1);
                unmatchedB.splice(bestMatch.index, 1);
            }
        }

        // Check for standard clauses that might be missing
        const allClauses = [...clausesA, ...clausesB].join(' ').toLowerCase();
        const suggestedMissingClauses = [];

        standardClauses.forEach(standard => {
            // Check if this type of clause exists in either invoice
            const hasClause = allClauses.includes(standard.keyword.toLowerCase());

            if (!hasClause) {
                // This standard clause is missing from both invoices
                suggestedMissingClauses.push(standard.example);
            }
        });

        // Add suggested missing clauses to both missing lists if they don't exist
        if (suggestedMissingClauses.length > 0) {
            unmatchedA.push(...suggestedMissingClauses.map(c => `⚠️ Recommended: ${c}`));
            unmatchedB.push(...suggestedMissingClauses.map(c => `⚠️ Recommended: ${c}`));
        }

        return {
            matching_clauses: matchingClauses,
            conflicting_clauses: conflictingClauses,
            missing_clauses_in_A: unmatchedB,
            missing_clauses_in_B: unmatchedA
        };
    }

    /**
     * Detect fraud indicators
     */
    detectFraudIndicators(invoiceA, invoiceB) {
        const indicators = [];

        // Check for duplicate invoice numbers
        if (invoiceA.invoice_number && invoiceB.invoice_number) {
            const similarity = TextSimilarity.calculateSimilarity(
                invoiceA.invoice_number,
                invoiceB.invoice_number
            );
            if (similarity > 0.9) {
                indicators.push({
                    type: 'duplicate_invoice_number',
                    severity: 'high',
                    message: 'Invoice numbers are very similar - possible duplicate'
                });
            }
        }

        // Check for suspiciously round numbers
        [invoiceA, invoiceB].forEach((invoice, index) => {
            if (invoice.total_amount && invoice.total_amount % 1000 === 0 && invoice.total_amount > 10000) {
                indicators.push({
                    type: 'round_number',
                    severity: 'low',
                    message: `Invoice ${index === 0 ? 'A' : 'B'} has suspiciously round total amount`
                });
            }
        });

        // Check for large amount differences
        if (invoiceA.total_amount && invoiceB.total_amount) {
            const diff = Math.abs(invoiceA.total_amount - invoiceB.total_amount);
            const percentDiff = (diff / Math.max(invoiceA.total_amount, invoiceB.total_amount)) * 100;

            if (percentDiff > 20) {
                indicators.push({
                    type: 'large_amount_difference',
                    severity: 'medium',
                    message: `Total amounts differ by ${percentDiff.toFixed(2)}%`
                });
            }
        }

        return indicators;
    }

    /**
     * Calculate overall match score (0-100)
     */
    calculateMatchScore(comparison) {
        let score = 0;

        // 1. Determine Feature Availability
        const totalItems = Math.max(
            (comparison.line_items.matches?.length || 0) +
            (comparison.line_items.conflicts?.length || 0) +
            (comparison.line_items.unmatched_in_A?.length || 0) +
            (comparison.line_items.unmatched_in_B?.length || 0),
            1
        );
        const hasLineItems = totalItems > 2 || (comparison.line_items.matches?.length > 0);

        const totalClauses = Math.max(
            (comparison.clauses.matching_clauses?.length || 0) +
            (comparison.clauses.conflicting_clauses?.length || 0) +
            (comparison.clauses.missing_clauses_in_A?.length || 0) +
            (comparison.clauses.missing_clauses_in_B?.length || 0),
            1
        );
        const hasClauses = totalClauses > 2 || (comparison.clauses.matching_clauses?.length > 0);

        // 2. Assign Dynamic Weights
        let weightFields = 40;
        let weightLineItems = 30;
        let weightClauses = 30;

        if (!hasClauses && !hasLineItems) {
            weightFields = 100; weightLineItems = 0; weightClauses = 0;
        } else if (!hasClauses) {
            weightFields = 50; weightLineItems = 50; weightClauses = 0;
        } else if (!hasLineItems) {
            weightFields = 50; weightClauses = 50; weightLineItems = 0;
        }

        // 3. CORE FIELD MATCH BONUS (Reduced for more conservative scoring)
        const matchingFieldsMap = comparison.matching_fields || {};
        const matchesVendor = !!matchingFieldsMap.vendor_name;
        const matchesAmount = !!matchingFieldsMap.total_amount;
        const isCoreMatch = matchesVendor && matchesAmount;

        // 4. Calculate Weighted Score
        const totalFields = 8;
        let effectiveMatchingFields = Object.keys(matchingFieldsMap).length;

        // Count conflicts for penalty
        const conflicts = comparison.conflicting_fields || {};
        const conflictCount = Object.keys(conflicts).length;

        // Add partial credit for conflicts
        for (const key in conflicts) {
            const conflict = conflicts[key];

            // If it's Invoice Number or Date AND we have Core Match, give partial credit
            if (isCoreMatch && (key === 'invoice_number' || key === 'invoice_date')) {
                effectiveMatchingFields += 0.6; // Reduced from 0.8
                continue;
            }

            if (conflict.similarity && conflict.similarity > 80) {
                effectiveMatchingFields += 0.2; // Reduced from 0.25
            } else if (conflict.percentDiff) {
                const pDiff = parseFloat(conflict.percentDiff.toString().replace('%', ''));
                if (pDiff < 5) effectiveMatchingFields += 0.2;
            }
        }

        score += (effectiveMatchingFields / totalFields) * weightFields;

        // Line Item Score
        if (hasLineItems) {
            const matchingItemsRatio = (comparison.line_items.matches?.length || 0) / totalItems;
            score += matchingItemsRatio * weightLineItems;
        }

        // Clause Score
        if (hasClauses) {
            const matchingClausesRatio = (comparison.clauses.matching_clauses?.length || 0) / totalClauses;
            score += matchingClausesRatio * weightClauses;
        }

        // 5. APPLY BONUS
        if (isCoreMatch) {
            score += 20; // Increased from 15 to 20
            console.log('🚀 Applied Core Match Bonus (+20 points)');
        }

        // 6. APPLY CONFLICT PENALTY
        // Deduct points for each conflicting field to cap score
        const conflictPenalty = conflictCount * 3; // Reduced from 5 to 3 points per conflict
        score -= conflictPenalty;

        if (conflictPenalty > 0) {
            console.log(`⚠️ Applied Conflict Penalty (-${conflictPenalty} points for ${conflictCount} conflicts)`);
        }

        console.log(`📊 Score: Base=${score.toFixed(1)}, CoreMatch=${isCoreMatch}, Conflicts=${conflictCount}, Final=${Math.min(Math.max(Math.round(score), 0), 100)}`);

        return Math.min(Math.max(Math.round(score), 0), 100);
    }
    generateRecommendation(comparison) {
        const score = comparison.match_score;
        const fraudIndicators = comparison.fraud_indicators || [];
        const highSeverityFraud = fraudIndicators.some(f => f.severity === 'high');

        if (highSeverityFraud) {
            return {
                action: 'reject',
                confidence: 95,
                reasoning: 'High-severity fraud indicators detected'
            };
        }

        if (score >= 90) {
            return {
                action: 'approve',
                confidence: 90,
                reasoning: 'High match score with minimal discrepancies'
            };
        } else if (score >= 70) {
            return {
                action: 'review',
                confidence: 75,
                reasoning: 'Moderate match score - manual review recommended'
            };
        } else {
            return {
                action: 'reject',
                confidence: 85,
                reasoning: 'Low match score with significant discrepancies'
            };
        }
    }
}

module.exports = new InvoiceComparisonService();
