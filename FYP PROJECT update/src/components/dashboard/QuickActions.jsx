import React from 'react';
import { Upload, Bell, FileText, PlusCircle } from 'lucide-react';

export default function QuickActions({ onUploadCSV, onViewNotifications, onCreateRFQ, onNewContract }) {
    const actions = [
        {
            id: 'upload',
            label: 'Upload CSV',
            icon: Upload,
            color: 'blue',
            onClick: onUploadCSV,
            description: 'Import vendor data'
        },
        {
            id: 'notifications',
            label: 'Notifications',
            icon: Bell,
            color: 'yellow',
            onClick: onViewNotifications,
            description: 'View alerts',
            badge: 12
        },
        {
            id: 'rfq',
            label: 'Create RFQ',
            icon: FileText,
            color: 'purple',
            onClick: onCreateRFQ,
            description: 'New quotation request'
        },
        {
            id: 'contract',
            label: 'Add Contract',
            icon: PlusCircle,
            color: 'green',
            onClick: onNewContract,
            description: 'Register new contract'
        }
    ];

    const getColorClasses = (color) => {
        const colors = {
            blue: 'bg-blue-500/20 text-blue-300 hover:bg-blue-500/30',
            yellow: 'bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30',
            purple: 'bg-purple-500/20 text-purple-300 hover:bg-purple-500/30',
            green: 'bg-green-500/20 text-green-300 hover:bg-green-500/30'
        };
        return colors[color] || colors.blue;
    };

    return (
        <div className="glass-card p-6">
            <h3 className="text-white font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
                {actions.map(action => {
                    const Icon = action.icon;
                    return (
                        <button
                            key={action.id}
                            onClick={action.onClick}
                            className={`relative p-4 rounded-xl transition-all text-left ${getColorClasses(action.color)}`}
                        >
                            {action.badge && (
                                <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                    {action.badge}
                                </span>
                            )}
                            <Icon size={24} className="mb-2" />
                            <div className="font-medium mb-1">{action.label}</div>
                            <div className="text-xs opacity-80">{action.description}</div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
