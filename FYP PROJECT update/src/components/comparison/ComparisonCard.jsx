import React from 'react';
import { X, Check, AlertTriangle, Trophy, ArrowRight } from 'lucide-react';

const ComparisonCard = ({ vendor, data, onRemove, isRecommended, onSelect, onViewProfile, category }) => {
    const metrics = [
        { label: 'Price', value: data.price, max: 150, inverse: true, format: (v) => `$${v}` },
        { label: 'Delivery Speed', value: data.delivery, max: 7, inverse: true, format: (v) => `${v} days` },
        { label: 'On-Time %', value: data.onTime, max: 100, inverse: false, format: (v) => `${v}%` },
        { label: 'Quality Score', value: data.quality, max: 100, inverse: false, format: (v) => `${v}/100` },
        { label: 'Risk Score', value: data.risk, max: 100, inverse: true, format: (v) => v }
    ];

    return (
        <div className={`glass-card relative flex flex-col h-full transition-all duration-500 ${isRecommended ? 'border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.3)] transform scale-105 z-10' : 'hover:bg-white/5'}`}>
            {isRecommended && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1 animate-bounce">
                    <Trophy size={12} /> AI RECOMMENDED
                </div>
            )}

            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-xl font-bold text-white">{vendor}</h3>
                    <span className="text-xs text-gray-400 uppercase tracking-wider">{category || 'General'}</span>
                </div>
                <button
                    onClick={() => onRemove(vendor)}
                    className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                >
                    <X size={16} />
                </button>
            </div>

            <div className="space-y-6 flex-1">
                {metrics.map((metric, index) => {
                    // Calculate percentage for bar width
                    let percentage = (metric.value / metric.max) * 100;
                    if (metric.inverse) percentage = 100 - percentage; // For inverse metrics like Price/Risk, lower is better (higher bar)

                    // Color logic
                    let colorClass = 'bg-blue-500';
                    if (metric.label.includes('Risk')) {
                        colorClass = metric.value > 50 ? 'bg-red-500' : metric.value > 20 ? 'bg-yellow-500' : 'bg-emerald-500';
                        percentage = 100 - (metric.value); // For risk, lower value = higher bar (better)
                    } else if (metric.label.includes('Price')) {
                        colorClass = 'bg-purple-500';
                        percentage = Math.min(100, Math.max(0, 100 - ((metric.value - 100) * 2))); // Mock normalization
                    } else {
                        colorClass = metric.value >= 90 ? 'bg-emerald-500' : metric.value >= 70 ? 'bg-blue-500' : 'bg-yellow-500';
                        percentage = metric.value;
                    }

                    return (
                        <div key={metric.label}>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-400">{metric.label}</span>
                                <span className="font-bold text-white">{metric.format(metric.value)}</span>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${colorClass} transition-all duration-1000 ease-out`}
                                    style={{ width: `${percentage}%`, transitionDelay: `${index * 100}ms` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
                <button
                    onClick={() => onSelect && onSelect(vendor)}
                    className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors text-sm flex items-center justify-center gap-2"
                >
                    Select & Proceed <ArrowRight size={16} />
                </button>
                <button
                    onClick={() => onViewProfile && onViewProfile(vendor)}
                    className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white font-medium transition-colors text-sm"
                >
                    View Full Profile
                </button>
            </div>
        </div>
    );
};

export default ComparisonCard;
