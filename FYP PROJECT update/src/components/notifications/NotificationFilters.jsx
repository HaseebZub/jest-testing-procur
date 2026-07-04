import React from 'react';

const NotificationFilters = ({ activeFilter, onFilterChange, counts }) => {
    const filters = [
        { id: 'all', label: 'All Alerts' },
        { id: 'critical', label: 'High Risk', color: 'text-red-400' },
        { id: 'warning', label: 'Warnings', color: 'text-amber-400' },
        { id: 'success', label: 'Opportunities', color: 'text-emerald-400' },
        { id: 'info', label: 'System', color: 'text-blue-400' }
    ];

    return (
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl mb-6 overflow-x-auto">
            {filters.map(filter => (
                <button
                    key={filter.id}
                    onClick={() => onFilterChange(filter.id)}
                    className={`
                        relative px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap
                        ${activeFilter === filter.id
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }
                    `}
                >
                    <span className="flex items-center gap-2">
                        {filter.label}
                        {counts[filter.id] > 0 && (
                            <span className={`
                                px-1.5 py-0.5 rounded-md text-[10px] 
                                ${activeFilter === filter.id ? 'bg-white text-blue-600' : 'bg-white/10 text-gray-300'}
                            `}>
                                {counts[filter.id]}
                            </span>
                        )}
                    </span>
                </button>
            ))}
        </div>
    );
};

export default NotificationFilters;
