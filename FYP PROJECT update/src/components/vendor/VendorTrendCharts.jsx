import React, { useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Package, Star, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function VendorTrendCharts({ vendorId, vendorName }) {
    const [timeRange, setTimeRange] = useState('6months');

    // Mock data - would come from API
    const performanceData = [
        { month: 'Jul', score: 85, delivery: 88, quality: 82 },
        { month: 'Aug', score: 87, delivery: 90, quality: 84 },
        { month: 'Sep', score: 89, delivery: 92, quality: 86 },
        { month: 'Oct', score: 91, delivery: 91, quality: 90 },
        { month: 'Nov', score: 88, delivery: 87, quality: 89 },
        { month: 'Dec', score: 92, delivery: 94, quality: 91 }
    ];

    const costData = [
        { month: 'Jul', cost: 12500, orders: 15 },
        { month: 'Aug', cost: 14200, orders: 18 },
        { month: 'Sep', cost: 11800, orders: 14 },
        { month: 'Oct', cost: 15600, orders: 20 },
        { month: 'Nov', cost: 13900, orders: 17 },
        { month: 'Dec', cost: 16200, orders: 21 }
    ];

    const riskData = [
        { month: 'Jul', risk: 25 },
        { month: 'Aug', risk: 22 },
        { month: 'Sep', risk: 20 },
        { month: 'Oct', risk: 18 },
        { month: 'Nov', risk: 15 },
        { month: 'Dec', risk: 12 }
    ];

    // Calculate trends
    const currentScore = performanceData[performanceData.length - 1].score;
    const previousScore = performanceData[performanceData.length - 2].score;
    const scoreTrend = currentScore - previousScore;

    const currentRisk = riskData[riskData.length - 1].risk;
    const previousRisk = riskData[riskData.length - 2].risk;
    const riskTrend = currentRisk - previousRisk;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Performance Trends - {vendorName}</h2>
                <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm outline-none"
                >
                    <option value="3months">Last 3 Months</option>
                    <option value="6months">Last 6 Months</option>
                    <option value="12months">Last 12 Months</option>
                    <option value="all">All Time</option>
                </select>
            </div>

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between mb-2">
                        <Star className="text-yellow-400" size={20} />
                        <div className={`flex items-center gap-1 text-xs ${scoreTrend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {scoreTrend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                            {Math.abs(scoreTrend)}
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-white">{currentScore}</div>
                    <div className="text-xs text-gray-400">Performance Score</div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center justify-between mb-2">
                        <Package className="text-blue-400" size={20} />
                        <div className="text-xs text-gray-400">This Month</div>
                    </div>
                    <div className="text-2xl font-bold text-white">{costData[costData.length - 1].orders}</div>
                    <div className="text-xs text-gray-400">Orders Placed</div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center justify-between mb-2">
                        <DollarSign className="text-green-400" size={20} />
                        <div className="text-xs text-gray-400">Avg</div>
                    </div>
                    <div className="text-2xl font-bold text-white">
                        ${Math.round(costData.reduce((sum, d) => sum + d.cost, 0) / costData.length).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-400">Monthly Spend</div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center justify-between mb-2">
                        <AlertTriangle className="text-orange-400" size={20} />
                        <div className={`flex items-center gap-1 text-xs ${riskTrend <= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {riskTrend <= 0 ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
                            {Math.abs(riskTrend)}%
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-white">{currentRisk}%</div>
                    <div className="text-xs text-gray-400">Risk Level</div>
                </div>
            </div>

            {/* Performance Trend Chart */}
            <div className="glass-card p-6">
                <h3 className="text-white font-semibold mb-4">Performance Metrics Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={performanceData}>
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
                        <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} name="Overall Score" />
                        <Line type="monotone" dataKey="delivery" stroke="#10b981" strokeWidth={2} name="Delivery" />
                        <Line type="monotone" dataKey="quality" stroke="#f59e0b" strokeWidth={2} name="Quality" />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Cost Analysis Chart */}
            <div className="grid grid-cols-2 gap-6">
                <div className="glass-card p-6">
                    <h3 className="text-white font-semibold mb-4">Spending Trend</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={costData}>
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
                            <Area
                                type="monotone"
                                dataKey="cost"
                                stroke="#10b981"
                                fill="url(#colorCost)"
                                strokeWidth={2}
                            />
                            <defs>
                                <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="glass-card p-6">
                    <h3 className="text-white font-semibold mb-4">Risk Trend</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={riskData}>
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
                            <Area
                                type="monotone"
                                dataKey="risk"
                                stroke="#ef4444"
                                fill="url(#colorRisk)"
                                strokeWidth={2}
                            />
                            <defs>
                                <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
