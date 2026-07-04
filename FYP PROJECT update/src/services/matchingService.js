/**
 * Service for handling PO-Invoice-GRN matching logic
 */

// Mock data for demonstration
const MOCK_PO = {
    id: 'PO-2024-001',
    vendor: 'TechSolutions Inc.',
    date: '2024-11-15',
    items: [
        { id: 1, description: 'High-Performance Server Blade', quantity: 5, unitPrice: 2500.00, total: 12500.00 },
        { id: 2, description: 'Enterprise SSD 4TB', quantity: 10, unitPrice: 450.00, total: 4500.00 },
        { id: 3, description: 'Rack Mount Kit', quantity: 5, unitPrice: 120.00, total: 600.00 }
    ],
    totalAmount: 17600.00
};

const MOCK_INVOICE = {
    id: 'INV-9982',
    poReference: 'PO-2024-001',
    vendor: 'TechSolutions Inc.',
    date: '2024-11-20',
    items: [
        { id: 1, description: 'High-Performance Server Blade', quantity: 5, unitPrice: 2500.00, total: 12500.00 }, // Exact match
        { id: 2, description: 'Enterprise SSD 4TB', quantity: 10, unitPrice: 465.00, total: 4650.00 }, // Price mismatch (within tolerance?)
        { id: 3, description: 'Rack Mount Kit', quantity: 4, unitPrice: 120.00, total: 480.00 } // Quantity mismatch
    ],
    subtotal: 17630.00,
    tax: 1763.00,
    totalAmount: 19393.00
};

const MOCK_GRN = {
    id: 'GRN-5541',
    poReference: 'PO-2024-001',
    date: '2024-11-18',
    items: [
        { id: 1, description: 'High-Performance Server Blade', quantity: 5, received: 5, accepted: 5 },
        { id: 2, description: 'Enterprise SSD 4TB', quantity: 10, received: 10, accepted: 10 },
        { id: 3, description: 'Rack Mount Kit', quantity: 5, received: 4, accepted: 4 } // Short shipment
    ]
};

export const matchingService = {
    /**
     * Simulates extracting data from an uploaded document
     * @param {File} file - The uploaded file
     * @param {string} type - 'PO', 'INVOICE', or 'GRN'
     * @returns {Promise<Object>} Extracted data
     */
    extractData: async (file, type) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                switch (type) {
                    case 'PO':
                        resolve(MOCK_PO);
                        break;
                    case 'INVOICE':
                        resolve(MOCK_INVOICE);
                        break;
                    case 'GRN':
                        resolve(MOCK_GRN);
                        break;
                    default:
                        resolve(null);
                }
            }, 1500); // Simulate processing delay
        });
    },

    /**
     * Validates if a value is within tolerance
     * @param {number} expected - The expected value (from PO)
     * @param {number} actual - The actual value (from Invoice/GRN)
     * @param {number} tolerancePercent - Tolerance percentage (default 5%)
     * @returns {Object} Status and variance
     */
    validateTolerance: (expected, actual, tolerancePercent = 5) => {
        const variance = ((actual - expected) / expected) * 100;
        const absVariance = Math.abs(variance);

        let status = 'MATCH';
        if (absVariance === 0) {
            status = 'MATCH';
        } else if (absVariance <= tolerancePercent) {
            status = 'TOLERANCE';
        } else {
            status = 'MISMATCH';
        }

        return {
            status,
            variance: Number(variance.toFixed(2)),
            expected,
            actual
        };
    },

    /**
     * Performs 3-way matching logic
     * @param {Object} po - Purchase Order data
     * @param {Object} invoice - Invoice data
     * @param {Object} grn - Goods Received Note data
     * @returns {Object} Matching results
     */
    matchDocuments: (po, invoice, grn) => {
        if (!po || !invoice) return null;

        const results = po.items.map(poItem => {
            // Find corresponding items
            const invItem = invoice.items.find(i => i.description === poItem.description) || {};
            const grnItem = grn ? grn.items.find(i => i.description === poItem.description) || {} : {};

            // Validate Quantity (PO vs Invoice)
            const qtyMatch = matchingService.validateTolerance(poItem.quantity, invItem.quantity || 0);

            // Validate Price (PO vs Invoice)
            const priceMatch = matchingService.validateTolerance(poItem.unitPrice, invItem.unitPrice || 0);

            // Validate GRN (PO vs GRN Quantity)
            const grnMatch = grn ? matchingService.validateTolerance(poItem.quantity, grnItem.accepted || 0) : null;

            // Determine overall line status
            let lineStatus = 'MATCH';
            if (qtyMatch.status === 'MISMATCH' || priceMatch.status === 'MISMATCH' || (grnMatch && grnMatch.status === 'MISMATCH')) {
                lineStatus = 'MISMATCH';
            } else if (qtyMatch.status === 'TOLERANCE' || priceMatch.status === 'TOLERANCE' || (grnMatch && grnMatch.status === 'TOLERANCE')) {
                lineStatus = 'WARNING';
            }

            return {
                item: poItem.description,
                poData: poItem,
                invData: invItem,
                grnData: grnItem,
                validation: {
                    quantity: qtyMatch,
                    price: priceMatch,
                    grn: grnMatch
                },
                status: lineStatus
            };
        });

        // Calculate totals match
        const totalMatch = matchingService.validateTolerance(po.totalAmount, invoice.subtotal);

        return {
            lineItems: results,
            summary: {
                totalMatch,
                poTotal: po.totalAmount,
                invTotal: invoice.totalAmount,
                matchStatus: totalMatch.status === 'MISMATCH' ? 'FAILED' : (totalMatch.status === 'TOLERANCE' ? 'WARNING' : 'PASSED')
            }
        };
    }
};
