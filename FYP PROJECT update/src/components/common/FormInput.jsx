import React from 'react';
import { AlertCircle } from 'lucide-react';

const FormInput = React.forwardRef(({
    label,
    name,
    type = 'text',
    required = false,
    error,
    touched,
    value,
    onChange,
    onBlur,
    placeholder,
    disabled = false,
    className = '',
    helpText,
    ...props
}, ref) => {
    const hasError = touched && error;

    const inputClasses = `
        w-full px-4 py-3 rounded-xl border transition-all
        ${hasError
            ? 'border-red-500/50 bg-red-500/5 text-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
            : 'border-white/10 bg-white/5 text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        placeholder-gray-500 focus:outline-none
        ${className}
    `;

    return (
        <div className="space-y-2">
            {label && (
                <label htmlFor={name} className="block text-sm font-medium text-gray-300">
                    {label}
                    {required && <span className="text-red-400 ml-1">*</span>}
                </label>
            )}

            <div className="relative">
                <input
                    ref={ref}
                    id={name}
                    name={name}
                    type={type}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={inputClasses}
                    aria-invalid={hasError ? 'true' : 'false'}
                    aria-describedby={hasError ? `${name}-error` : undefined}
                    {...props}
                />
            </div>

            {hasError && (
                <div
                    id={`${name}-error`}
                    className="flex items-start gap-2 text-sm text-red-400 animate-in slide-in-from-top-1"
                >
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                </div>
            )}

            {helpText && !hasError && (
                <p className="text-sm text-gray-500">{helpText}</p>
            )}
        </div>
    );
});

FormInput.displayName = 'FormInput';

export default FormInput;
