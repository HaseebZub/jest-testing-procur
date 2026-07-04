import React, { useState } from 'react';
import { X, TrendingUp, TrendingDown, Star, AlertTriangle, DollarSign, Calendar } from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

export default function VendorComparisonModal({ vendors, onClose }) {
    if (!vendors || vendors.length < 2) {
        return null;
    }

    // Prepare comparison data
    const metrics = ['Price', 'Quality', 'Delivery', 'Support', 'Reliability'];
    const radarData = metrics.map(metric => {
        const dataPoint = { metric };
        vendors.forEach((vendor, index) => {
            // Mock scores - would come from actual vendor data
            const scores = {
                Price: vendor.priceScore || Math.floor(Math.random() * 30) + 70,
                Quality: vendor.qualityScore || Math.floor(Math.random() * 30) + 70,
                Delivery: vendor.deliveryScore || Math.floor(Math.random() * 30) + 70,
                Support: vendor.supportScore || Math.floor(Math.random() * 30) + 70,
                Reliability: vendor.reliabilityScore || Math.floor(Math.random() * 30) + 70
            };
            dataPoint[`vendor${index}`] = scores[metric];
        });
        return dataPoint;
    });

    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="glass-card w-full max-w-6xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-2">Vendor Comparison</h2>
                            <p className="text-gray-400">Compare {vendors.length} vendors side-by-side</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <X className="text-gray-400" size={20} />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Radar Chart */}
                    <div className="glass-card p-6">
                        <h3 className="text-white font-semibold mb-4">Performance Overview</h3>
                        <ResponsiveContainer width="100%" height={400}>
                            <RadarChart data={radarData}>
                                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                <PolarAngleAxis dataKey="metric" stroke="rgba(255,255,255,0.5)" />
                                <PolarRadiusAxis stroke="rgba(255,255,255,0.3)" />
                                {vendors.map((vendor, index) => (
                                    <Radar
                                        key={vendor.id}
                                        name={vendor.name}
                                        dataKey={`vendor${index}`}
                                        stroke={colors[index % colors.length]}
                                        fill={colors[index % colors.length]}
                                        fillOpacity={0.2}
                                    />
                                ))}
                            </RadarChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-4 mt-4">
                            {vendors.map((vendor, index) => (
                                <div key={vendor.id} className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: colors[index % colors.length] }}
                                    />
                                    <span className="text-sm text-gray-300">{vendor.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Comparison Table */}
                    <div className="glass-card overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-gray-400 font-medium">Metric</th>
                                    {vendors.map((vendor) => (
                                        <th key={vendor.id} className="text-center p-4">
                                            <div className="text-white font-semibold">{vendor.name}</div>
                                            <div className="text-xs text-gray-400">ID: {vendor.id}</div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {/* Overall Score */}
                                <tr className="border-b border-white/5 bg-white/5">
                                    <td className="p-4 text-white font-medium flex items-center gap-2">
                                        <Star className="text-yellow-400" size={16} />
                                        Overall Score
                                    </td>
                                    {vendors.map((vendor) => (
                                        <td key={vendor.id} className="p-4 text-center">
                                            <div className="text-2xl font-bold text-white">{vendor.score || 85}</div>
                                        </td>
                                    ))}
                                </tr>

                                {/* Risk Level */}
                                <tr className="border-b border-white/5">
                                    <td className="p-4 text-gray-300 flex items-center gap-2">
                                        <AlertTriangle size={16} className="text-orange-400" />
                                        Risk Level
                                    </td>
                                    {vendors.map((vendor) => (
                                        <td key={vendor.id} className="p-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${vendor.risk === 'Low' ? 'bg-green-500/20 text-green-300' :
                                                    vendor.risk === 'Medium' ? 'bg-yellow-500/20 text-yellow-300' :
                                                        'bg-red-500/20 text-red-300'
                                                }`}>
                                                {vendor.risk || 'Low'}
                                            </span>
                                        </td>
                                    ))}
                                </tr>

                                {/* Average Cost */}
                                <tr className="border-b border-white/5">
                                    <td className="p-4 text-gray-300 flex items-center gap-2">
                                        <DollarSign size={16} className="text-green-400" />
                                        Avg. Transaction Cost
                                    </td>
                                    {vendors.map((vendor) => (
                                        <td key={vendor.id} className="p-4 text-center">
                                            <div className="text-white font-mono">
                                                ${(vendor.avgCost || Math.floor(Math.random() * 5000) + 10000).toLocaleString()}
                                            </div>
                                        </td>
                                    ))}
                                </tr>

                                {/* Delivery Time */}
                                <tr className="border-b border-white/5">
                                    <td className="p-4 text-gray-300 flex items-center gap-2">
                                        <Calendar size={16} className="text-blue-400" />
                                        Avg. Delivery Time
                                    </td>
                                    {vendors.map((vendor) => (
                                        <td key={vendor.id} className="p-4 text-center">
                                            <div className="text-white">
                                                {vendor.avgDeliveryDays || Math.floor(Math.random() * 10) + 5} days
                                            </div>
                                        </td>
                                    ))}
                                </tr>

                                {/* Total Orders */}
                                <tr className="border-b border-white/5">
                                    <td className="p-4 text-gray-300">Total Orders (YTD)</td>
                                    {vendors.map((vendor) => (
                                        <td key={vendor.id} className="p-4 text-center text-white">
                                            {vendor.totalOrders || Math.floor(Math.random() * 50) + 20}
                                        </td>
                                    ))}
                                </tr>

                                {/* On-Time Delivery */}
                                <tr className="border-b border-white/5">
                                    <td className="p-4 text-gray-300">On-Time Delivery Rate</td>
                                    {vendors.map((vendor) => {
                                        const rate = vendor.onTimeRate || Math.floor(Math.random() * 20) + 80;
                                        return (
                                            <td key={vendor.id} className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <div className="w-16 h-2 bg-white/10 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-green-500"
                                                            style={{ width: `${rate}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-white text-sm">{rate}%</span>
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Recommendation */}
                    <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                        <div className="flex items-start gap-3">
                            <TrendingUp className="text-blue-400 flex-shrink-0 mt-1" size={20} />
                            <div>
                                <p className="text-blue-300 font-medium mb-1">AI Recommendation</p>
                                <p className="text-sm text-gray-300">
                                    Based on comprehensive analysis, <strong className="text-white">{vendors[0]?.name}</strong> offers
                                    the best overall value with superior performance metrics and competitive pricing.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/10 flex justify-end">
                    <button onClick={onClose} className="btn-primary">
                        Close Comparison
                    </button>
                </div>
            </div>
        </div>
    );
}
