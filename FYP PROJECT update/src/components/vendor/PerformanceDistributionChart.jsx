import React from 'react';
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Legend } from 'recharts';

const PerformanceDistributionChart = ({ vendors, chartType = 'bar' }) => {
    // Categorize vendors based on performance
    const categorizeVendor = (vendor) => {
        const avgScore = (vendor.score + vendor.delivery + vendor.quality) / 3;
        if (avgScore >= 90) return 'Excellent';
        if (avgScore >= 75) return 'Good';
        if (avgScore >= 60) return 'Average';
        return 'Poor';
    };

    // Count vendors in each category
    const distribution = vendors.reduce((acc, vendor) => {
        const category = categorizeVendor(vendor);
        acc[category] = (acc[category] || 0) + 1;
        return acc;
    }, {});

    const data = [
        { name: 'Excellent', value: distribution['Excellent'] || 0, color: '#10b981' },
        { name: 'Good', value: distribution['Good'] || 0, color: '#3b82f6' },
        { name: 'Average', value: distribution['Average'] || 0, color: '#f59e0b' },
        { name: 'Poor', value: distribution['Poor'] || 0, color: '#ef4444' }
    ];

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="glass-card p-3 border border-white/20">
                    <p className="text-white font-bold">{payload[0].name}</p>
                    <p className="text-gray-300 text-sm">{payload[0].value} vendors</p>
                    <p className="text-gray-400 text-xs">
                        {((payload[0].value / vendors.length) * 100).toFixed(1)}%
                    </p>
                </div>
            );
        }
        return null;
    };

    if (chartType === 'donut') {
        return (
            <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4">Vendor Performance Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            formatter={(value, entry) => (
                                <span className="text-gray-300 text-sm">{value} ({entry.payload.value})</span>
                            )}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        );
    }

    return (
        <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Vendor Performance Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
                    <XAxis
                        dataKey="name"
                        stroke="#9ca3af"
                        tick={{ fill: '#9ca3af' }}
                    />
                    <YAxis
                        stroke="#9ca3af"
                        tick={{ fill: '#9ca3af' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-4 gap-4 mt-4">
                {data.map((item) => (
                    <div key={item.name} className="text-center">
                        <div className="text-2xl font-bold text-white">{item.value}</div>
                        <div className="text-xs text-gray-400 uppercase tracking-wider">{item.name}</div>
                        <div
                            className="h-1 rounded-full mt-2"
                            style={{ backgroundColor: item.color }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PerformanceDistributionChart;
