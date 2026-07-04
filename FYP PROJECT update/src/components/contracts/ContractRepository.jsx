import React, { useState } from 'react';
import { FileText, Calendar, DollarSign, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const ContractRepository = ({ onSelectContract }) => {
    const [filter, setFilter] = useState('all');

    const contracts = [
        { id: 1, vendor: 'Alpha Logistics Pvt Ltd', amount: 250000, startDate: '2024-01-15', endDate: '2025-01-15', status: 'expiring', performance: 91, daysLeft: 13 },
        { id: 2, vendor: 'Acme Corp', amount: 180000, startDate: '2023-06-01', endDate: '2025-06-01', status: 'active', performance: 94, daysLeft: 182 },
        { id: 3, vendor: 'GlobalParts Ltd', amount: 95000, startDate: '2023-11-20', endDate: '2024-11-20', status: 'expired', performance: 68, daysLeft: -11 },
        { id: 4, vendor: 'TechSupply Inc', amount: 320000, startDate: '2024-03-01', endDate: '2026-03-01', status: 'active', performance: 89, daysLeft: 456 },
        { id: 5, vendor: 'QuickShip Co', amount: 140000, startDate: '2024-02-10', endDate: '2025-02-10', status: 'expiring', performance: 85, daysLeft: 28 },
        { id: 6, vendor: 'MegaSupply', amount: 210000, startDate: '2023-09-15', endDate: '2025-09-15', status: 'active', performance: 92, daysLeft: 288 },
    ];

    const filteredContracts = contracts.filter(c => {
        if (filter === 'all') return true;
        return c.status === filter;
    });

    const getStatusConfig = (status) => {
        switch (status) {
            case 'active':
                return { label: 'Active', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: CheckCircle };
            case 'expiring':
                return { label: 'Expiring Soon', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: AlertTriangle };
            case 'expired':
                return { label: 'Expired', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: Clock };
            default:
                return { label: 'Unknown', color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20', icon: FileText };
        }
    };

    return (
        <div className="space-y-6">
            {/* Filter Tabs */}
            <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
                {[
                    { id: 'all', label: 'All Contracts', count: contracts.length },
                    { id: 'active', label: 'Active', count: contracts.filter(c => c.status === 'active').length },
                    { id: 'expiring', label: 'Expiring Soon', count: contracts.filter(c => c.status === 'expiring').length },
                    { id: 'expired', label: 'Expired', count: contracts.filter(c => c.status === 'expired').length },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                    >
                        {tab.label} <span className={`ml-2 px-1.5 py-0.5 rounded text-xs ${filter === tab.id ? 'bg-white/20' : 'bg-white/10'}`}>{tab.count}</span>
                    </button>
                ))}
            </div>

            {/* Contract Grid or Empty State */}
            {filteredContracts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredContracts.map((contract, index) => {
                        const statusConfig = getStatusConfig(contract.status);
                        const StatusIcon = statusConfig.icon;

                        return (
                            <div
                                key={contract.id}
                                onClick={() => onSelectContract(contract)}
                                className="glass-card p-5 cursor-pointer hover:bg-white/10 transition-all duration-300 hover:scale-105 group fade-up"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                {/* Header */}
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/5 rounded-lg text-gray-400 group-hover:text-white transition-colors">
                                            <FileText size={20} />
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-sm leading-tight">{contract.vendor}</h3>
                                            <p className="text-xs text-gray-500 mt-0.5">Contract #{contract.id}</p>
                                        </div>
                                    </div>
                                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold border ${statusConfig.bg} ${statusConfig.color} ${statusConfig.border}`}>
                                        <StatusIcon size={12} /> {statusConfig.label}
                                    </span>
                                </div>

                                {/* Contract Details */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-400 flex items-center gap-1.5">
                                            <DollarSign size={14} /> Value
                                        </span>
                                        <span className="text-white font-bold">${contract.amount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-400 flex items-center gap-1.5">
                                            <Calendar size={14} /> End Date
                                        </span>
                                        <span className="text-white font-mono text-xs">{contract.endDate}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-400">Performance</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${contract.performance >= 90 ? 'bg-emerald-500' : contract.performance >= 70 ? 'bg-blue-500' : 'bg-red-500'}`}
                                                    style={{ width: `${contract.performance}%` }}
                                                />
                                            </div>
                                            <span className="text-white font-bold text-xs">{contract.performance}%</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <p className="text-xs text-gray-400">
                                        {contract.daysLeft > 0 ? `${contract.daysLeft} days remaining` : `Expired ${Math.abs(contract.daysLeft)} days ago`}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="glass-card flex flex-col items-center justify-center py-16 px-8 text-center">
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                        <FileText size={40} className="text-gray-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">No Contracts Found</h3>
                    <p className="text-gray-400 mb-6 max-w-md">
                        {filter === 'all'
                            ? "You haven't added any contracts yet."
                            : `No contracts found with status "${filter}".`}
                    </p>
                    <button className="btn-primary">
                        Add New Contract
                    </button>
                </div>
            )}
        </div>
    );
};

export default ContractRepository;
