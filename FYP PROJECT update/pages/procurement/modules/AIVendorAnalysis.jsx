import React, { useState, useMemo } from 'react';
import {
    Star, TrendingUp, AlertTriangle, DollarSign, Shield,
    Sliders, Brain, Zap, ChevronRight, CheckCircle,
    Info, ArrowRight, Package
} from 'lucide-react';
import {
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    ResponsiveContainer, Tooltip
} from 'recharts';
import { useCurrency } from '../../../src/context/CurrencyContext';

const vendors = [
    {
        id: 'V001', name: 'TechSupply Inc',
        rawScores: { price: 88, delivery: 82, risk: 79, sla: 91, quality: 85 },
        pricePerUnit: 1200, deliveryDays: 7, riskScore: 28, slaCompliance: 91, qualityRating: 85,
        strengths: ['Excellent SLA track record', '12% cheaper than avg', 'ISO certified'],
        weakness: ['Slightly longer delivery window'],
        simDelay: { cost: 6200, days: 3 },
    },
    {
        id: 'V002', name: 'Acme Corp',
        rawScores: { price: 72, delivery: 91, risk: 88, sla: 84, quality: 78 },
        pricePerUnit: 1350, deliveryDays: 5, riskScore: 18, slaCompliance: 84, qualityRating: 78,
        strengths: ['Fastest delivery (5 days avg)', 'Very low risk score (18)', 'Long-term partnership'],
        weakness: ['Higher unit price', 'Lower quality rating vs peers'],
        simDelay: { cost: 4100, days: 3 },
    },
    {
        id: 'V003', name: 'GlobalParts Ltd',
        rawScores: { price: 95, delivery: 54, risk: 42, sla: 72, quality: 90 },
        pricePerUnit: 1100, deliveryDays: 14, riskScore: 78, slaCompliance: 72, qualityRating: 90,
        strengths: ['Lowest price (9% below avg)', 'Highest quality rating (90)'],
        weakness: ['14-day delivery window', 'High risk score (78)', 'Poor SLA history'],
        simDelay: { cost: 12400, days: 3 },
    },
];

const defaultWeights = { price: 30, delivery: 20, risk: 20, sla: 15, quality: 15 };

const criteriaLabels = {
    price: 'Price', delivery: 'Delivery Performance',
    risk: 'Risk Score', sla: 'SLA Compliance', quality: 'Historical Quality',
};

const criteriaColors = ['#60a5fa', '#22c55e', '#f97316', '#a78bfa', '#fbbf24'];

function calcScore(vendor, weights) {
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    return Object.entries(weights).reduce((score, [key, w]) => {
        return score + (vendor.rawScores[key] * (w / total));
    }, 0).toFixed(1);
}

function ScoreBadge({ score }) {
    const s = parseFloat(score);
    const color = s >= 85 ? '#22c55e' : s >= 70 ? '#f59e0b' : '#ef4444';
    return (
        <div className="text-center">
            <div className="text-4xl font-black" style={{ color }}>{score}</div>
            <div className="text-xs text-gray-400 mt-0.5">/ 100</div>
        </div>
    );
}

