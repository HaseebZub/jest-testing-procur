import React from 'react';
import { Star, TrendingUp, Award } from 'lucide-react';

export default function OptimalVendorsWidget() {
    // Mock data - would come from API based on AI recommendations
    const optimalVendors = [
        {
            id: 'V001',
            name: 'TechSupply Inc',
            score: 95,
            savings: 8500,
            category: 'IT Services',
            reason: 'Best combination of price, quality, and delivery time'
        },
        {
            id: 'V002',
            name: 'QuickShip Logistics',
            score: 92,
            savings: 6200,
            category: 'Logistics',
            reason: '98% on-time delivery with competitive rates'
        },
        {
            id: 'V003',
            name: 'GlobalParts Ltd',
            score: 90,
            savings: 4800,
            category: 'Hardware',
            reason: 'Excellent quality ratings and volume discounts'
        }
    ];

    const totalSavings = optimalVendors.reduce((sum, v) => sum + v.savings, 0);

    return (
        <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-500/20 rounded-lg">
                        <Award size={24} className="text-yellow-400" />
                    </div>
                    <div>
                        <h3 className="text-white font-semibold">Optimal Vendors</h3>
                        <p className="text-xs text-gray-400">AI-recommended best performers</p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-sm text-gray-400">Potential Savings</div>
                    <div className="text-xl font-bold text-green-400">${totalSavings.toLocaleString()}</div>
                </div>
            </div>

            <div className="space-y-3">
                {optimalVendors.map((vendor, index) => (
                    <div
                        key={vendor.id}
                        className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 transition-all cursor-pointer group"
                    >
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${index === 0 ? 'bg-yellow-500/20 text-yellow-300' :
                                        index === 1 ? 'bg-gray-400/20 text-gray-300' :
                                            'bg-orange-500/20 text-orange-300'
                                    }`}>
                                    {index + 1}
                                </div>
                                <div>
                                    <div className="text-white font-medium group-hover:text-blue-400 transition-colors">
                                        {vendor.name}
                                    </div>
                                    <div className="text-xs text-gray-400">{vendor.category}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Star size={16} className="text-yellow-400 fill-yellow-400" />
                                <span className="text-white font-medium">{vendor.score}</span>
                            </div>
                        </div>
                        <p className="text-sm text-gray-400 mb-2">{vendor.reason}</p>
                        <div className="flex items-center gap-2 text-xs">
                            <TrendingUp size={14} className="text-green-400" />
                            <span className="text-green-400 font-medium">
                                ${vendor.savings.toLocaleString()} savings potential
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            <button className="w-full mt-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm font-medium transition-all">
                View All Recommendations
            </button>
        </div>
    );
}
