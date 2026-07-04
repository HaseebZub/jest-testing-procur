// CORRECTED validatePrice function
// Replace lines 90-108 in RFQCreationWizardNew.jsx with this:

const validatePrice = (price) => {
    // Price is optional, but if provided must be valid
    if (price !== '' && price !== null && price !== undefined) {
        // Convert to string to check for invalid patterns
        const priceStr = String(price).trim();

        // Empty string after trim is invalid if original was not empty
        if (priceStr === '') {
            return 'Enter a valid price amount.';
        }

        // Check for invalid characters (anything other than digits and decimal point)
        // This will catch: letters (abc), dashes (--), special characters, etc.
        if (/[^0-9.]/.test(priceStr)) {
            return 'Enter a valid price amount.';
        }

        // Check for multiple decimal points (e.g., 12.50.30)
        const decimalCount = (priceStr.match(/\./g) || []).length;
        if (decimalCount > 1) {
            return 'Enter a valid price amount.';
        }

        // Check if it starts or ends with decimal point (e.g., .50 or 50.)
        if (priceStr.startsWith('.') || priceStr.endsWith('.')) {
            return 'Enter a valid price amount.';
        }

        // Try to parse as number
        const numPrice = parseFloat(priceStr);
        if (isNaN(numPrice) || numPrice < 0) {
            return 'Enter a valid price amount.';
        }
    }
    return null;
};

// WHAT THIS FIXES:
// ✅ Rejects "12--" (contains dashes)
// ✅ Rejects "12--0" (contains dashes)
// ✅ Rejects "1200abc" (contains letters)
// ✅ Rejects "--50" (contains dashes)
// ✅ Rejects "12.50.30" (multiple decimals)
// ✅ Rejects ".50" (starts with decimal)
// ✅ Rejects "50." (ends with decimal)
// ✅ Accepts "1200" (valid)
// ✅ Accepts "1200.50" (valid)
// ✅ Accepts "0" (valid)
// ✅ Accepts "" (empty - price is optional)
