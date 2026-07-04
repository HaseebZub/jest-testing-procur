// Comprehensive 3-way matching algorithm for Invoice vs PO vs GRN
export const performThreeWayMatch = (invoice, purchaseOrder, grn) => {
    const matches = {
        quantity: false,
        price: false,
        vendor: false,
        items: false,
        tax: false,
        total: false
    };

    const discrepancies = [];
    let fraudScore = 0;

    // 1. Vendor Matching
    if (invoice.vendorId === purchaseOrder.vendorId && purchaseOrder.vendorId === grn.vendorId) {
        matches.vendor = true;
    } else {
        discrepancies.push({
            type: 'vendor_mismatch',
            severity: 'critical',
            invoice: invoice.vendorName,
            po: purchaseOrder.vendorName,
            grn: grn.vendorName,
            message: 'Vendor mismatch detected across documents'
        });
        fraudScore += 40;
    }

    // 2. Item Matching
    const invoiceItems = invoice.items || [];
    const poItems = purchaseOrder.items || [];
    const grnItems = grn.items || [];

    if (invoiceItems.length === poItems.length && poItems.length === grnItems.length) {
        let allItemsMatch = true;

        invoiceItems.forEach((invItem, index) => {
            const poItem = poItems[index];
            const grnItem = grnItems[index];

            if (!poItem || !grnItem) {
                allItemsMatch = false;
                return;
            }

            // Check item descriptions
            if (invItem.description !== poItem.description || poItem.description !== grnItem.description) {
                allItemsMatch = false;
                discrepancies.push({
                    type: 'item_description_mismatch',
                    severity: 'medium',
                    item: index + 1,
                    invoice: invItem.description,
                    po: poItem.description,
                    grn: grnItem.description,
                    message: `Item ${index + 1} description mismatch`
                });
            }
        });

        matches.items = allItemsMatch;
    } else {
        matches.items = false;
        discrepancies.push({
            type: 'item_count_mismatch',
            severity: 'high',
            invoice: invoiceItems.length,
            po: poItems.length,
            grn: grnItems.length,
            message: 'Different number of items across documents'
        });
        fraudScore += 20;
    }

    // 3. Quantity Matching
    let totalInvQty = 0;
    let totalPoQty = 0;
    let totalGrnQty = 0;

    invoiceItems.forEach(item => totalInvQty += item.quantity || 0);
    poItems.forEach(item => totalPoQty += item.quantity || 0);
    grnItems.forEach(item => totalGrnQty += item.quantity || 0);

    if (totalInvQty === totalPoQty && totalPoQty === totalGrnQty) {
        matches.quantity = true;
    } else {
        const qtyDiff = Math.abs(totalInvQty - totalGrnQty);
        const qtyVariance = (qtyDiff / totalPoQty) * 100;

        discrepancies.push({
            type: 'quantity_mismatch',
            severity: qtyVariance > 10 ? 'high' : 'medium',
            invoice: totalInvQty,
            po: totalPoQty,
            grn: totalGrnQty,
            variance: qtyVariance.toFixed(2) + '%',
            message: `Quantity variance of ${qtyVariance.toFixed(2)}%`
        });

        if (qtyVariance > 10) fraudScore += 15;
    }

    // 4. Price Matching (with 2% tolerance)
    let totalInvPrice = 0;
    let totalPoPrice = 0;

    invoiceItems.forEach(item => totalInvPrice += (item.quantity || 0) * (item.unitPrice || 0));
    poItems.forEach(item => totalPoPrice += (item.quantity || 0) * (item.unitPrice || 0));

    const priceTolerance = 0.02; // 2% tolerance
    const priceVariance = Math.abs(totalInvPrice - totalPoPrice) / totalPoPrice;

    if (priceVariance <= priceTolerance) {
        matches.price = true;
    } else {
        const priceDiff = totalInvPrice - totalPoPrice;
        discrepancies.push({
            type: 'price_mismatch',
            severity: priceVariance > 0.05 ? 'high' : 'medium',
            invoice: totalInvPrice,
            po: totalPoPrice,
            difference: priceDiff,
            variance: (priceVariance * 100).toFixed(2) + '%',
            message: `Price variance of ${(priceVariance * 100).toFixed(2)}% (${priceDiff >= 0 ? '+' : ''}$${priceDiff.toFixed(2)})`
        });

        if (priceVariance > 0.1) fraudScore += 25;
    }

    // 5. Tax Matching
    const invTax = invoice.totalTax || 0;
    const poTax = purchaseOrder.totalTax || 0;

    if (Math.abs(invTax - poTax) <= 0.01) {
        matches.tax = true;
    } else {
        discrepancies.push({
            type: 'tax_mismatch',
            severity: 'medium',
            invoice: invTax,
            po: poTax,
            difference: invTax - poTax,
            message: `Tax difference of $${Math.abs(invTax - poTax).toFixed(2)}`
        });
        fraudScore += 10;
    }

    // 6. Total Amount Matching
    const invTotal = invoice.totalAmount || (totalInvPrice + invTax);
    const poTotal = purchaseOrder.totalAmount || (totalPoPrice + poTax);

    if (Math.abs(invTotal - poTotal) <= 1.00) {
        matches.total = true;
    } else {
        discrepancies.push({
            type: 'total_mismatch',
            severity: 'high',
            invoice: invTotal,
            po: poTotal,
            difference: invTotal - poTotal,
            message: `Total amount difference of $${Math.abs(invTotal - poTotal).toFixed(2)}`
        });
    }

    // Determine overall status
    let status;
    const matchCount = Object.values(matches).filter(Boolean).length;
    const totalChecks = Object.keys(matches).length;

    if (matchCount === totalChecks) {
        status = 'matched';
    } else if (matchCount >= totalChecks * 0.7) {
        status = 'partially_matched';
    } else {
        status = 'mismatched';
    }

    // Additional fraud indicators
    const fraudIndicators = [];

    // Check for suspicious patterns
    if (invoice.invoiceDate && purchaseOrder.orderDate) {
        const invDate = new Date(invoice.invoiceDate);
        const poDate = new Date(purchaseOrder.orderDate);

        if (invDate < poDate) {
            fraudIndicators.push('Invoice date is before PO date');
            fraudScore += 15;
        }
    }

    // Check for round numbers (potential fraud)
    if (invTotal % 100 === 0 && invTotal > 1000) {
        fraudIndicators.push('Suspiciously round total amount');
        fraudScore += 5;
    }

    // Check for duplicate invoice number
    // (This would need backend integration in real implementation)

    return {
        status,
        matches,
        discrepancies,
        fraudScore: Math.min(fraudScore, 100),
        fraudRisk: fraudScore > 50 ? 'high' : fraudScore > 25 ? 'medium' : 'low',
        fraudIndicators,
        matchPercentage: ((matchCount / totalChecks) * 100).toFixed(1),
        summary: {
            invoice: {
                number: invoice.invoiceNumber,
                total: invTotal,
                items: invoiceItems.length,
                quantity: totalInvQty
            },
            purchaseOrder: {
                number: purchaseOrder.poNumber,
                total: poTotal,
                items: poItems.length,
                quantity: totalPoQty
            },
            grn: {
                number: grn.grnNumber,
                items: grnItems.length,
                quantity: totalGrnQty
            }
        }
    };
};

// Fraud detection helper
export const detectFraudPatterns = (matchingHistory, currentMatch) => {
    const patterns = [];

    // Pattern 1: Repeated similar amounts
    const recentMatches = matchingHistory.slice(-10);
    const similarAmounts = recentMatches.filter(m =>
        Math.abs(m.summary.invoice.total - currentMatch.summary.invoice.total) < 10
    );

    if (similarAmounts.length >= 3) {
        patterns.push({
            type: 'repeated_amounts',
            severity: 'medium',
            message: 'Multiple invoices with similar amounts detected'
        });
    }

    // Pattern 2: High frequency from same vendor
    const sameVendor = recentMatches.filter(m =>
        m.summary.invoice.vendorId === currentMatch.summary.invoice.vendorId
    );

    if (sameVendor.length >= 5) {
        patterns.push({
            type: 'high_frequency',
            severity: 'low',
            message: 'High invoice frequency from this vendor'
        });
    }

    return patterns;
};
