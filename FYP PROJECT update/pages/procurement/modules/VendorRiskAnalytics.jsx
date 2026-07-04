import React, { useState, useEffect } from 'react';
import { AlertTriangle, TrendingUp, TrendingDown, Shield, Eye, CheckCircle, RefreshCw, AlertCircle, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function VendorRiskAnalytics() {
    const [riskData, setRiskData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [selectedAlert, setSelectedAlert] = useState(null);

    useEffect(() => {
        fetchRiskAnalysis();
    }, []);

    const fetchRiskAnalysis = async (forceRefresh = false) => {
        try {
            if (forceRefresh) setIsRefreshing(true);
            else setIsLoading(true);
            setError(null);

            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');
            const url = `${API_BASE}/risk/vendors${forceRefresh ? '?refresh=true' : ''}`;

            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Risk analysis failed');
            }

            const data = await response.json();
            setRiskData(data);
        } catch (err) {
            console.error('Risk analysis error:', err);
            setError(err.message);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    // Derived stats
    const highRiskCount = riskData?.highRisk || 0;
    const mediumRiskCount = riskData?.mediumRisk || 0;
    const lowRiskCount = riskData?.lowRisk || 0;
    const avgRiskScore = riskData?.avgRisk || 0;
    const vendors = riskData?.vendors || [];

    // Build bar chart data from actual vendors (top 8 by risk score)
    const riskChartData = vendors
        .slice(0, 8)
        .map(v => ({
            name: v.name.length > 12 ? v.name.substring(0, 12) + 'â€¦' : v.name,
            score: v.riskScore,
            level: v.riskLevel
        }));

    // Top risk vendors for the table
    const topRiskVendors = vendors.slice(0, 8);

    // Immediate actions as alerts
    const immediateActions = riskData?.immediateActions || [];

    const riskColor = (level) => level === 'High' ? '#ef4444' : level === 'Medium' ? '#f59e0b' : '#10b981';
    const riskBg = (level) => level === 'High' ? 'bg-red-500/10 border-red-500/30' : level === 'Medium' ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-emerald-500/10 border-emerald-500/30';
    const riskText = (level) => level === 'High' ? 'text-red-400' : level === 'Medium' ? 'text-yellow-400' : 'text-emerald-400';

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
                    <p className="text-gray-400">Running AI risk analysis...</p>
                    <p className="text-xs text-gray-600 mt-2">Powered by AI Analysis</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
                    <p className="text-red-400 font-bold">Risk Analysis Failed</p>
                    <p className="text-gray-400 text-sm mt-1">{error}</p>
                    <button onClick={() => fetchRiskAnalysis()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Vendor Risk Analytics</h1>
                    <p className="text-gray-400">AI-powered risk assessment â€¢ {riskData?.totalVendors || 0} vendors analyzed</p>
                    {riskData?.cached && <span className="text-xs text-gray-500">Cached â€¢ </span>}
                    {riskData?.generated_at && <span className="text-xs text-gray-500">Updated: {new Date(riskData.generated_at).toLocaleTimeString()}</span>}
                </div>
                <button
                    onClick={() => fetchRiskAnalysis(true)}
                    disabled={isRefreshing}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600/30 transition-colors text-sm"
                >
                    <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                    {isRefreshing ? 'Analyzing...' : 'Refresh AI Analysis'}
                </button>
            </div>

            {/* AI Executive Summary Banner */}
            {riskData?.executiveSummary && (
                <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                    riskData.portfolioRiskLevel === 'High' || riskData.portfolioRiskLevel === 'Critical'
                        ? 'bg-red-500/10 border-red-500/30'
                        : riskData.portfolioRiskLevel === 'Medium'
                        ? 'bg-yellow-500/10 border-yellow-500/30'
                        : 'bg-emerald-500/10 border-emerald-500/30'
                }`}>
                    <Info size={20} className={`mt-0.5 flex-shrink-0 ${
                        riskData.portfolioRiskLevel === 'High' || riskData.portfolioRiskLevel === 'Critical'
                            ? 'text-red-400' : riskData.portfolioRiskLevel === 'Medium'
                            ? 'text-yellow-400' : 'text-emerald-400'
                    }`} />
                    <div>
                        <span className={`text-xs font-bold uppercase tracking-wider ${
                            riskData.portfolioRiskLevel === 'High' || riskData.portfolioRiskLevel === 'Critical'
                                ? 'text-red-400' : riskData.portfolioRiskLevel === 'Medium'
                                ? 'text-yellow-400' : 'text-emerald-400'
                        }`}>Portfolio Risk: {riskData.portfolioRiskLevel}</span>
                        <p className="text-sm text-gray-300 mt-1">{riskData.executiveSummary}</p>
                    </div>
                </div>
            )}

            {/* Risk Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">High Risk Vendors</span>
                        <AlertTriangle size={20} className="text-red-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{highRiskCount}</div>
                    <div className="flex items-center gap-1 text-xs text-red-400">
                        <span>Require immediate attention</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Medium Risk Vendors</span>
                        <AlertTriangle size={20} className="text-yellow-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{mediumRiskCount}</div>
                    <div className="flex items-center gap-1 text-xs text-yellow-400">
                        <span>Monitor closely</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Low Risk Vendors</span>
                        <Shield size={20} className="text-emerald-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{lowRiskCount}</div>
                    <div className="flex items-center gap-1 text-xs text-emerald-400">
                        <span>Healthy vendors</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Avg Risk Score</span>
                        <TrendingDown size={20} className="text-blue-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{avgRiskScore}/100</div>
                    <div className={`flex items-center gap-1 text-xs ${avgRiskScore > 60 ? 'text-red-400' : avgRiskScore > 30 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                        <span>{avgRiskScore > 60 ? 'High portfolio risk' : avgRiskScore > 30 ? 'Moderate risk' : 'Portfolio healthy'}</span>
                    </div>
                </div>
            </div>

            {/* Risk Score Bar Chart */}
            {riskChartData.length > 0 && (
                <div className="glass-card p-6">
                    <h3 className="text-xl font-bold text-white mb-6">Vendor Risk Scores (Top 8)</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={riskChartData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                            <XAxis type="number" domain={[0, 100]} stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                            <YAxis dataKey="name" type="category" width={110} stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                formatter={(value, name) => [`${value}/100`, 'Risk Score']}
                            />
                            <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                                {riskChartData.map((entry, i) => (
                                    <Cell key={i} fill={riskColor(entry.level)} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Top Risk Factors Table */}
            <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/10">
                    <h3 className="text-xl font-bold text-white">Vendor Risk Details</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Vendor</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Risk Score</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Top Factor</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Bids (A/T)</th>
                                <th className="text-right py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Perf Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {topRiskVendors.length === 0 ? (
                                <tr><td colSpan={5} className="py-8 text-center text-gray-500">No vendor data available</td></tr>
                            ) : topRiskVendors.map((v) => (
                                <tr key={v.id} className="hover:bg-white/5 transition-colors">
                                    <td className="py-4 px-6">
                                        <div className="font-medium text-white">{v.name}</div>
                                        <div className="text-xs text-gray-500">{v.category}</div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full rounded-full"
                                                    style={{ width: `${v.riskScore}%`, backgroundColor: riskColor(v.riskLevel) }}
                                                />
                                            </div>
                                            <span className={`text-sm font-bold ${riskText(v.riskLevel)}`}>{v.riskScore}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        {v.riskFactors.length > 0 ? (
                                            <span className={`px-2 py-1 rounded-md text-xs border ${riskBg(v.riskFactors[0]?.severity || v.riskLevel)} ${riskText(v.riskFactors[0]?.severity || v.riskLevel)}`}>
                                                {v.riskFactors[0]?.type || 'N/A'}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-500">No factors</span>
                                        )}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-gray-400">
                                        {v.approvedBids}/{v.totalBids}
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <span className={`text-sm font-bold ${v.performanceScore >= 70 ? 'text-emerald-400' : v.performanceScore >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                                            {v.performanceScore.toFixed(0)}/100
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Immediate Actions (AI-generated) */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white">AI-Recommended Actions</h3>
                    {immediateActions.length > 0 && (
                        <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-bold">
                            {immediateActions.length} Actions
                        </span>
                    )}
                </div>
                {immediateActions.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <CheckCircle size={40} className="text-emerald-400 mx-auto mb-2" />
                        <p>No immediate actions required â€” portfolio risk is low</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {immediateActions.map((action, i) => {
                            const urgencyColor = action.urgency === 'Immediate' ? 'bg-red-500/10 border-red-500/30' : action.urgency === 'This Week' ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-blue-500/10 border-blue-500/30';
                            const urgencyText = action.urgency === 'Immediate' ? 'text-red-400' : action.urgency === 'This Week' ? 'text-yellow-400' : 'text-blue-400';
                            return (
                                <div key={i} className={`p-4 rounded-xl border ${urgencyColor}`}>
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <AlertTriangle size={16} className={urgencyText} />
                                                <span className="font-bold text-white">{action.vendor}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${urgencyText} bg-white/5`}>{action.urgency}</span>
                                            </div>
                                            <p className="text-sm text-gray-300">{action.action}</p>
                                        </div>
                                        <button
                                            onClick={() => setSelectedAlert(action)}
                                            className="ml-4 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white transition-all text-xs font-medium flex items-center gap-1"
                                        >
                                            <CheckCircle size={14} />
                                            Resolve
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Systemic Risks */}
                {riskData?.systemicRisks?.length > 0 && (
                    <div className="mt-6 p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
                        <h4 className="font-bold text-white mb-2 text-sm uppercase tracking-wider">Systemic Risks Identified</h4>
                        <ul className="space-y-1">
                            {riskData.systemicRisks.map((r, i) => (
                                <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                                    <span className="text-purple-400 mt-0.5">â€¢</span>{r}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {/* AI Recommendations */}
            {riskData?.recommendations?.length > 0 && (
                <div className="glass-card p-6">
                    <h3 className="text-xl font-bold text-white mb-4">Strategic Recommendations</h3>
                    <div className="space-y-3">
                        {riskData.recommendations.map((rec, i) => (
                            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                                <span className="text-blue-400 font-bold text-sm mt-0.5">{i + 1}.</span>
                                <p className="text-sm text-gray-300">{rec}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Resolve Alert Modal */}
            {selectedAlert && (
                <ResolveAlertModal
                    alert={selectedAlert}
                    onClose={() => setSelectedAlert(null)}
                />
            )}
        </div>
    );
}

// Resolve Alert Modal
const ResolveAlertModal = ({ alert, onClose }) => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-emerald-500/20 rounded-xl">
                    <CheckCircle size={24} className="text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Resolve Risk Action</h3>
            </div>
            <p className="text-gray-300 mb-4">
                Resolve action for <span className="font-bold text-white">{alert.vendor}</span>?
            </p>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10 mb-6">
                <p className="text-sm text-gray-400">{alert.action}</p>
            </div>
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-400 mb-2">Resolution notes</label>
                <textarea
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50"
                    rows="3"
                    placeholder="Enter resolution details..."
                />
            </div>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all">
                    Cancel
                </button>
                <button onClick={onClose} className="flex-1 px-4 py-2 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-all font-bold">
                    Mark Resolved
                </button>
            </div>
        </div>
    </div>
);