export default function AIVendorAnalysis() {
    const { formatAmountFrom } = useCurrency();
    const [weights, setWeights] = useState(defaultWeights);
    const [selectedVendors, setSelectedVendors] = useState(['V001', 'V002']);
    const [showSimulation, setShowSimulation] = useState(false);
    const [simVendor, setSimVendor] = useState(null);

    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

    const handleWeightChange = (key, val) => {
        setWeights(prev => ({ ...prev, [key]: Number(val) }));
    };

    const visibleVendors = vendors.filter(v => selectedVendors.includes(v.id));

    const scores = useMemo(() =>
        Object.fromEntries(vendors.map(v => [v.id, calcScore(v, weights)])),
        [weights]
    );

    const ranked = [...visibleVendors].sort((a, b) => scores[b.id] - scores[a.id]);
    const topVendor = ranked[0];

    const radarData = Object.keys(criteriaLabels).map((key, i) => ({
        criterion: criteriaLabels[key],
        ...Object.fromEntries(visibleVendors.map(v => [v.name, v.rawScores[key]])),
    }));

    const radarColors = ['#60a5fa', '#22c55e', '#f97316'];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-1">🧠 AI Vendor Selection Analysis</h1>
                <p className="text-gray-400 text-sm">Weighted scoring model, radar comparison, sensitivity analysis, and risk simulation</p>
            </div>

            {/* Vendor Selector */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-sm text-gray-400">Compare Vendors:</span>
                    {vendors.map(v => (
                        <label key={v.id} className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox"
                                checked={selectedVendors.includes(v.id)}
                                onChange={e => setSelectedVendors(prev =>
                                    e.target.checked ? [...prev, v.id] : prev.filter(id => id !== v.id)
                                )}
                                className="w-4 h-4"
                            />
                            <span className="text-sm text-white">{v.name}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
                {/* Sensitivity Sliders */}
                <div className="col-span-4 glass-card p-6">
                    <div className="flex items-center gap-2 mb-5">
                        <Sliders size={16} className="text-blue-400" />
                        <h3 className="text-white font-semibold">Score Weight Sliders</h3>
                    </div>
                    <div className="space-y-5">
                        {Object.entries(criteriaLabels).map(([key, label], i) => (
                            <div key={key}>
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm text-gray-300">{label}</label>
                                    <span className="text-sm font-bold" style={{ color: criteriaColors[i] }}>{weights[key]}%</span>
                                </div>
                                <input
                                    type="range" min={0} max={60} value={weights[key]}
                                    onChange={e => handleWeightChange(key, e.target.value)}
                                    className="w-full h-1.5 rounded-full"
                                    style={{ accentColor: criteriaColors[i] }}
                                />
                            </div>
                        ))}
                    </div>
                    <div className={`mt-5 p-3 rounded-lg text-sm ${totalWeight !== 100 ? 'border border-red-500/40 text-red-400' : 'border border-green-500/40 text-green-400'}`}
                        style={{ background: totalWeight !== 100 ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)' }}>
                        Total: <strong>{totalWeight}%</strong>
                        {totalWeight !== 100 && ' (should equal 100%)'}
                    </div>
                </div>

                {/* Radar Chart */}
                <div className="col-span-8 glass-card p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <Brain size={16} className="text-purple-400" /> Multi-Dimensional Radar Comparison
                    </h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={radarData}>
                                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                <PolarAngleAxis dataKey="criterion" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} />
                                {visibleVendors.map((v, i) => (
                                    <Radar key={v.id} name={v.name} dataKey={v.name}
                                        stroke={radarColors[i]} fill={radarColors[i]} fillOpacity={0.15}
                                    />
                                ))}
                                <Tooltip contentStyle={{ background: 'rgba(13,17,23,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                    {/* Legend */}
                    <div className="flex items-center gap-4 justify-center mt-2">
                        {visibleVendors.map((v, i) => (
                            <div key={v.id} className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full" style={{ background: radarColors[i] }} />
                                <span className="text-xs text-gray-300">{v.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Score Cards + Rankings */}
            <div className="grid grid-cols-3 gap-4">
                {ranked.map((v, rank) => {
                    const score = scores[v.id];
                    const isTop = rank === 0;
                    return (
                        <div key={v.id} className="glass-card p-6 relative" style={{
                            borderColor: isTop ? 'rgba(96,165,250,0.5)' : 'rgba(255,255,255,0.08)',
                        }}>
                            {isTop && (
                                <div className="absolute top-3 right-3 px-2 py-0.5 bg-blue-500/30 text-blue-400 text-xs font-bold rounded-full flex items-center gap-1">
                                    <Star size={10} /> RECOMMENDED
                                </div>
                            )}
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm" style={{
                                    background: isTop ? 'rgba(96,165,250,0.2)' : 'rgba(255,255,255,0.08)',
                                    color: isTop ? '#60a5fa' : '#9ca3af'
                                }}>#{rank + 1}</div>
                                <div className="text-white font-semibold">{v.name}</div>
                            </div>
                            <ScoreBadge score={score} />

                            {/* Score breakdown */}
                            <div className="mt-4 space-y-2">
                                {Object.entries(criteriaLabels).map(([key, label], i) => (
                                    <div key={key} className="flex items-center justify-between text-xs">
                                        <span className="text-gray-400">{label}</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                                                <div className="h-full rounded-full" style={{ width: `${v.rawScores[key]}%`, background: criteriaColors[i] }} />
                                            </div>
                                            <span className="text-gray-300 w-6 text-right">{v.rawScores[key]}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Risk Simulation Button */}
                            <button onClick={() => { setSimVendor(v); setShowSimulation(true); }}
                                className="mt-4 w-full py-2 rounded-lg text-xs font-medium border transition-colors flex items-center justify-center gap-2"
                                style={{ borderColor: 'rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.04)', color: '#9ca3af' }}>
                                <Zap size={12} /> Risk Simulation
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* AI Justification Panel */}
            {topVendor && (
                <div className="glass-card p-6" style={{ borderLeft: '3px solid #a78bfa' }}>
                    <div className="flex items-center gap-2 mb-4">
                        <Brain size={18} className="text-purple-400" />
                        <h3 className="text-white font-semibold">AI Recommendation Justification</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <div className="text-sm text-gray-400 mb-2">System Recommendation:</div>
                            <div className="text-xl font-bold text-white mb-3">
                                {topVendor.name} <span className="text-purple-400">({scores[topVendor.id]} / 100)</span>
                            </div>
                            <div className="p-4 rounded-xl text-sm text-gray-300 leading-relaxed" style={{ background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.2)' }}>
                                <strong className="text-purple-300">"{topVendor.name} is recommended because:</strong>
                                <ul className="mt-2 space-y-1.5">
                                    {topVendor.strengths.map((s, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <CheckCircle size={12} className="text-green-400 mt-0.5 flex-shrink-0" />
                                            {s}
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-3 pt-3 border-t border-white/10">
                                    <strong className="text-yellow-300">Considerations:</strong>
                                    {topVendor.weakness.map((w, i) => (
                                        <div key={i} className="flex items-start gap-2 mt-1">
                                            <AlertTriangle size={12} className="text-yellow-400 mt-0.5 flex-shrink-0" />
                                            {w}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className="text-sm text-gray-400 mb-2">Weight Distribution Applied:</div>
                            <div className="space-y-2">
                                {Object.entries(criteriaLabels).map(([key, label], i) => (
                                    <div key={key} className="flex items-center gap-3">
                                        <div className="w-28 text-xs text-gray-300">{label}</div>
                                        <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div className="h-full rounded-full" style={{ width: `${(weights[key] / totalWeight) * 100}%`, background: criteriaColors[i] }} />
                                        </div>
                                        <span className="text-xs font-bold w-8 text-right" style={{ color: criteriaColors[i] }}>{weights[key]}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Risk Simulation Modal */}
            {showSimulation && simVendor && (
                <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.85)' }}>
                    <div className="glass-card p-8 w-full max-w-lg">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="p-2 bg-orange-500/20 rounded-lg">
                                <Zap size={20} className="text-orange-400" />
                            </div>
                            <div>
                                <h3 className="text-white font-bold text-lg">Risk Simulation</h3>
                                <p className="text-gray-400 text-sm">{simVendor.name}</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)' }}>
                            <div className="text-orange-400 font-semibold mb-3">Scenario: Delivery Delayed by 3 Days</div>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between text-gray-300">
                                    <span>Allowed delay buffer:</span><span>2 days</span>
                                </div>
                                <div className="flex justify-between text-gray-300">
                                    <span>Simulated delay:</span><span className="text-orange-400 font-bold">3 days (1 day over)</span>
                                </div>
                                <div className="flex justify-between font-bold border-t border-white/10 pt-2 mt-2">
                                    <span className="text-white">Estimated Cost Impact:</span>
                                    <span className="text-red-400">+{formatAmountFrom(simVendor.simDelay.cost, 'USD')}</span>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2 text-sm text-gray-400 mb-5">
                            <div className="flex items-center gap-2"><ArrowRight size={12} className="text-orange-400" /> Vendor risk score increases by +8 points</div>
                            <div className="flex items-center gap-2"><ArrowRight size={12} className="text-orange-400" /> SLA breach violation entry auto-logged</div>
                            <div className="flex items-center gap-2"><ArrowRight size={12} className="text-orange-400" /> Penalty clause applied from contract terms</div>
                        </div>
                        <button onClick={() => setShowSimulation(false)} className="w-full py-3 bg-white/10 hover:bg-white/15 rounded-xl text-white font-medium transition-colors">
                            Close Simulation
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
