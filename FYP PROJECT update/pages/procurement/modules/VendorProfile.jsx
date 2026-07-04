import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, ShieldCheck, AlertTriangle, TrendingUp,
    FileText, Activity, Clock, DollarSign, Star,
    CheckCircle, XCircle, Search, Sparkles
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { useCurrency } from '../../../src/context/CurrencyContext';

export default function VendorProfile() {
    const { formatAmountFrom } = useCurrency();
    const { vendorId } = useParams();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);

    // Mock Data - In real app, fetch based on vendorId
    const vendorData = {
        id: vendorId || 'techsupply-inc',
        name: 'TechSupply Inc',
        category: 'Electronics & IT Hardware',
        status: 'Active',
        joinDate: 'Jan 2021',
        aiRating: 4.8,
        riskScore: 12, // Low is better
        riskLevel: 'Low',

        kpis: {
            onTimeDelivery: 96.5,
            invoiceAccuracy: 99.2,
            qualityScore: 98,
            slaCompliance: 97.4,
            avgDeliveryTime: '2.4 Days'
        },

        financials: {
            totalSpend: 1250000,
            savingsAchieved: 85000,
            spendTrend: [
                { month: 'Jan', amount: 45000 },
                { month: 'Feb', amount: 52000 },
                { month: 'Mar', amount: 48000 },
                { month: 'Apr', amount: 61000 },
                { month: 'May', amount: 55000 },
                { month: 'Jun', amount: 67000 },
            ],
            priceVolatility: [
                { month: 'Jan', price: 100 },
                { month: 'Feb', price: 102 },
                { month: 'Mar', price: 101 },
                { month: 'Apr', price: 105 },
                { month: 'May', price: 103 },
                { month: 'Jun', price: 104 },
            ]
        },

        history: [
            { id: 'PO-2024-001', date: '2024-06-15', type: 'PO', amount: 12500, currency: 'USD', status: 'Completed' },
            { id: 'RFQ-2024-045', date: '2024-06-10', type: 'RFQ', amount: 15000, currency: 'USD', status: 'Won' },
            { id: 'INV-9921', date: '2024-05-28', type: 'Invoice', amount: 8200, currency: 'USD', status: 'Paid' },
            { id: 'PO-2024-002', date: '2024-05-15', type: 'PO', amount: 22000, currency: 'USD', status: 'Completed' },
            { id: 'RET-002', date: '2024-04-10', type: 'Return', amount: 450, currency: 'USD', status: 'Resolved' },
        ],

        riskFactors: [
            { id: 1, type: 'Compliance', severity: 'Low', message: 'Minor delay in ISO renewal certification.' },
            { id: 2, type: 'Geopolitical', severity: 'None', message: 'No active supply chain disruptions in vendor region.' }
        ],

        contracts: [
            { id: 'CTR-2023-88', title: 'Annual IT Supply Agreement', expiry: '2025-12-31', status: 'Active', value: 5000000, currency: 'USD' },
            { id: 'CTR-NDA-001', title: 'Non-Disclosure Agreement', expiry: 'Indefinite', status: 'Active', value: null, currency: null }
        ],

        aiInsights: [
            "Consistent performance: Delivery times have improved by 15% in Q2.",
            "Pricing is 8% lower than market average for high-volume orders.",
            "Recommended for critical infrastructure due to 99.9% uptime on support SLAs."
        ]
    };

    useEffect(() => {
        // Simulate loading
        setTimeout(() => setIsLoading(false), 800);
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700 pb-20">
            {/* SECTION 1: Vendor Overview (Hero) */}
            <div className="glass-card p-8 border-l-4 border-l-blue-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-32 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none"></div>

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30 uppercase tracking-wider">
                                {vendorData.category}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${vendorData.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'}`}>
                                {vendorData.status}
                            </span>
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-2">{vendorData.name}</h1>
                        <p className="text-gray-400 flex items-center gap-4">
                            <span>Since: {vendorData.joinDate}</span>
                            <span>•</span>
                            <span>ID: {vendorData.id}</span>
                        </p>
                    </div>

                    <div className="flex gap-4">
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center min-w-[120px]">
                            <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">AI Rating</div>
                            <div className="text-3xl font-bold text-white flex items-center justify-center gap-1">
                                {vendorData.aiRating} <Star size={20} className="text-yellow-400 fill-yellow-400" />
                            </div>
                            <div className="text-xs text-emerald-400 mt-1">Exceptional</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center min-w-[120px]">
                            <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Risk Score</div>
                            <div className="text-3xl font-bold text-white">{vendorData.riskScore}</div>
                            <div className="text-xs text-emerald-400 mt-1">Low Risk</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SECTION 2: Performance KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                    { label: 'On-Time Delivery', value: `${vendorData.kpis.onTimeDelivery}%`, icon: Clock, color: 'text-blue-400' },
                    { label: 'Invoice Accuracy', value: `${vendorData.kpis.invoiceAccuracy}%`, icon: FileText, color: 'text-purple-400' },
                    { label: 'Quality Score', value: `${vendorData.kpis.qualityScore}/100`, icon: CheckCircle, color: 'text-emerald-400' },
                    { label: 'SLA Compliance', value: `${vendorData.kpis.slaCompliance}%`, icon: ShieldCheck, color: 'text-indigo-400' },
                    { label: 'Avg Delivery', value: vendorData.kpis.avgDeliveryTime, icon: Activity, color: 'text-orange-400' },
                ].map((kpi, idx) => (
                    <div key={idx} className="glass-card p-4 flex flex-col justify-between hover:bg-white/5 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-gray-400 text-xs font-bold uppercase">{kpi.label}</span>
                            <kpi.icon size={16} className={kpi.color} />
                        </div>
                        <div className="text-xl font-bold text-white">{kpi.value}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* SECTION 4: Financial & Spend (Took 2 columns) */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <TrendingUp className="text-blue-400" /> Financial Performance
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="h-64">
                                <h4 className="text-sm text-gray-400 mb-4 text-center">Spend Trend (Last 6 Months)</h4>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={vendorData.financials.spendTrend}>
                                        <defs>
                                            <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                                        <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                                        <YAxis stroke="#9ca3af" fontSize={12} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#333' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Area type="monotone" dataKey="amount" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSpend)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="h-64">
                                <h4 className="text-sm text-gray-400 mb-4 text-center">Price Volatility Index</h4>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={vendorData.financials.priceVolatility}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                                        <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                                        <YAxis domain={[90, 110]} stroke="#9ca3af" fontSize={12} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#333' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Line type="monotone" dataKey="price" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 3: Historical Transactions */}
                    <div className="glass-card p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <FileText className="text-purple-400" /> Transaction History
                            </h3>
                            <button className="text-sm text-blue-400 hover:text-blue-300">View All</button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/10 text-gray-400 text-left">
                                        <th className="pb-3 pl-2">ID</th>
                                        <th className="pb-3">Date</th>
                                        <th className="pb-3">Type</th>
                                        <th className="pb-3">Amount</th>
                                        <th className="pb-3">Status</th>
                                        <th className="pb-3 text-right pr-2">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {vendorData.history.map((item) => (
                                        <tr key={item.id} className="hover:bg-white/5 transition-colors">
                                            <td className="py-4 pl-2 font-mono text-white">{item.id}</td>
                                            <td className="py-4 text-gray-300">{item.date}</td>
                                            <td className="py-4">
                                                <span className={`px-2 py-1 rounded-md text-xs font-bold ${item.type === 'PO' ? 'bg-blue-500/20 text-blue-300' :
                                                        item.type === 'RFQ' ? 'bg-purple-500/20 text-purple-300' :
                                                            item.type === 'Invoice' ? 'bg-orange-500/20 text-orange-300' :
                                                                'bg-gray-500/20 text-gray-300'
                                                    }`}>
                                                    {item.type}
                                                </span>
                                            </td>
                                            <td className="py-4 text-white font-medium">{typeof item.amount === 'number' ? formatAmountFrom(item.amount, item.currency || 'USD') : item.amount}</td>
                                            <td className="py-4">
                                                <span className="flex items-center gap-1 text-emerald-400">
                                                    <CheckCircle size={14} /> {item.status}
                                                </span>
                                            </td>
                                            <td className="py-4 text-right pr-2">
                                                <button className="text-gray-400 hover:text-white">
                                                    <Search size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column: Risk, Contracts, AI */}
                <div className="space-y-6">
                    {/* SECTION 7: AI Insights Panel */}
                    <div className="glass-card p-6 bg-gradient-to-br from-blue-900/40 to-purple-900/40 border-blue-500/30">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-blue-500/20 rounded-lg">
                                <Sparkles size={20} className="text-blue-300" />
                            </div>
                            <h3 className="text-lg font-bold text-white">AI Analysis</h3>
                        </div>
                        <div className="space-y-4">
                            {vendorData.aiInsights.map((insight, idx) => (
                                <div key={idx} className="flex gap-3 text-sm text-gray-200">
                                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                                    <p>"{insight}"</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 pt-4 border-t border-white/10">
                            <div className="text-xs text-gray-400 mb-2">Recommendation Confidence</div>
                            <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 w-[92%]" />
                            </div>
                            <div className="flex justify-between text-xs mt-1">
                                <span className="text-gray-500">Neutral</span>
                                <span className="text-emerald-400 font-bold">92% Positive</span>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 5: Risk & Compliance */}
                    <div className="glass-card p-6 border-l-4 border-l-yellow-500">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <AlertTriangle className="text-yellow-500" size={20} /> Risk Assessment
                        </h3>
                        <div className="space-y-4">
                            {vendorData.riskFactors.map(risk => (
                                <div key={risk.id} className="p-3 rounded-lg bg-white/5 border border-white/10">
                                    <div className="flex justify-between mb-1">
                                        <span className="text-xs font-bold text-gray-300 uppercase">{risk.type}</span>
                                        <span className={`text-xs font-bold ${risk.severity === 'High' ? 'text-red-400' :
                                                risk.severity === 'Low' ? 'text-yellow-400' :
                                                    'text-emerald-400'
                                            }`}>{risk.severity} Risk</span>
                                    </div>
                                    <p className="text-sm text-gray-400">{risk.message}</p>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-4 py-2 text-sm text-center border border-white/10 rounded-lg hover:bg-white/5 text-gray-300 transition-colors">
                            View Compliance Report
                        </button>
                    </div>

                    {/* SECTION 6: Contracts */}
                    <div className="glass-card p-6">
                        <h3 className="text-lg font-bold text-white mb-4">Active Contracts</h3>
                        <div className="space-y-3">
                            {vendorData.contracts.map(contract => (
                                <div key={contract.id} className="flex justify-between items-center p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                                    <div>
                                        <div className="text-sm font-medium text-white">{contract.title}</div>
                                        <div className="text-xs text-gray-400">Exp: {contract.expiry}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-emerald-400">{typeof contract.value === 'number' ? formatAmountFrom(contract.value, contract.currency || 'USD', { compact: true }) : 'N/A'}</div>
                                        <div className="text-[10px] uppercase tracking-wider text-gray-500">{contract.status}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#0a0a0a]/90 backdrop-blur-xl border-t border-white/10 z-50 flex justify-center">
                <div className="container max-w-7xl flex justify-between items-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="px-6 py-3 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-colors flex items-center gap-2"
                    >
                        <ArrowLeft size={20} /> Back to Comparison
                    </button>

                    <button
                        onClick={() => navigate(`/procurement/vendor-selection/RFQ-2024-001/${vendorId || 'techsupply-inc'}`)}
                        className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold hover:shadow-lg hover:shadow-blue-500/30 transition-all flex items-center gap-2"
                    >
                        Select This Vendor & Proceed <CheckCircle size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
}
