import { useState, useCallback } from 'react';

export const useFormValidation = (schema) => {
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isValidating, setIsValidating] = useState(false);

    // Validate entire form
    const validate = useCallback(async (data) => {
        setIsValidating(true);
        try {
            await schema.parseAsync(data);
            setErrors({});
            setIsValidating(false);
            return { isValid: true, errors: {} };
        } catch (error) {
            if (error.errors) {
                const formattedErrors = {};
                error.errors.forEach(err => {
                    const path = err.path.join('.');
                    formattedErrors[path] = err.message;
                });
                setErrors(formattedErrors);
                setIsValidating(false);
                return { isValid: false, errors: formattedErrors };
            }
            setIsValidating(false);
            return { isValid: false, errors: { general: 'Validation failed' } };
        }
    }, [schema]);

    // Validate single field
    const validateField = useCallback(async (fieldName, value, formData = {}) => {
        try {
            // Extract the specific field schema
            const fieldSchema = schema.shape[fieldName];
            if (!fieldSchema) {
                return { isValid: true };
            }

            await fieldSchema.parseAsync(value);
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[fieldName];
                return newErrors;
            });
            return { isValid: true };
        } catch (error) {
            if (error.errors) {
                const errorMessage = error.errors[0]?.message || 'Invalid value';
                setErrors(prev => ({
                    ...prev,
                    [fieldName]: errorMessage
                }));
                return { isValid: false, error: errorMessage };
            }
            return { isValid: true };
        }
    }, [schema]);

    // Mark field as touched
    const touchField = useCallback((fieldName) => {
        setTouched(prev => ({ ...prev, [fieldName]: true }));
    }, []);

    // Mark multiple fields as touched
    const touchFields = useCallback((fieldNames) => {
        const newTouched = {};
        fieldNames.forEach(field => {
            newTouched[field] = true;
        });
        setTouched(prev => ({ ...prev, ...newTouched }));
    }, []);

    // Reset validation state
    const reset = useCallback((keepErrors = false) => {
        setTouched({});
        if (!keepErrors) {
            setErrors({});
        }
    }, []);

    // Clear specific field error
    const clearError = useCallback((fieldName) => {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[fieldName];
            return newErrors;
        });
    }, []);

    // Check if form is valid
    const isValid = Object.keys(errors).length === 0;

    // Check if specific field has error and is touched
    const hasFieldError = useCallback((fieldName) => {
        return touched[fieldName] && errors[fieldName];
    }, [touched, errors]);

    // Get field error message
    const getFieldError = useCallback((fieldName) => {
        return touched[fieldName] ? errors[fieldName] : undefined;
    }, [touched, errors]);

    return {
        errors,
        touched,
        isValidating,
        isValid,
        validate,
        validateField,
        touchField,
        touchFields,
        reset,
        clearError,
        hasFieldError,
        getFieldError
    };
};
