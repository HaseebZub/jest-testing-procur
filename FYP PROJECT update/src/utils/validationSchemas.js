import { z } from 'zod';

// Common validation patterns
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[\d\s\-\+\(\)]+$/;
const alphanumericRegex = /^[a-zA-Z0-9-_]+$/;

// Sanitization helper (prevent XSS)
const sanitizeInput = (value) => {
    if (typeof value !== 'string') return value;
    return value
        .replace(/<script[^>]*>.*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '');
};

// Vendor Schema
export const vendorSchema = z.object({
    vendorName: z.string()
        .min(1, 'Vendor name is required')
        .max(100, 'Vendor name must not exceed 100 characters')
        .transform(sanitizeInput),
    category: z.string()
        .min(1, 'Category is required'),
    email: z.string()
        .min(1, 'Email is required')
        .regex(emailRegex, 'Invalid email format'),
    phone: z.string()
        .optional()
        .refine(val => !val || phoneRegex.test(val), 'Invalid phone number format'),
    contactPerson: z.string()
        .min(1, 'Contact person is required')
        .max(50, 'Contact person name must not exceed 50 characters')
        .transform(sanitizeInput),
    address: z.string()
        .optional()
        .transform(sanitizeInput),
    taxId: z.string()
        .optional()
        .refine(val => !val || alphanumericRegex.test(val), 'Tax ID can only contain letters, numbers, and dashes')
});

// Contract Schema
export const contractSchema = z.object({
    title: z.string()
        .min(1, 'Contract title is required')
        .max(200, 'Title must not exceed 200 characters')
        .transform(sanitizeInput),
    vendorId: z.string()
        .min(1, 'Vendor selection is required'),
    startDate: z.string()
        .min(1, 'Start date is required')
        .refine(val => !isNaN(Date.parse(val)), 'Invalid date format'),
    endDate: z.string()
        .min(1, 'End date is required')
        .refine(val => !isNaN(Date.parse(val)), 'Invalid date format'),
    value: z.number()
        .positive('Contract value must be positive')
        .finite('Contract value must be a valid number'),
    renewalTerms: z.string()
        .optional()
        .transform(sanitizeInput),
    paymentTerms: z.string()
        .optional()
        .transform(sanitizeInput),
    penaltyClauses: z.string()
        .optional()
        .transform(sanitizeInput),
    serviceScope: z.string()
        .min(1, 'Service scope is required')
        .transform(sanitizeInput),
    contractFile: z.instanceof(File)
        .optional()
        .refine(
            file => !file || file.type === 'application/pdf',
            'Only PDF files are allowed'
        )
        .refine(
            file => !file || file.size <= 10485760, // 10MB
            'File size must not exceed 10MB'
        )
}).refine(
    data => new Date(data.startDate) < new Date(data.endDate),
    {
        message: 'End date must be after start date',
        path: ['endDate']
    }
);

// RFQ Schema
export const rfqSchema = z.object({
    title: z.string()
        .min(1, 'RFQ title is required')
        .max(200, 'Title must not exceed 200 characters')
        .transform(sanitizeInput),
    items: z.array(z.object({
        name: z.string().min(1, 'Item name is required'),
        quantity: z.number()
            .int('Quantity must be a whole number')
            .positive('Quantity must be greater than 0'),
        specifications: z.string().optional()
    })).min(1, 'At least one item is required'),
    deliveryDate: z.string()
        .min(1, 'Delivery date is required')
        .refine(val => !isNaN(Date.parse(val)), 'Invalid date format')
        .refine(
            val => new Date(val) >= new Date(new Date().setHours(0, 0, 0, 0)),
            'Delivery date must be today or in the future'
        ),
    vendors: z.array(z.string())
        .min(1, 'At least one vendor must be selected'),
    attachments: z.array(z.instanceof(File))
        .optional()
        .refine(
            files => !files || files.every(f => f.size <= 5242880), // 5MB
            'Each file must not exceed 5MB'
        ),
    notes: z.string()
        .optional()
        .transform(sanitizeInput)
});

// Invoice Schema
export const invoiceSchema = z.object({
    invoiceNumber: z.string()
        .min(1, 'Invoice number is required')
        .refine(val => alphanumericRegex.test(val), 'Invoice number can only contain letters, numbers, and dashes'),
    poNumber: z.string()
        .min(1, 'PO number is required'),
    vendorId: z.string()
        .min(1, 'Vendor is required'),
    items: z.array(z.object({
        description: z.string().min(1, 'Item description is required'),
        quantity: z.number().positive('Quantity must be positive'),
        unitPrice: z.number().positive('Unit price must be positive'),
        tax: z.number().min(0, 'Tax cannot be negative')
    })).min(1, 'At least one item is required'),
    invoiceDate: z.string()
        .min(1, 'Invoice date is required')
        .refine(val => !isNaN(Date.parse(val)), 'Invalid date format'),
    dueDate: z.string()
        .min(1, 'Due date is required')
        .refine(val => !isNaN(Date.parse(val)), 'Invalid date format')
});

// User/Login Schema
export const loginSchema = z.object({
    email: z.string()
        .min(1, 'Email is required')
        .regex(emailRegex, 'Invalid email format'),
    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .max(100, 'Password must not exceed 100 characters')
});

// Registration Schema
export const registrationSchema = loginSchema.extend({
    confirmPassword: z.string(),
    fullName: z.string()
        .min(1, 'Full name is required')
        .max(100, 'Name must not exceed 100 characters')
        .transform(sanitizeInput),
    role: z.enum(['procurement_officer', 'vendor', 'admin'], {
        errorMap: () => ({ message: 'Invalid role selection' })
    })
}).refine(
    data => data.password === data.confirmPassword,
    {
        message: 'Passwords do not match',
        path: ['confirmPassword']
    }
);

// Generic number validation
export const positiveNumberSchema = z.number()
    .positive('Value must be positive')
    .finite('Value must be a valid number');

// Generic string validation
export const requiredStringSchema = (fieldName, maxLength = 255) =>
    z.string()
        .min(1, `${fieldName} is required`)
        .max(maxLength, `${fieldName} must not exceed ${maxLength} characters`)
        .transform(sanitizeInput);

// Date range validation
export const dateRangeSchema = z.object({
    startDate: z.string()
        .min(1, 'Start date is required')
        .refine(val => !isNaN(Date.parse(val)), 'Invalid start date format'),
    endDate: z.string()
        .min(1, 'End date is required')
        .refine(val => !isNaN(Date.parse(val)), 'Invalid end date format')
}).refine(
    data => new Date(data.startDate) <= new Date(data.endDate),
    {
        message: 'End date must be after or equal to start date',
        path: ['endDate']
    }
);

export { sanitizeInput };
