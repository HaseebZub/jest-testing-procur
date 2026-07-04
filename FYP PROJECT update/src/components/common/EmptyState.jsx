import React from 'react';
import { Inbox, Package, FileX, AlertCircle } from 'lucide-react';

export default function EmptyState({
    type = 'general',
    title,
    message,
    actionText,
    onAction
}) {
    const getIcon = () => {
        switch (type) {
            case 'orders':
                return <Package size={64} className="text-gray-600" />;
            case 'files':
                return <FileX size={64} className="text-gray-600" />;
            case 'error':
                return <AlertCircle size={64} className="text-gray-600" />;
            default:
                return <Inbox size={64} className="text-gray-600" />;
        }
    };

    return (
        <div className="flex flex-col items-center justify-center text-center p-12">
            <div className="mb-6 opacity-50">
                {getIcon()}
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
                {title || 'No data available'}
            </h3>
            <p className="text-gray-400 mb-6 max-w-md">
                {message || 'There are no items to display at the moment.'}
            </p>
            {actionText && onAction && (
                <button
                    onClick={onAction}
                    className="btn-primary"
                >
                    {actionText}
                </button>
            )}
        </div>
    );
}
