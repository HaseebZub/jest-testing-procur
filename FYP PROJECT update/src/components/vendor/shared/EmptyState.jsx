import React from 'react';
import { Inbox } from 'lucide-react';

/**
 * Empty state component for when there's no data to display
 * Maintains glassmorphic design system
 */
export function EmptyState({
    icon: Icon = Inbox,
    title = 'No data available',
    description,
    actionLabel,
    onAction,
    className = ''
}) {
    return (
        <div className={`vendor-empty-state ${className}`}>
            <div className="vendor-empty-icon">
                <Icon size={48} />
            </div>
            <h3 className="vendor-empty-title">{title}</h3>
            {description && <p className="vendor-empty-description">{description}</p>}
            {actionLabel && onAction && (
                <button onClick={onAction} className="vendor-empty-action">
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

export default EmptyState;
