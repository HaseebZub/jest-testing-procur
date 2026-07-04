import React from 'react';

/**
 * Reusable select dropdown component
 * Maintains glassmorphic design system
 */
export function VendorSelect({
    label,
    name,
    value,
    onChange,
    options = [],
    error,
    placeholder = 'Select an option',
    required = false,
    disabled = false,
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
            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                disabled={disabled}
                className={`vendor-form-select ${error ? 'vendor-input-error' : ''}`}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && <span className="vendor-error-message">{error}</span>}
        </div>
    );
}

export default VendorSelect;
