import React, { useState } from 'react';
import { FileCheck, AlertTriangle, CheckCircle, Clock, TrendingUp, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function InvoiceMatchingDashboard({ onNewMatch }) {
    const [timeFilter, setTimeFilter] = useState('month');

    // Mock data - would come from API
    const stats = {
        total: 156,
        matched: 98,
        partiallyMatched: 32,
        mismatched: 18,
        pending: 8
    };

    const matchRate = ((stats.matched / stats.total) * 100).toFixed(1);

    const pieData = [
        { name: 'Matched', value: stats.matched, color: '#10b981' },
        { name: 'Partially Matched', value: stats.partiallyMatched, color: '#f59e0b' },
        { name: 'Mismatched', value: stats.mismatched, color: '#ef4444' },
        { name: 'Pending', value: stats.pending, color: '#6b7280' }
    ];

    const trendData = [
        { month: 'Jul', matched: 85, mismatched: 15 },
        { month: 'Aug', matched: 88, mismatched: 12 },
        { month: 'Sep', matched: 91, mismatched: 9 },
        { month: 'Oct', matched: 94, mismatched: 6 },
        { month: 'Nov', matched: 92, mismatched: 8 },
        { month: 'Dec', matched: 98, mismatched: 2 }
    ];

    const recentActivity = [
        { id: 'INV-2024-1891', vendor: 'Acme Corp', status: 'matched', amount: 12450, time: '10 mins ago' },
        { id: 'INV-2024-1890', vendor: 'TechSupply Inc', status: 'partially_matched', amount: 8920, time: '1 hour ago' },
        { id: 'INV-2024-1889', vendor: 'GlobalParts Ltd', status: 'mismatched', amount: 15600, time: '2 hours ago' },
        { id: 'INV-2024-1888', vendor: 'QuickShip Co', status: 'matched', amount: 5200, time: '3 hours ago' }
    ];

    const getStatusBadge = (status) => {
        const configs = {
            matched: { bg: 'bg-green-500/20', text: 'text-green-300', label: 'Matched' },
            partially_matched: { bg: 'bg-yellow-500/20', text: 'text-yellow-300', label: 'Partial' },
            mismatched: { bg: 'bg-red-500/20', text: 'text-red-300', label: 'Mismatch' },
            pending: { bg: 'bg-gray-500/20', text: 'text-gray-300', label: 'Pending' }
        };
        const config = configs[status] || configs.pending;
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
                {config.label}
            </span>
        );
    };

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-5 gap-4">
                <div className="glass-card p-6 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <FileCheck className="text-white/60" size={24} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{stats.total}</div>
                    <div className="text-sm text-gray-400">Total Invoices</div>
                </div>

                <div className="glass-card p-6 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <CheckCircle className="text-green-400" size={24} />
                        <TrendingUp className="text-green-400" size={16} />
                    </div>
                    <div className="text-3xl font-bold text-green-400 mb-1">{stats.matched}</div>
                    <div className="text-sm text-gray-400">Matched</div>
                </div>

                <div className="glass-card p-6 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <AlertTriangle className="text-yellow-400" size={24} />
                    </div>
                    <div className="text-3xl font-bold text-yellow-400 mb-1">{stats.partiallyMatched}</div>
                    <div className="text-sm text-gray-400">Partially Matched</div>
                </div>

                <div className="glass-card p-6 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <AlertTriangle className="text-red-400" size={24} />
                    </div>
                    <div className="text-3xl font-bold text-red-400 mb-1">{stats.mismatched}</div>
                    <div className="text-sm text-gray-400">Mismatched</div>
                </div>

                <div className="glass-card p-6 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <Clock className="text-gray-400" size={24} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{stats.pending}</div>
                    <div className="text-sm text-gray-400">Pending Review</div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-2 gap-6">
                {/* Match Distribution Pie Chart */}
                <div className="glass-card p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <PieChartIcon size={18} />
                        Match Distribution
                    </h3>
                    <div className="h-64 flex items-center">
                        <ResponsiveContainer width="50%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex-1 space-y-3">
                            {pieData.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                        <span className="text-gray-300">{item.name}</span>
                                    </div>
                                    <span className="text-white font-medium">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="mt-4 p-4 bg-white/5 rounded-xl">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-white">{matchRate}%</div>
                            <div className="text-sm text-gray-400">Match Rate</div>
                        </div>
                    </div>
                </div>

                {/* Trend Chart */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-white font-semibold">Match Trend (6 Months)</h3>
                        <select
                            value={timeFilter}
                            onChange={(e) => setTimeFilter(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg text-xs text-gray-300 px-3 py-1 outline-none"
                        >
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                            <option value="year">This Year</option>
                        </select>
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={trendData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" style={{ fontSize: '12px' }} />
                            <YAxis stroke="rgba(255,255,255,0.5)" style={{ fontSize: '12px' }} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(0,0,0,0.9)',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    borderRadius: '8px'
                                }}
                            />
                            <Bar dataKey="matched" fill="#10b981" radius={[8, 8, 0, 0]} />
                            <Bar dataKey="mismatched" fill="#ef4444" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold">Recent Matching Activity</h3>
                    <button
                        onClick={onNewMatch}
                        className="btn-primary text-sm"
                    >
                        + New Match
                    </button>
                </div>
                <div className="space-y-3">
                    {recentActivity.map((item, idx) => (
                        <div
                            key={idx}
                            className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 transition-colors cursor-pointer"
                        >
                            <div className="flex items-center gap-4">
                                <div className="text-white font-mono font-medium">{item.id}</div>
                                <div className="text-sm text-gray-400">{item.vendor}</div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-white font-medium">${item.amount.toLocaleString()}</div>
                                {getStatusBadge(item.status)}
                                <div className="text-xs text-gray-500">{item.time}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
