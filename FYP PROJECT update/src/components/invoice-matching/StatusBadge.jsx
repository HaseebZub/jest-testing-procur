import React from 'react';

const StatusBadge = ({ status, value, type = 'default' }) => {
    const getStyles = () => {
        switch (status) {
            case 'MATCH':
            case 'PASSED':
                return 'bg-green-500/10 text-green-400 border-green-500/20';
            case 'TOLERANCE':
            case 'WARNING':
                return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
            case 'MISMATCH':
            case 'FAILED':
                return 'bg-red-500/10 text-red-400 border-red-500/20';
            default:
                return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
        }
    };

    return (
        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyles()}`}>
            {status}
            {value !== undefined && (
                <span className="ml-1 opacity-75">
                    ({value > 0 ? '+' : ''}{value}%)
                </span>
            )}
        </div>
    );
};

export default StatusBadge;
