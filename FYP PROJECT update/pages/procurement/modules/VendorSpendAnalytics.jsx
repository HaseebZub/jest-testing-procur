import React, { useState, useEffect, useRef } from 'react';
import { DollarSign, TrendingUp, TrendingDown, AlertCircle, PieChart as PieChartIcon, BarChart3, RefreshCw, Upload, X, FileSpreadsheet } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function VendorSpendAnalytics() {
    const [analysisData, setAnalysisData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [csvMode, setCsvMode] = useState(false);
    const [csvFileName, setCsvFileName] = useState(null);
    const [isCsvLoading, setIsCsvLoading] = useState(false);
    const fileInputRef = useRef(null);
    const { formatAmount, chartFormatter } = useCurrency();

    useEffect(() => {
        fetchSpendAnalysis();
    }, []);

    const fetchSpendAnalysis = async (forceRefresh = false) => {
        try {
            forceRefresh ? setIsRefreshing(true) : setIsLoading(true);
            setError(null);

            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');
            const url = `${API_BASE}/analytics/spend${forceRefresh ? '?refresh=true' : ''}`;

            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error('Failed to fetch spend analysis');

            const data = await response.json();
            setAnalysisData(data);
        } catch (err) {
            console.error('Spend analysis error:', err);
            setError(err.message);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    // Simple CSV parser (handles quoted fields)
    const parseCSV = (text) => {
        const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim());
        if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row');

        const parseRow = (line) => {
            const result = [];
            let current = '';
            let inQuotes = false;
            for (let i = 0; i < line.length; i++) {
                const ch = line[i];
                if (ch === '"') {
                    inQuotes = !inQuotes;
                } else if (ch === ',' && !inQuotes) {
                    result.push(current.trim());
                    current = '';
                } else {
                    current += ch;
                }
            }
            result.push(current.trim());
            return result;
        };

        const headers = parseRow(lines[0]);
        return lines.slice(1).map(line => {
            const values = parseRow(line);
            const obj = {};
            headers.forEach((h, i) => { obj[h.trim()] = values[i] || ''; });
            return obj;
        }).filter(row => Object.values(row).some(v => v !== ''));
    };

    // Handle CSV file upload
    const handleCSVUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        e.target.value = '';

        try {
            setIsCsvLoading(true);
            setError(null);
            setCsvFileName(file.name);

            const text = await file.text();
            const records = parseCSV(text);

            if (records.length === 0) throw new Error('No valid data rows found in CSV');
            if (records.length > 5000) throw new Error('Too many rows. Maximum 5000 rows allowed.');

            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE}/analytics/spend/csv`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ records })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'CSV analysis failed');
            }

            const data = await response.json();
            setAnalysisData(data);
            setCsvMode(true);
        } catch (err) {
            console.error('CSV upload error:', err);
            setError(err.message);
            setCsvFileName(null);
        } finally {
            setIsCsvLoading(false);
        }
    };

    // Clear CSV and go back to live data
    const clearCSV = () => {
        setCsvMode(false);
        setCsvFileName(null);
        setAnalysisData(null);
        setError(null);
        fetchSpendAnalysis();
    };

    // Derived values from real API data
    const totalSpend = analysisData?.total_spend || 0;
    const avgSpendPerVendor = analysisData?.avg_spend_per_vendor || 0;
    const topVendorPercentage = analysisData?.top_vendor_spend_pct || 0;
    const savingsPotential = analysisData?.savings_potential || 0;

    // Spend by vendor (top 10) - from real API
    const spendByVendor = (analysisData?.top_vendors || [])
        .slice(0, 10)
        .map(v => ({
            name: v.vendor_name?.length > 15 ? v.vendor_name.substring(0, 15) + '...' : v.vendor_name,
            spend: v.total_spend
        }));

    // Spend by category - from real API
    const spendByCategory = (analysisData?.top_categories || []);

    const categoryColors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

    // Monthly spend trend - from real API
    const monthlySpend = (analysisData?.monthly_trend || []);

    // Cost leakage / anomalies - from real AI analysis
    const costLeakage = (analysisData?.anomalies_detected || []).map((a, i) => ({
        id: i + 1,
        type: a.risk_level === 'High' ? 'High Risk Anomaly' : a.risk_level === 'Medium' ? 'Medium Risk' : 'Low Risk',
        vendor: a.vendor,
        amount: a.potential_savings || 0,
        description: a.issue
    }));

    // Cost saving opportunities from AI analysis
    const costSavingOps = analysisData?.cost_saving_opportunities || [];
    const strategicRecs = analysisData?.strategic_recommendations || [];

    const anomalyLeakage = costLeakage.reduce((acc, item) => acc + item.amount, 0);
    // If no statistical anomalies, fall back to Gemini's estimated_savings from opportunities
    const aiOpsLeakage = costSavingOps.reduce((acc, o) => acc + (o.estimated_savings || 0), 0);
    const totalLeakage = anomalyLeakage > 0 ? anomalyLeakage : aiOpsLeakage;

    if (isLoading || isCsvLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
                    <p className="text-gray-400">{isCsvLoading ? 'Analyzing CSV data...' : 'Running AI spend analysis...'}</p>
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
                    <p className="text-red-400 font-bold">Analysis Failed</p>
                    <p className="text-gray-400 text-sm mt-1">{error}</p>
                    <button onClick={() => fetchSpendAnalysis()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Vendor Spend Analytics</h1>
                    <p className="text-gray-400">AI-powered spend analysis • {analysisData?.total_transactions || 0} transactions analyzed</p>
                    {csvMode && csvFileName && (
                        <div className="flex items-center gap-2 mt-1">
                            <FileSpreadsheet size={14} className="text-emerald-400" />
                            <span className="text-xs text-emerald-400">CSV: {csvFileName}</span>
                        </div>
                    )}
                    {!csvMode && analysisData?.cached && <span className="text-xs text-gray-500">Cached result • </span>}
                    {!csvMode && analysisData?.generated_at && <span className="text-xs text-gray-500">Updated: {new Date(analysisData.generated_at).toLocaleTimeString()}</span>}
                </div>
                <div className="flex items-center gap-3">
                    {/* CSV Upload */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleCSVUpload}
                        className="hidden"
                    />
                    {csvMode ? (
                        <button
                            onClick={clearCSV}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 transition-colors text-sm"
                        >
                            <X size={14} />
                            Clear CSV
                        </button>
                    ) : (
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600/30 transition-colors text-sm"
                        >
                            <Upload size={14} />
                            Upload CSV
                        </button>
                    )}
                    {/* Refresh (only in live mode) */}
                    {!csvMode && (
                        <button
                            onClick={() => fetchSpendAnalysis(true)}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600/30 transition-colors text-sm"
                        >
                            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                            {isRefreshing ? 'Analyzing...' : 'Refresh AI Analysis'}
                        </button>
                    )}
                </div>
            </div>

            {/* Spend KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Total Spend</span>
                        <DollarSign size={20} className="text-emerald-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                        {formatAmount(totalSpend, { compact: true })}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-emerald-400">
                        <TrendingUp size={14} />
                        <span>{analysisData?.total_transactions || 0} transactions</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Avg Spend per Vendor</span>
                        <BarChart3 size={20} className="text-blue-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                        {formatAmount(avgSpendPerVendor, { compact: true })}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                        <span>Across {spendByVendor.length} vendors</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Top Vendor Spend</span>
                        <TrendingUp size={20} className="text-purple-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{topVendorPercentage}%</div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                        <span>Of total spend</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Savings Potential</span>
                        <TrendingDown size={20} className="text-yellow-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                        {formatAmount(savingsPotential, { compact: true })}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-yellow-400">
                        <span>AI-identified opportunities</span>
                    </div>
                </div>
            </div>

            {/* Spend Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Spend by Vendor */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-bold text-white mb-4">Spend by Vendor (Top 10)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={spendByVendor} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis type="number" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                            <YAxis type="category" dataKey="name" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} width={120} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                labelStyle={{ color: '#fff' }}
                                formatter={(value) => chartFormatter(value)}
                            />
                            <Bar dataKey="spend" fill="#3b82f6" radius={[0, 8, 8, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Spend by Category */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-bold text-white mb-4">Spend by Category</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={spendByCategory}
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {spendByCategory.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={categoryColors[index % categoryColors.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                formatter={(value) => chartFormatter(value)}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Monthly Spend Trend */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4">Monthly Spend Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={monthlySpend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="month" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                        <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                            labelStyle={{ color: '#fff' }}
                            formatter={(value) => chartFormatter(value)}
                        />
                        <Line type="monotone" dataKey="spend" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 6 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Cost Leakage Panel */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-white mb-1">AI-Detected Cost Leakage</h3>
                        <p className="text-sm text-gray-400">Anomalies identified by AI analysis</p>
                        {analysisData?.summary && <p className="text-xs text-blue-400 mt-1 max-w-lg">{analysisData.summary}</p>}
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-bold text-red-400">{formatAmount(totalLeakage, { compact: true })}</div>
                        <div className="text-xs text-gray-400">Total leakage detected</div>
                    </div>
                </div>

                <div className="space-y-3">
                    {costLeakage.map((item) => (
                        <div
                            key={item.id}
                            className="p-4 rounded-xl bg-red-500/10 border border-red-500/30"
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-red-500/20 rounded-lg">
                                        <AlertCircle size={20} className="text-red-400" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-white">{item.type}</span>
                                            <span className="text-xs text-gray-500">•</span>
                                            <span className="text-sm text-gray-400">{item.vendor}</span>
                                        </div>
                                        <p className="text-sm text-gray-300 mt-1">{item.description}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xl font-bold text-red-400">{formatAmount(item.amount)}</div>
                                    <div className="text-xs text-gray-500">Potential savings</div>
                                </div>
                            </div>
                            <div className="flex gap-2 mt-3">
                                <button className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all text-xs font-medium">
                                    View Details
                                </button>
                                <button className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500 hover:text-white transition-all text-xs font-medium">
                                    Take Action
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Cost Saving Opportunities from Gemini */}
                {costSavingOps.length > 0 && (
                    <div className="mt-4 space-y-3">
                        <h4 className="font-bold text-white text-sm uppercase tracking-wider">Cost Saving Opportunities</h4>
                        {costSavingOps.map((op, i) => (
                            <div key={i} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                                <div className="flex items-start justify-between">
                                    <p className="text-sm text-gray-300 flex-1">{op.recommendation}</p>
                                    <div className="text-right ml-4">
                                        <div className="text-sm font-bold text-emerald-400">{formatAmount(op.estimated_savings || 0)}</div>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                                            op.priority === 'High' ? 'bg-red-500/20 text-red-400' :
                                            op.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                            'bg-green-500/20 text-green-400'
                                        }`}>{op.priority}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Strategic Recommendations */}
                {strategicRecs.length > 0 && (
                    <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-blue-500/20 rounded-lg mt-0.5">
                                <DollarSign size={20} className="text-blue-400" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-white mb-2">Strategic Recommendations</h4>
                                <ul className="space-y-1">
                                    {strategicRecs.map((rec, i) => (
                                        <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                                            <span className="text-blue-400 mt-0.5">•</span>
                                            {rec}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
