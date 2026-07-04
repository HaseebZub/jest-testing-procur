import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Loading spinner component
 * Maintains glassmorphic design system
 */
export function LoadingSpinner({ size = 'medium', text = 'Loading...', className = '' }) {
    const sizeClasses = {
        small: 'vendor-spinner-small',
        medium: 'vendor-spinner-medium',
        large: 'vendor-spinner-large'
    };

    return (
        <div className={`vendor-loading-container ${className}`}>
            <Loader2 className={`vendor-spinner ${sizeClasses[size]}`} />
            {text && <p className="vendor-loading-text">{text}</p>}
        </div>
    );
}

export default LoadingSpinner;
