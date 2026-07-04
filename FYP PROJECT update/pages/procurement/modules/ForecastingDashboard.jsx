import React, { useEffect, useState } from 'react';
import {
    TrendingUp, TrendingDown, BarChart3, Calendar,
    AlertTriangle, DollarSign, Zap
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine
} from 'recharts';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ForecastingDashboard() {
    const { formatAmountFrom, axisFormatter } = useCurrency();
    const [spendForecastData, setSpendForecastData] = useState([]);
    const [vendorRiskData, setVendorRiskData] = useState([]);
    const [budgetBurnRateData, setBudgetBurnRateData] = useState([]);
    const [kpis, setKpis] = useState({
        predictedQ1Spend: 0,
        highRiskVendors: 0,
        budgetExhaustionMonth: 'Not reached this year',
        monthlyBurnRate: 0
    });
    const [hasRealData, setHasRealData] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadForecastingData = async () => {
            try {
                const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');
                if (!token) {
                    setHasRealData(false);
                    return;
                }

                const response = await fetch(`${API_BASE}/analytics/forecasting`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (!response.ok) throw new Error('Failed to fetch forecasting data');
                const data = await response.json();

                setSpendForecastData(Array.isArray(data?.spend_forecast) ? data.spend_forecast : []);
                setVendorRiskData(Array.isArray(data?.vendor_risk) ? data.vendor_risk : []);
                setBudgetBurnRateData(Array.isArray(data?.budget_burn_rate) ? data.budget_burn_rate : []);
                setKpis({
                    predictedQ1Spend: Number(data?.kpis?.predicted_q1_spend) || 0,
                    highRiskVendors: Number(data?.kpis?.high_risk_vendors) || 0,
                    budgetExhaustionMonth: data?.kpis?.budget_exhaustion_month || 'Not reached this year',
                    monthlyBurnRate: Number(data?.kpis?.monthly_burn_rate) || 0
                });
                setHasRealData(Boolean(data?.has_real_data));
            } catch (error) {
                console.warn('Forecasting API unavailable:', error.message);
                setHasRealData(false);
                setSpendForecastData([]);
                setVendorRiskData([]);
                setBudgetBurnRateData([]);
            } finally {
                setIsLoading(false);
            }
        };

        loadForecastingData();
    }, []);

    const exhaustionMonth = kpis.budgetExhaustionMonth || 'Not reached this year';
    const burnRate = Number(kpis.monthlyBurnRate) || 0;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white mb-1">📈 Forecasting Engine</h1>
                <p className="text-gray-400 text-sm">AI-powered spend prediction, vendor failure probability, and budget burn analysis</p>
                <p className="text-xs mt-1" style={{ color: hasRealData ? '#22c55e' : '#f59e0b' }}>
                    {isLoading ? 'Loading forecasting data...' : (hasRealData ? 'Showing live tenant forecasting data.' : 'No live forecasting records available yet for this tenant.')}
                </p>
            </div>

            {/* KPI Banner */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { icon: TrendingUp, label: 'Predicted Q1 Spend', value: formatAmountFrom(kpis.predictedQ1Spend, 'USD'), change: hasRealData ? 'AI projection' : 'Insufficient data', color: '#60a5fa', up: true },
                    { icon: AlertTriangle, label: 'High-Risk Vendors', value: `${kpis.highRiskVendors} vendors`, change: 'Require monitoring', color: '#ef4444', up: false },
                    { icon: DollarSign, label: 'Budget Exhaustion', value: exhaustionMonth, change: 'At current burn rate', color: '#f59e0b', up: false },
                ].map((kpi, i) => (
                    <div key={i} className="glass-card p-5" style={{ borderLeft: `3px solid ${kpi.color}` }}>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg" style={{ background: `${kpi.color}20` }}>
                                <kpi.icon size={18} style={{ color: kpi.color }} />
                            </div>
                        </div>
                        <div className="text-xl font-bold text-white mb-1">{kpi.value}</div>
                        <div className="text-xs text-gray-400">{kpi.label}</div>
                        <div className="text-xs mt-1" style={{ color: kpi.up ? '#22c55e' : '#f59e0b' }}>{kpi.change}</div>
                    </div>
                ))}
            </div>

            {/* Spend Forecast Chart */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-white font-semibold flex items-center gap-2">
                            <TrendingUp size={16} className="text-blue-400" /> Spend Forecast — Next 6 Months
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">Solid = actual · Dashed = AI prediction with confidence band</p>
                    </div>
                    <div className="flex gap-4 text-xs">
                        <div className="flex items-center gap-2"><div className="w-8 h-0.5 bg-blue-400 rounded" /><span className="text-gray-400">Actual</span></div>
                        <div className="flex items-center gap-2"><div className="w-8 h-0.5 bg-orange-400 rounded" style={{ borderTop: '2px dashed #fb923c', background: 'none' }} /><span className="text-gray-400">Predicted</span></div>
                    </div>
                </div>
                <div className="h-72">
                    {spendForecastData.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-gray-500 text-sm">No spend forecast data available.</div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={spendForecastData}>
                                <defs>
                                    <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#fb923c" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#fb923c" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                                <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" style={{ fontSize: 10 }} tick={{ dy: 5 }} />
                                <YAxis stroke="rgba(255,255,255,0.4)" style={{ fontSize: 11 }} tickFormatter={v => axisFormatter(v)} />
                                <Tooltip
                                    contentStyle={{ background: 'rgba(13,17,23,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }}
                                    formatter={(v, n) => v ? [formatAmountFrom(Number(v), 'USD'), n] : [null, null]}
                                />
                                <ReferenceLine x={spendForecastData.find(d => d.actual == null)?.month} stroke="rgba(255,255,255,0.3)" strokeDasharray="4 2" label={{ value: 'Forecast →', fill: '#9ca3af', fontSize: 10 }} />
                                <Area type="monotone" dataKey="actual" stroke="#60a5fa" strokeWidth={2.5} fill="url(#actualGrad)" dot={{ fill: '#60a5fa', r: 4 }} name="Actual Spend" />
                                <Area type="monotone" dataKey="predicted" stroke="#fb923c" strokeWidth={2} strokeDasharray="5 3" fill="url(#predGrad)" dot={{ fill: '#fb923c', r: 3 }} name="Predicted Spend" />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Two columns: vendor risk + burn rate */}
            <div className="grid grid-cols-12 gap-6">
                {/* Vendor Failure Probability */}
                <div className="col-span-7 glass-card p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <Zap size={16} className="text-yellow-400" /> Vendor Failure Probability
                    </h3>
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs text-gray-400 border-b border-white/10">
                                {['Vendor', 'Failure Risk', 'Delay Prediction', 'Risk Level'].map(h => <th key={h} className="pb-3 pr-4">{h}</th>)}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {vendorRiskData.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="py-6 text-center text-gray-500 text-sm">No vendor risk signals available from live data.</td>
                                </tr>
                            ) : vendorRiskData.map((v, i) => (
                                <tr key={i} className="hover:bg-white/5 transition-colors">
                                    <td className="py-3 pr-4 text-white font-medium">{v.vendor}</td>
                                    <td className="py-3 pr-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                <div className="h-full rounded-full" style={{ width: `${v.probability}%`, background: v.color }} />
                                            </div>
                                            <span className="text-sm font-bold" style={{ color: v.color }}>{v.probability}%</span>
                                        </div>
                                    </td>
                                    <td className="py-3 pr-4 text-gray-300 text-sm">{v.deliveryDelay}</td>
                                    <td className="py-3">
                                        <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: `${v.color}20`, color: v.color, border: `1px solid ${v.color}40` }}>
                                            {v.riskLevel}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Budget Burn Rate */}
                <div className="col-span-5 glass-card p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <DollarSign size={16} className="text-green-400" /> Budget Burn Rate
                    </h3>
                    <div className="space-y-3 mb-6">
                        {budgetBurnRateData.length === 0 ? (
                            <div className="text-gray-500 text-sm">No budget burn data available.</div>
                        ) : budgetBurnRateData.map((q, i) => {
                            const pct = ((q.burned / q.budget) * 100).toFixed(0);
                            const isExceeded = q.burned > q.budget;
                            const barColor = isExceeded ? '#ef4444' : pct > 80 ? '#f59e0b' : '#22c55e';
                            return (
                                <div key={i}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="text-gray-300">{q.month}</span>
                                        <span style={{ color: barColor }}>{pct}% {isExceeded ? '(EXCEEDED)' : ''}</span>
                                    </div>
                                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, parseFloat(pct))}%`, background: barColor }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="p-3 rounded-xl border border-red-500/30" style={{ background: 'rgba(239,68,68,0.07)' }}>
                        <div className="flex items-center gap-2 text-sm">
                            <AlertTriangle size={14} className="text-red-400" />
                            <span className="text-red-400 font-semibold">Budget Exhaustion Forecast</span>
                        </div>
                        <p className="text-gray-300 text-xs mt-1">At current burn rate of <strong>{formatAmountFrom(Math.round(burnRate), 'USD')}/mo</strong>, full budget exhaustion predicted by <strong className="text-red-300">{exhaustionMonth}</strong></p>
                    </div>
                </div>
            </div>
        </div>
    );
}
