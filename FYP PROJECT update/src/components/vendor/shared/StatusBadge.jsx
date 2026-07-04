import React from 'react';

/**
 * Status badge component for displaying various states
 * Uses consistent color coding across the vendor portal
 */
export function StatusBadge({ status, type = 'default', className = '' }) {
    const getBadgeClass = () => {
        const baseClass = 'vendor-status-badge';

        // Normalize status
        const normalizedStatus = status?.toLowerCase().replace(/\s+/g, '-');

        // Status-specific classes
        switch (normalizedStatus) {
            case 'pending':
            case 'submitted':
            case 'in-progress':
                return `${baseClass} vendor-status-pending`;

            case 'approved':
            case 'awarded':
            case 'completed':
            case 'active':
                return `${baseClass} vendor-status-success`;

            case 'rejected':
            case 'cancelled':
            case 'expired':
                return `${baseClass} vendor-status-error`;

            case 'draft':
            case 'on-hold':
                return `${baseClass} vendor-status-warning`;

            case 'urgent':
            case 'critical':
                return `${baseClass} vendor-status-urgent`;

            default:
                return `${baseClass} vendor-status-default`;
        }
    };

    return (
        <span className={`${getBadgeClass()} ${className}`}>
            <span className="vendor-status-dot"></span>
            {status}
        </span>
    );
}

export default StatusBadge;
