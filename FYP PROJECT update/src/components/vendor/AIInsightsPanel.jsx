import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, TrendingDown, AlertTriangle, DollarSign, Clock } from 'lucide-react';

const AIInsightsPanel = ({ vendors }) => {
    const [insights, setInsights] = useState([]);

    useEffect(() => {
        generateInsights();
    }, [vendors]);

    const generateInsights = () => {
        const generatedInsights = [];

        // Price inconsistency detection
        vendors.forEach(vendor => {
            if (Math.abs(vendor.costVar || 0) > 0.15) {
                generatedInsights.push({
                    id: `price-${vendor.id}`,
                    type: 'warning',
                    icon: DollarSign,
                    title: 'Price Inconsistency Detected',
                    message: `${vendor.name} shows ${Math.abs(vendor.costVar * 100).toFixed(0)}% price variance`,
                    action: 'Review Pricing',
                    color: 'yellow'
                });
            }
        });

        // Cost savings opportunity
        const highCostVendors = vendors.filter(v => (v.costVar || 0) > 0.1);
        if (highCostVendors.length > 0) {
            const topExpensive = highCostVendors[0];
            generatedInsights.push({
                id: 'savings-1',
                type: 'opportunity',
                icon: TrendingDown,
                title: 'Cost Savings Opportunity',
                message: `Switch from ${topExpensive.name} to save approximately 12%`,
                action: 'View Alternatives',
                color: 'emerald'
            });
        }

        // Delivery risk prediction
        const lowDeliveryVendors = vendors.filter(v => (v.delivery || 0) < 70);
        if (lowDeliveryVendors.length > 0) {
            const risky = lowDeliveryVendors[0];
            generatedInsights.push({
                id: `delivery-${risky.id}`,
                type: 'alert',
                icon: Clock,
                title: 'Delivery Risk Alert',
                message: `${risky.name} likely to miss next delivery (${risky.delivery}% on-time rate)`,
                action: 'Monitor Closely',
                color: 'red'
            });
        }

        // High performer recognition
        const topPerformers = vendors.filter(v => v.score >= 90 && v.delivery >= 90);
        if (topPerformers.length > 0) {
            generatedInsights.push({
                id: 'performer-1',
                type: 'success',
                icon: TrendingUp,
                title: 'Top Performer Identified',
                message: `${topPerformers[0].name} maintains excellent performance (${topPerformers[0].score}% score)`,
                action: 'Increase Orders',
                color: 'blue'
            });
        }

        // Risk escalation
        const highRiskVendors = vendors.filter(v => v.risk === 'high');
        if (highRiskVendors.length > 0) {
            generatedInsights.push({
                id: 'risk-1',
                type: 'critical',
                icon: AlertTriangle,
                title: 'High Risk Vendors',
                message: `${highRiskVendors.length} vendor(s) flagged as high risk - immediate review recommended`,
                action: 'Review Now',
                color: 'red'
            });
        }

        setInsights(generatedInsights.slice(0, 5)); // Show top 5 insights
    };

    const getColorClasses = (color) => {
        const colors = {
            yellow: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
            emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
            red: 'bg-red-500/10 border-red-500/30 text-red-400',
            blue: 'bg-blue-500/10 border-blue-500/30 text-blue-400'
        };
        return colors[color] || colors.blue;
    };

    return (
        <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-xl">
                    <Sparkles size={24} className="text-blue-400" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">AI Insights</h3>
                    <p className="text-xs text-gray-400">Real-time vendor intelligence</p>
                </div>
            </div>

            <div className="space-y-3">
                {insights.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <Sparkles size={48} className="mx-auto mb-3 opacity-30" />
                        <p className="text-sm">Analyzing vendor data...</p>
                        <p className="text-xs mt-1">AI insights will appear here</p>
                    </div>
                ) : (
                    insights.map((insight, index) => {
                        const Icon = insight.icon;
                        return (
                            <div
                                key={insight.id}
                                className={`p-4 rounded-xl border ${getColorClasses(insight.color)} animate-in fade-in slide-in-from-bottom-2`}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="mt-0.5">
                                        <Icon size={18} />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-sm text-white mb-1">
                                            {insight.title}
                                        </h4>
                                        <p className="text-xs text-gray-300 mb-3">
                                            {insight.message}
                                        </p>
                                        <button className="text-xs font-semibold hover:underline">
                                            {insight.action} →
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <div className="mt-4 pt-4 border-t border-white/10">
                <button className="w-full py-2 text-sm text-gray-400 hover:text-white transition-colors flex items-center justify-center gap-2">
                    <Sparkles size={14} />
                    View All AI Recommendations
                </button>
            </div>
        </div>
    );
};

export default AIInsightsPanel;
