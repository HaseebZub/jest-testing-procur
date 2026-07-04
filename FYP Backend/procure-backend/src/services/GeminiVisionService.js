/**
 * =====================================================
 * GEMINI VISION OCR SERVICE
 * Extracts structured data from invoice images
 * Using Gemini 2.5 Flash-Lite (Latest Model)
 * =====================================================
 */

const { GoogleGenerativeAI } = require("@google/generative-ai");

class GeminiVisionService {
    constructor() {
        // Initialize Gemini AI with stable model (Gemini 1.5 Flash)
        // Initialize Gemini AI with specified model
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash"
        });
    }

    /**
     * Extract invoice data from image using Gemini Vision
     * @param {Buffer} imageBuffer - Invoice image buffer
     * @param {string} mimeType - Image MIME type (image/png, image/jpeg, application/pdf)
     * @returns {Object} Extracted invoice data
     */
    async extractInvoiceData(imageBuffer, mimeType = 'image/png') {
        try {
            // In test environment or when MOCK_GEMINI=true, return deterministic mock data
            if (process.env.NODE_ENV === 'test' || process.env.MOCK_GEMINI === 'true') {
                return {
                    invoice_number: `MOCK-${Date.now()}`,
                    invoice_date: new Date().toISOString().split('T')[0],
                    due_date: null,
                    vendor_name: 'Mock Vendor',
                    customer_name: 'Mock Customer',
                    subtotal: 1000,
                    tax_amount: 0,
                    total_amount: 1000,
                    currency: 'PKR',
                    line_items: [],
                    clauses: [],
                    payment_terms: null,
                    delivery_terms: null,
                    warranty_terms: null,
                    notes: null,
                    ocr_confidence: 90
                };
            }
            console.log('🤖 Starting Gemini Vision extraction...');
            console.log(`📌 Using model: ${process.env.GEMINI_MODEL || 'gemini-2.5-flash'}`);

            // Convert buffer to base64
            const imageBase64 = imageBuffer.toString('base64');

            // Create detailed prompt for invoice extraction
            const prompt = this.createExtractionPrompt();

            const part = {
                inlineData: {
                    data: imageBase64,
                    mimeType: mimeType
                }
            };

            let retries = 3;
            let result;

            while (retries > 0) {
                try {
                    result = await this.model.generateContent([prompt, part]);
                    break; // Success
                } catch (error) {
                    if (error.message.includes('503') || error.message.includes('overloaded') || error.message.includes('unavailable')) {
                        console.warn(`⚠️ Gemini API overloaded. Retrying... (${retries} attempts left)`);
                        retries--;
                        if (retries === 0) throw error;
                        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
                    } else {
                        throw error;
                    }
                }
            }

            const response = await result.response;
            const text = response.text();

            console.log('✅ Gemini extraction complete');

            // Parse JSON response
            const extractedData = this.parseGeminiResponse(text);

            // Add confidence score
            extractedData.ocr_confidence = this.calculateConfidence(extractedData);

            return extractedData;

        } catch (error) {
            console.error('❌ Gemini Vision extraction failed:', error);
            throw new Error(`OCR extraction failed: ${error.message}`);
        }
    }

    /**
     * Create detailed extraction prompt for Gemini
     */
    createExtractionPrompt() {
        return `
You are an expert invoice data extraction AI. Analyze this invoice image and extract ALL information into a structured JSON format.

Extract the following fields (if present in the image):

1. BASIC INFORMATION:
   - invoice_number (string)
   - invoice_date (YYYY-MM-DD format)
   - due_date (YYYY-MM-DD format)
   - vendor_name (string)
   - customer_name (string)

2. FINANCIAL DETAILS:
   - subtotal (number, no currency symbols)
   - tax_amount (number)
   - total_amount (number)
   - currency (3-letter code like USD, PKR, EUR)

3. LINE ITEMS (array of objects):
   - description (string)
   - quantity (number)
   - unit_price (number)
   - amount (number)

4. CLAUSES (array of strings):
   Extract ALL terms, conditions, and clauses such as:
   - Payment terms (e.g., "Net 30 days", "Payment due within 30 days")
   - Delivery terms (e.g., "Delivery within 7 business days")
   - Warranty terms (e.g., "90-day warranty")
   - Late fees (e.g., "2% late fee after 30 days")
   - Discounts (e.g., "5% discount for early payment")
   - Special conditions
   - Any other contractual terms

5. ADDITIONAL FIELDS:
   - payment_terms (string)
   - delivery_terms (string)
   - warranty_terms (string)
   - notes (string)

IMPORTANT RULES:
1. Return ONLY valid JSON, no markdown formatting, no code blocks
2. Use null for missing fields, do NOT make up data
3. Extract ALL clauses you can find in the document
4. Be precise with numbers (no commas, just digits and decimals)
5. Dates must be in YYYY-MM-DD format
6. If a field is not visible or unclear, use null

Return the JSON in this exact structure:
{
  "invoice_number": "string or null",
  "invoice_date": "YYYY-MM-DD or null",
  "due_date": "YYYY-MM-DD or null",
  "vendor_name": "string or null",
  "customer_name": "string or null",
  "subtotal": number or null,
  "tax_amount": number or null,
  "total_amount": number or null,
  "currency": "string or null",
  "line_items": [
    {
      "description": "string",
      "quantity": number,
      "unit_price": number,
      "amount": number
    }
  ],
  "clauses": [
    "clause 1",
    "clause 2"
  ],
  "payment_terms": "string or null",
  "delivery_terms": "string or null",
  "warranty_terms": "string or null",
  "notes": "string or null"
}

Now extract the data from the invoice image:
`;
    }

    /**
     * Parse Gemini response and clean JSON
     */
    parseGeminiResponse(text) {
        try {
            // Remove markdown code blocks if present
            let cleanText = text.trim();

            // Remove ```json and ``` markers
            cleanText = cleanText.replace(/```json\n?/g, '');
            cleanText = cleanText.replace(/```\n?/g, '');
            cleanText = cleanText.trim();

            // Parse JSON
            const data = JSON.parse(cleanText);

            // Validate and normalize data
            return this.normalizeExtractedData(data);

        } catch (error) {
            console.error('Failed to parse Gemini response:', error);
            console.log('Raw response:', text);
            throw new Error('Failed to parse OCR response as JSON');
        }
    }

    /**
     * Normalize extracted data
     */
    normalizeExtractedData(data) {
        return {
            invoice_number: data.invoice_number || null,
            invoice_date: data.invoice_date || null,
            due_date: data.due_date || null,
            vendor_name: data.vendor_name || null,
            customer_name: data.customer_name || null,
            subtotal: this.parseNumber(data.subtotal),
            tax_amount: this.parseNumber(data.tax_amount),
            total_amount: this.parseNumber(data.total_amount),
            currency: data.currency || 'PKR',
            line_items: Array.isArray(data.line_items) ? data.line_items : [],
            clauses: Array.isArray(data.clauses) ? data.clauses : [],
            payment_terms: data.payment_terms || null,
            delivery_terms: data.delivery_terms || null,
            warranty_terms: data.warranty_terms || null,
            notes: data.notes || null
        };
    }

    /**
     * Parse number safely
     */
    parseNumber(value) {
        if (value === null || value === undefined || value === '') {
            return null;
        }
        const num = parseFloat(value);
        return isNaN(num) ? null : num;
    }

    /**
     * Calculate confidence score based on extracted data completeness
     */
    calculateConfidence(data) {
        let score = 0;
        let totalFields = 0;

        // Check critical fields
        const criticalFields = [
            'invoice_number', 'invoice_date', 'vendor_name',
            'total_amount', 'currency'
        ];

        criticalFields.forEach(field => {
            totalFields++;
            console.log(field, data[field]);
            if (data[field] !== null && data[field] !== '') {
                score += 15; // 15 points per critical field
            }
        });

        // Check line items
        if (data.line_items && data.line_items.length > 0) {
            score += 15;
        }

        // Check clauses
        if (data.clauses && data.clauses.length > 0) {
            score += 10;
        }

        return Math.min(score, 100);
    }

    /**
     * Extract data from multiple invoices in parallel
     */
    async extractMultipleInvoices(imageBuffers) {
        try {
            const promises = imageBuffers.map(buffer =>
                this.extractInvoiceData(buffer)
            );

            return await Promise.all(promises);
        } catch (error) {
            console.error('Error extracting multiple invoices:', error);
            throw error;
        }
    }

    /**
     * Health check for Gemini API
     */
    async healthCheck() {
        try {
            // Simple test with a minimal prompt
            const result = await this.model.generateContent("Say 'OK'");
            const response = await result.response;
            return response.text().includes('OK');
        } catch (error) {
            console.error('Gemini health check failed:', error);
            return false;
        }
    }
}

module.exports = new GeminiVisionService();
