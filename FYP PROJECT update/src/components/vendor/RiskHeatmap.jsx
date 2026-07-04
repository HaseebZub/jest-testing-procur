import React from 'react';
import { AlertTriangle } from 'lucide-react';

const RiskHeatmap = ({ vendors }) => {
    const riskDimensions = ['Delivery', 'Pricing', 'Compliance', 'Financial'];

    // Calculate risk scores for each dimension (mock calculation based on vendor data)
    const calculateDimensionRisk = (vendor, dimension) => {
        switch (dimension) {
            case 'Delivery':
                return 100 - (vendor.delivery || 0);
            case 'Pricing':
                return Math.abs(vendor.costVar || 0) * 100;
            case 'Compliance':
                return 100 - (vendor.quality || 0);
            case 'Financial':
                return vendor.risk === 'high' ? 80 : vendor.risk === 'medium' ? 50 : 20;
            default:
                return 0;
        }
    };

    const getRiskColor = (score) => {
        if (score >= 70) return 'bg-red-500';
        if (score >= 40) return 'bg-yellow-500';
        return 'bg-emerald-500';
    };

    const getRiskOpacity = (score) => {
        if (score >= 70) return 'opacity-100';
        if (score >= 40) return 'opacity-70';
        return 'opacity-50';
    };

    // Take top 8 vendors for heatmap
    const topVendors = vendors.slice(0, 8);

    return (
        <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Vendor Risk Heatmap</h3>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-emerald-500 opacity-50" />
                        <span>Low</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-yellow-500 opacity-70" />
                        <span>Medium</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-red-500 opacity-100" />
                        <span>High</span>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/10">
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                                Vendor
                            </th>
                            {riskDimensions.map((dim) => (
                                <th key={dim} className="text-center py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                                    {dim}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {topVendors.map((vendor, vIndex) => (
                            <tr key={vendor.id} className="hover:bg-white/5 transition-colors">
                                <td className="py-3 px-4">
                                    <div className="font-medium text-white text-sm truncate max-w-[150px]">
                                        {vendor.name}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        ID: #{vendor.id.toString().padStart(4, '0')}
                                    </div>
                                </td>
                                {riskDimensions.map((dim, dIndex) => {
                                    const riskScore = calculateDimensionRisk(vendor, dim);
                                    return (
                                        <td key={dim} className="py-3 px-4">
                                            <div className="flex items-center justify-center">
                                                <div
                                                    className={`w-12 h-12 rounded-lg ${getRiskColor(riskScore)} ${getRiskOpacity(riskScore)} flex items-center justify-center cursor-pointer hover:scale-110 transition-transform`}
                                                    title={`${dim} Risk: ${riskScore.toFixed(0)}%`}
                                                >
                                                    {riskScore >= 70 && (
                                                        <AlertTriangle size={16} className="text-white" />
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {vendors.length > 8 && (
                <div className="mt-4 text-center text-xs text-gray-500">
                    Showing top 8 vendors. <button className="text-blue-400 hover:underline">View all</button>
                </div>
            )}
        </div>
    );
};

export default RiskHeatmap;
