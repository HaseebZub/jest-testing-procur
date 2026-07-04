import React from 'react';

/**
 * Reusable form input component with validation support
 * Maintains glassmorphic design system
 */
export function VendorFormInput({
    label,
    name,
    type = 'text',
    value,
    onChange,
    error,
    placeholder,
    required = false,
    disabled = false,
    min,
    max,
    step,
    className = ''
}) {
    return (
        <div className={`vendor-form-group ${className}`}>
            {label && (
                <label htmlFor={name} className="vendor-form-label">
                    {label}
                    {required && <span className="vendor-required">*</span>}
                </label>
            )}
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                min={min}
                max={max}
                step={step}
                className={`vendor-form-input ${error ? 'vendor-input-error' : ''}`}
            />
            {error && <span className="vendor-error-message">{error}</span>}
        </div>
    );
}

export default VendorFormInput;
