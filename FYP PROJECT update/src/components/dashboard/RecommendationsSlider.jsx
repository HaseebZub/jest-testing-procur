import React from 'react';
import { Sparkles, ArrowRight, TrendingDown, ShieldCheck } from 'lucide-react';

const RecommendationsSlider = () => {
    const recommendations = [
        {
            id: 1,
            title: "Switch to TechGlobal",
            description: "Potential savings of $12k/year on IT peripherals based on current volume.",
            impact: "High Savings",
            icon: TrendingDown,
            color: "text-emerald-400"
        },
        {
            id: 2,
            title: "Risk Alert: Acme Corp",
            description: "Financial stability score dropped by 15%. Consider diversifying supply.",
            impact: "Risk Mitigation",
            icon: ShieldCheck,
            color: "text-amber-400"
        },
        {
            id: 3,
            title: "Bulk Order Opportunity",
            description: "Consolidate office supply orders to unlock 5% tier discount.",
            impact: "Optimization",
            icon: Sparkles,
            color: "text-blue-400"
        }
    ];

    return (
        <div className="glass-card col-span-12">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Sparkles size={20} className="text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-white">AI Smart Recommendations</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recommendations.map((rec, index) => {
                    const Icon = rec.icon;
                    return (
                        <div
                            key={rec.id}
                            className="bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 transition-all cursor-pointer group fade-up"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className={`p-2 rounded-lg bg-white/5 ${rec.color}`}>
                                    <Icon size={18} />
                                </div>
                                <span className="text-xs font-medium px-2 py-1 rounded-full bg-white/5 text-gray-400 border border-white/5">
                                    {rec.impact}
                                </span>
                            </div>
                            <h4 className="font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                                {rec.title}
                            </h4>
                            <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                                {rec.description}
                            </p>
                            <div className="flex items-center text-xs font-bold text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0">
                                VIEW DETAILS <ArrowRight size={14} className="ml-1" />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default RecommendationsSlider;
