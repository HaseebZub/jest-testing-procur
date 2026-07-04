import React, { useState } from 'react';
import { Filter, X, SlidersHorizontal } from 'lucide-react';

export default function DashboardFilterSidebar({ isOpen, onClose, onApplyFilters }) {
    const [filters, setFilters] = useState({
        dateRange: 'all',
        category: 'all',
        vendor: 'all',
        riskLevel: 'all',
        status: 'all',
        minAmount: '',
        maxAmount: ''
    });

    const categories = ['IT Services', 'Logistics', 'Hardware', 'Software', 'Consulting'];
    const riskLevels = ['Low', 'Medium', 'High'];
    const statuses = ['Active', 'Pending', 'Completed', 'Cancelled'];

    const handleChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    const handleApply = () => {
        onApplyFilters(filters);
        onClose();
    };

    const handleReset = () => {
        setFilters({
            dateRange: 'all',
            category: 'all',
            vendor: 'all',
            riskLevel: 'all',
            status: 'all',
            minAmount: '',
            maxAmount: ''
        });
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                onClick={onClose}
            />

            {/* Sidebar */}
            <div className="fixed right-0 top-0 h-full w-80 glass-card border-l border-white/10 z-50 overflow-y-auto animate-in slide-in-from-right">
                <div className="p-6 space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <SlidersHorizontal className="text-blue-400" size={24} />
                            <h3 className="text-xl font-bold text-white">Filters</h3>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <X className="text-gray-400" size={20} />
                        </button>
                    </div>

                    {/* Date Range */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Time Period</label>
                        <select
                            value={filters.dateRange}
                            onChange={(e) => handleChange('dateRange', e.target.value)}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50"
                        >
                            <option value="all">All Time</option>
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                            <option value="year">This Year</option>
                            <option value="custom">Custom Range</option>
                        </select>
                    </div>

                    {/* Category */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Category</label>
                        <select
                            value={filters.category}
                            onChange={(e) => handleChange('category', e.target.value)}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50"
                        >
                            <option value="all">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Risk Level */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Risk Level</label>
                        <select
                            value={filters.riskLevel}
                            onChange={(e) => handleChange('riskLevel', e.target.value)}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50"
                        >
                            <option value="all">All Levels</option>
                            {riskLevels.map(level => (
                                <option key={level} value={level}>{level}</option>
                            ))}
                        </select>
                    </div>

                    {/* Status */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Status</label>
                        <select
                            value={filters.status}
                            onChange={(e) => handleChange('status', e.target.value)}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50"
                        >
                            <option value="all">All Status</option>
                            {statuses.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>

                    {/* Amount Range */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Amount Range</label>
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="number"
                                placeholder="Min"
                                value={filters.minAmount}
                                onChange={(e) => handleChange('minAmount', e.target.value)}
                                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
                            />
                            <input
                                type="number"
                                placeholder="Max"
                                value={filters.maxAmount}
                                onChange={(e) => handleChange('maxAmount', e.target.value)}
                                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
                            />
                        </div>
                    </div>

                    {/* Active Filters Summary */}
                    <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                        <p className="text-xs text-gray-400 mb-2">Active Filters</p>
                        <div className="flex flex-wrap gap-2">
                            {Object.entries(filters).filter(([key, value]) =>
                                value && value !== 'all' && value !== ''
                            ).map(([key, value]) => (
                                <span
                                    key={key}
                                    className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full"
                                >
                                    {key}: {value}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3 pt-4 border-t border-white/10">
                        <button
                            onClick={handleApply}
                            className="w-full btn-primary"
                        >
                            Apply Filters
                        </button>
                        <button
                            onClick={handleReset}
                            className="w-full btn-secondary"
                        >
                            Reset All
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
