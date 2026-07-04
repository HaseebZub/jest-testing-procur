import React from 'react';

/**
 * VendorToggle - Modern toggle component matching Procurement Dashboard style
 * @param {boolean} checked - Toggle state
 * @param {function} onChange - Handler for state change
 * @param {string} label - Optional label text
 * @param {boolean} disabled - Whether toggle is disabled
 */
export function VendorToggle({ checked, onChange, label, disabled = false }) {
    return (
        <label className="vendor-toggle-wrapper">
            {label && <span className="vendor-toggle-label">{label}</span>}
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={disabled}
                className={`vendor-toggle ${checked ? 'vendor-toggle-checked' : ''} ${disabled ? 'vendor-toggle-disabled' : ''}`}
                onClick={() => !disabled && onChange(!checked)}
                onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
                        e.preventDefault();
                        onChange(!checked);
                    }
                }}
            >
                <span className="vendor-toggle-slider" />
            </button>
        </label>
    );
}

export default VendorToggle;
