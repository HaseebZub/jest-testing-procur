import { useState, useCallback } from 'react';
import Papa from 'papaparse';

const REQUIRED_COLUMNS = [
    'Vendor Name',
    'Category',
    'Price',
    'Delivery Time',
    'Quality',
    'Transaction ID',
    'Date'
];

export const useCSVValidation = () => {
    const [validationResults, setValidationResults] = useState(null);
    const [isValidating, setIsValidating] = useState(false);

    const validateCSV = useCallback(async (file) => {
        setIsValidating(true);

        return new Promise((resolve) => {
            Papa.parse(file.file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const validation = performValidation(results, file);
                    setValidationResults(validation);
                    setIsValidating(false);
                    resolve(validation);
                },
                error: (error) => {
                    setIsValidating(false);
                    resolve({
                        isValid: false,
                        errors: [{ type: 'parse_error', message: error.message }],
                        file: file.name
                    });
                }
            });
        });
    }, []);

    const performValidation = (results, file) => {
        const errors = [];
        const warnings = [];
        const headers = results.meta.fields || [];
        const data = results.data;

        // Check for required columns
        const missingColumns = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
        if (missingColumns.length > 0) {
            errors.push({
                type: 'missing_headers',
                message: `Missing required columns: ${missingColumns.join(', ')}`,
                severity: 'critical'
            });
        }

        // Check for extra columns
        const extraColumns = headers.filter(col => !REQUIRED_COLUMNS.includes(col));
        if (extraColumns.length > 0) {
            warnings.push({
                type: 'extra_headers',
                message: `Extra columns found (will be ignored): ${extraColumns.join(', ')}`,
                severity: 'warning'
            });
        }

        // Validate data rows
        const invalidRows = [];
        data.forEach((row, index) => {
            const rowErrors = validateRow(row, index + 1);
            if (rowErrors.length > 0) {
                invalidRows.push({
                    rowNumber: index + 1,
                    data: row,
                    errors: rowErrors
                });
            }
        });

        if (invalidRows.length > 0) {
            errors.push({
                type: 'invalid_rows',
                message: `${invalidRows.length} row(s) contain validation errors`,
                severity: 'high',
                details: invalidRows.slice(0, 10) // Limit to first 10 for preview
            });
        }

        // Check for empty file
        if (data.length === 0) {
            errors.push({
                type: 'empty_file',
                message: 'CSV file contains no data rows',
                severity: 'critical'
            });
        }

        return {
            isValid: errors.length === 0,
            fileName: file.name,
            totalRows: data.length,
            validRows: data.length - invalidRows.length,
            invalidRows: invalidRows.length,
            errors,
            warnings,
            headers,
            data: data.slice(0, 5), // Preview first 5 rows
            invalidRowsDetails: invalidRows
        };
    };

    const validateRow = (row, rowNumber) => {
        const errors = [];

        // Required field validation
        REQUIRED_COLUMNS.forEach(col => {
            if (!row[col] || row[col].toString().trim() === '') {
                errors.push({
                    field: col,
                    message: `${col} is required but empty`,
                    type: 'required_field'
                });
            }
        });

        // Numeric validation for Price
        if (row['Price'] && isNaN(parseFloat(row['Price']))) {
            errors.push({
                field: 'Price',
                message: 'Price must be a valid number',
                type: 'invalid_format',
                value: row['Price']
            });
        }

        // Negative value check for Price
        if (row['Price'] && parseFloat(row['Price']) < 0) {
            errors.push({
                field: 'Price',
                message: 'Price cannot be negative',
                type: 'invalid_value',
                value: row['Price']
            });
        }

        // Numeric validation for Delivery Time
        if (row['Delivery Time'] && isNaN(parseInt(row['Delivery Time']))) {
            errors.push({
                field: 'Delivery Time',
                message: 'Delivery Time must be a valid number',
                type: 'invalid_format',
                value: row['Delivery Time']
            });
        }

        // Quality score validation (1-5)
        if (row['Quality']) {
            const quality = parseFloat(row['Quality']);
            if (isNaN(quality) || quality < 1 || quality > 5) {
                errors.push({
                    field: 'Quality',
                    message: 'Quality must be a number between 1 and 5',
                    type: 'invalid_range',
                    value: row['Quality']
                });
            }
        }

        // Date validation
        if (row['Date']) {
            const date = new Date(row['Date']);
            if (isNaN(date.getTime())) {
                errors.push({
                    field: 'Date',
                    message: 'Invalid date format',
                    type: 'invalid_format',
                    value: row['Date']
                });
            }
        }

        // Vendor Name length validation
        if (row['Vendor Name'] && row['Vendor Name'].length > 100) {
            errors.push({
                field: 'Vendor Name',
                message: 'Vendor Name exceeds maximum length of 100 characters',
                type: 'max_length',
                value: row['Vendor Name'].substring(0, 20) + '...'
            });
        }

        // Transaction ID format (alphanumeric plus dashes)
        if (row['Transaction ID'] && !/^[a-zA-Z0-9-]+$/.test(row['Transaction ID'])) {
            errors.push({
                field: 'Transaction ID',
                message: 'Transaction ID can only contain letters, numbers, and dashes',
                type: 'invalid_format',
                value: row['Transaction ID']
            });
        }

        return errors;
    };

    const validateMultipleFiles = async (files) => {
        const results = await Promise.all(
            files.map(file => validateCSV(file))
        );
        return results;
    };

    return {
        validateCSV,
        validateMultipleFiles,
        validationResults,
        isValidating,
        REQUIRED_COLUMNS
    };
};
