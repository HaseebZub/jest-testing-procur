import React, { useState } from 'react';
import {
    DollarSign, TrendingUp, AlertTriangle, Building2,
    ArrowUpRight, ArrowDownRight, BarChart3, CheckCircle
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Cell
} from 'recharts';
import { useCurrency } from '../../../src/context/CurrencyContext';

const deptBudgets = [
    { dept: 'Information Technology', allocated: 500000, used: 420000, status: 'Warning' },
    { dept: 'Operations', allocated: 350000, used: 280000, status: 'OK' },
    { dept: 'Procurement', allocated: 200000, used: 185000, status: 'Warning' },
    { dept: 'Human Resources', allocated: 120000, used: 95000, status: 'OK' },
    { dept: 'Marketing', allocated: 180000, used: 195000, status: 'Exceeded' },
    { dept: 'Finance', allocated: 90000, used: 62000, status: 'OK' },
    { dept: 'Facilities', allocated: 150000, used: 148000, status: 'Warning' },
    { dept: 'Legal', allocated: 80000, used: 55000, status: 'OK' },
];

const statusColors = { OK: '#22c55e', Warning: '#f59e0b', Exceeded: '#ef4444' };

export default function BudgetDashboard() {
    const { formatAmount, axisFormatter } = useCurrency();
    const [selectedDept, setSelectedDept] = useState(null);

    const totalAllocated = deptBudgets.reduce((s, d) => s + d.allocated, 0);
    const totalUsed = deptBudgets.reduce((s, d) => s + d.used, 0);
    const totalRemaining = totalAllocated - totalUsed;
    const overrunCount = deptBudgets.filter(d => d.status === 'Exceeded').length;
    const usedPct = ((totalUsed / totalAllocated) * 100).toFixed(1);

    const fmt = v => formatAmount(v, { compact: true });

    const chartData = deptBudgets.map(d => ({
        name: d.dept.split(' ')[0],
        allocated: d.allocated,
        used: d.used,
        fill: statusColors[d.status],
    }));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-1">💰 Budget Control Engine</h1>
                <p className="text-gray-400 text-sm">Monitor departmental budget allocation, utilization, and overruns in real-time</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-4 gap-4">
                {[
                    { icon: DollarSign, label: 'Total Allocated', value: fmt(totalAllocated), color: '#60a5fa', change: '+12%', up: true },
                    { icon: TrendingUp, label: 'Used Budget', value: fmt(totalUsed), color: '#f59e0b', change: `${usedPct}% utilized`, up: false },
                    { icon: CheckCircle, label: 'Remaining Budget', value: fmt(totalRemaining), color: '#22c55e', change: `${(100 - parseFloat(usedPct)).toFixed(1)}% available`, up: true },
                    { icon: AlertTriangle, label: 'Overrun Depts', value: overrunCount, color: '#ef4444', change: 'Requires action', up: false },
                ].map((kpi, i) => (
                    <div key={i} className="glass-card p-5" style={{ borderLeft: `3px solid ${kpi.color}` }}>
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-2 rounded-lg" style={{ background: `${kpi.color}20` }}>
                                <kpi.icon size={18} style={{ color: kpi.color }} />
                            </div>
                            <div className={`flex items-center gap-1 text-xs font-medium ${kpi.up ? 'text-green-400' : 'text-red-400'}`}>
                                {kpi.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                {kpi.change}
                            </div>
                        </div>
                        <div className="text-2xl font-bold text-white mb-1">{kpi.value}</div>
                        <div className="text-xs text-gray-400">{kpi.label}</div>
                    </div>
                ))}
            </div>

            {/* Overall progress bar */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-semibold">Overall Budget Utilization</h3>
                    <span className="text-2xl font-bold" style={{ color: parseFloat(usedPct) > 90 ? '#ef4444' : parseFloat(usedPct) > 75 ? '#f59e0b' : '#22c55e' }}>
                        {usedPct}%
                    </span>
                </div>
                <div className="h-4 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                            width: `${usedPct}%`,
                            background: parseFloat(usedPct) > 90 ? 'linear-gradient(90deg,#ef4444,#dc2626)' :
                                parseFloat(usedPct) > 75 ? 'linear-gradient(90deg,#f59e0b,#d97706)' :
                                    'linear-gradient(90deg,#22c55e,#16a34a)'
                        }}
                    />
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-400">
                    <span>{formatAmount(0)}</span>
                    <span>{fmt(totalUsed)} used</span>
                    <span>{fmt(totalAllocated)}</span>
                </div>
            </div>

            {/* Charts + Table */}
            <div className="grid grid-cols-12 gap-6">
                {/* Bar Chart */}
                <div className="col-span-7 glass-card p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <BarChart3 size={16} className="text-blue-400" /> Department Budget vs Usage
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} barSize={20}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                                <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" style={{ fontSize: 11 }} />
                                <YAxis stroke="rgba(255,255,255,0.4)" style={{ fontSize: 11 }} tickFormatter={v => axisFormatter(v)} />
                                <Tooltip
                                    contentStyle={{ background: 'rgba(13,17,23,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }}
                                    formatter={(v) => [formatAmount(v), '']}
                                />
                                <Bar dataKey="allocated" fill="rgba(255,255,255,0.15)" radius={[4, 4, 0, 0]} name="Allocated" />
                                <Bar dataKey="used" radius={[4, 4, 0, 0]} name="Used">
                                    {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Dept Breakdown */}
                <div className="col-span-5 glass-card p-6">
                    <h3 className="text-white font-semibold mb-4">Risk Overview</h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Departments OK', value: deptBudgets.filter(d => d.status === 'OK').length, color: '#22c55e' },
                            { label: 'Warning (>80%)', value: deptBudgets.filter(d => d.status === 'Warning').length, color: '#f59e0b' },
                            { label: 'Exceeded', value: deptBudgets.filter(d => d.status === 'Exceeded').length, color: '#ef4444' },
                        ].map(item => (
                            <div key={item.label} className="flex items-center justify-between p-3 rounded-lg" style={{ background: `${item.color}10`, border: `1px solid ${item.color}30` }}>
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                                    <span className="text-sm text-gray-300">{item.label}</span>
                                </div>
                                <span className="text-xl font-bold" style={{ color: item.color }}>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Department Budget Table */}
            <div className="glass-card overflow-hidden">
                <div className="p-4 border-b border-white/10">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                        <Building2 size={16} className="text-blue-400" /> Department Budget Breakdown
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs text-gray-400 border-b border-white/10">
                                {['Department', 'Allocated', 'Used', 'Remaining', '% Utilized', 'Status'].map(h => (
                                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {deptBudgets.map((d, i) => {
                                const pct = ((d.used / d.allocated) * 100).toFixed(1);
                                const remaining = d.allocated - d.used;
                                const sc = statusColors[d.status];
                                return (
                                    <tr key={i} className="hover:bg-white/5 transition-colors" onClick={() => setSelectedDept(d)} style={{ cursor: 'pointer' }}>
                                        <td className="px-4 py-3 text-white font-medium">{d.dept}</td>
                                        <td className="px-4 py-3 text-gray-300">{formatAmount(d.allocated)}</td>
                                        <td className="px-4 py-3 text-white font-semibold">{formatAmount(d.used)}</td>
                                        <td className="px-4 py-3" style={{ color: remaining < 0 ? '#ef4444' : '#22c55e' }}>
                                            {remaining < 0 ? '-' : ''}{formatAmount(Math.abs(remaining))}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, parseFloat(pct))}%`, background: sc }} />
                                                </div>
                                                <span className="text-xs font-semibold" style={{ color: sc }}>{pct}%</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ color: sc, background: `${sc}20`, border: `1px solid ${sc}40` }}>
                                                {d.status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
