import React, { useState } from 'react';
import {
    Calculator, BarChart3, GitCompare, DollarSign, Clock, AlertTriangle,
    TrendingUp, Plus, Trash2, CheckCircle, Info
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    PieChart as RechartsPie, Pie, Cell, ResponsiveContainer,
    LineChart, Line, ComposedChart, ReferenceLine
} from 'recharts';
import { useCurrency } from '../../../src/context/CurrencyContext';

function calculateTCO(params) {
    const {
        purchasePrice, lifespan, discountRate, taxRate,
        annualMaintBase, maintenanceEscalation, utilization, variableCostPerUnit,
        incidentsPerYear, hoursPerIncident, costPerHour,
        disposalCost, salvageValue, inflationRate
    } = params;
    const dr = discountRate / 100;
    const er = maintenanceEscalation / 100;
    const ir = inflationRate / 100;
    const purchaseCost = purchasePrice * (1 + taxRate / 100);
    let pvMaintenance = 0, pvVariable = 0, pvDowntime = 0;
    const yearlyData = [];
    for (let t = 1; t <= lifespan; t++) {
        const df = 1 / Math.pow(1 + dr, t);
        const maint_t = annualMaintBase * Math.pow(1 + er, t - 1) * df;
        const var_t = utilization * variableCostPerUnit * Math.pow(1 + ir, t - 1) * df;
        const down_t = incidentsPerYear * hoursPerIncident * costPerHour * df;
        pvMaintenance += maint_t; pvVariable += var_t; pvDowntime += down_t;
        yearlyData.push({
            year: `Y${t}`,
            maintenance: Math.round(maint_t), variable: Math.round(var_t), downtime: Math.round(down_t),
            cumulative: Math.round(purchaseCost + pvMaintenance + pvVariable + pvDowntime +
                (t === lifespan ? (disposalCost - salvageValue) / Math.pow(1 + dr, lifespan) : 0))
        });
    }
    const endOfLifeNPV = (disposalCost - salvageValue) / Math.pow(1 + dr, lifespan);
    const totalTCO = purchaseCost + pvMaintenance + pvVariable + pvDowntime + endOfLifeNPV;
    return {
        totalTCO: Math.round(totalTCO), purchaseCost: Math.round(purchaseCost),
        pvMaintenance: Math.round(pvMaintenance), pvVariable: Math.round(pvVariable),
        pvDowntime: Math.round(pvDowntime), endOfLifeNPV: Math.round(endOfLifeNPV),
        annualTCO: Math.round(totalTCO / lifespan),
        unitTCO: utilization > 0 ? parseFloat((totalTCO / (utilization * lifespan)).toFixed(2)) : 0,
        yearlyData
    };
}

const DEFAULT_PARAMS = {
    productName: '', purchasePrice: 100000, lifespan: 5, discountRate: 5, taxRate: 25,
    annualMaintBase: 5000, maintenanceEscalation: 3, utilization: 1000, variableCostPerUnit: 2.5,
    incidentsPerYear: 2, hoursPerIncident: 4, costPerHour: 500, depreciationPeriod: 5,
    disposalCost: 2000, salvageValue: 5000, inflationRate: 2
};
const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
const COMP_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

function FormField({ label, field, value, onChange, min = 0, step = 1, prefix = '', suffix = '' }) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-400 font-medium">{label}</label>
            <div className="relative flex items-center">
                {prefix && <span className="absolute left-3 text-gray-400 text-sm pointer-events-none">{prefix}</span>}
                <input
                    type="number" min={min} step={step} value={value}
                    onChange={e => onChange(field, parseFloat(e.target.value) || 0)}
                    className={`w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg py-2.5 text-sm text-white
                        focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors
                        ${prefix ? 'pl-7' : 'pl-3'} ${suffix ? 'pr-9' : 'pr-3'}`}
                />
                {suffix && <span className="absolute right-3 text-gray-400 text-sm pointer-events-none">{suffix}</span>}
            </div>
        </div>
    );
}

function BreakdownCard({ label, value, total, color, icon: Icon, fmt }) {
    const pct = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
    return (
        <div className="flex items-center justify-between p-3 bg-[#1a1a2e] rounded-xl border border-[#2a2a4a]">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: color + '20' }}>
                    <Icon size={16} style={{ color }} />
                </div>
                <div>
                    <p className="text-xs text-gray-400">{label}</p>
                    <p className="text-sm font-semibold text-white">{fmt(value)}</p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-xs text-gray-400">{pct}%</p>
                <div className="w-16 h-1.5 bg-[#2a2a4a] rounded-full mt-1 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                </div>
            </div>
        </div>
    );
}

function CustomTooltip({ active, payload, label, fmt }) {
    if (!active || !payload || !payload.length) return null;
    return (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-3 shadow-xl text-xs">
            <p className="text-gray-300 font-semibold mb-2">{label}</p>
            {payload.map((entry, i) => (
                <div key={i} className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className="text-gray-400">{entry.name}:</span>
                    <span className="text-white font-medium">{fmt(entry.value)}</span>
                </div>
            ))}
        </div>
    );
}

function SectionCard({ icon: Icon, title, color, children }) {
    return (
        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#2a2a4a]">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + '20' }}>
                    <Icon size={18} style={{ color }} />
                </div>
                <span className="font-semibold text-white text-sm">{title}</span>
            </div>
            <div className="px-5 pb-5 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
        </div>
    );
}

export default function VendorAnalytics() {
    const [activeTab, setActiveTab] = useState('calculator');
    const [params, setParams] = useState(DEFAULT_PARAMS);
    const [result, setResult] = useState(null);
    const [comparisonList, setComparisonList] = useState([]);
    const [productName, setProductName] = useState('');
    const [nameError, setNameError] = useState('');
    const { formatAmount, symbol, axisFormatter } = useCurrency();
    const fmt = (n) => formatAmount(n);

    const handleChange = (field, value) => setParams(prev => ({ ...prev, [field]: value }));
    const handleCalculate = () => { setResult(calculateTCO(params)); setActiveTab('results'); };

    const handleAddToComparison = () => {
        const name = productName.trim() || params.productName.trim() || ('Product ' + String.fromCharCode(65 + comparisonList.length));
        if (comparisonList.some(p => p.name.toLowerCase() === name.toLowerCase())) {
            setNameError('A product with this name already exists'); return;
        }
        setNameError('');
        setComparisonList(prev => [...prev, { name, ...result, params: { ...params } }]);
        setProductName('');
        setActiveTab('comparison');
    };

    const handleRemoveFromComparison = (name) => setComparisonList(prev => prev.filter(p => p.name !== name));
    const handleLoadParams = (item) => { setParams({ ...item.params, productName: item.name }); setResult(null); setActiveTab('calculator'); };
    const bestProduct = comparisonList.length > 0 ? comparisonList.reduce((a, b) => a.totalTCO < b.totalTCO ? a : b) : null;

    const pieData = result ? [
        { name: 'Purchase + Tax', value: result.purchaseCost },
        { name: 'Maintenance (PV)', value: result.pvMaintenance },
        { name: 'Variable Ops (PV)', value: result.pvVariable },
        { name: 'Downtime (PV)', value: result.pvDowntime },
        { name: 'End of Life (PV)', value: Math.max(0, result.endOfLifeNPV) }
    ].filter(d => d.value > 0) : [];

    const compBarData = comparisonList.map(p => ({
        name: p.name, 'Purchase + Tax': p.purchaseCost, 'Maintenance (PV)': p.pvMaintenance,
        'Variable Ops (PV)': p.pvVariable, 'Downtime (PV)': p.pvDowntime,
        'End of Life (PV)': Math.max(0, p.endOfLifeNPV)
    }));

    const trendData = result ? result.yearlyData.map((row, index, arr) => {
        const annualTotal = row.maintenance + row.variable + row.downtime
            + (index === 0 ? result.purchaseCost : 0)
            + (index === arr.length - 1 ? Math.max(0, result.endOfLifeNPV) : 0);
        const previousCumulative = index > 0 ? arr[index - 1].cumulative : 0;
        return {
            ...row,
            annualTotal: Math.round(annualTotal),
            yoyDelta: Math.round(row.cumulative - previousCumulative)
        };
    }) : [];

    const avgAnnual = result ? Math.round(result.totalTCO / params.lifespan) : 0;

    const tabs = [
        { id: 'calculator', label: 'Calculator', icon: Calculator },
        { id: 'results', label: 'Results', icon: BarChart3, disabled: !result },
        { id: 'comparison', label: comparisonList.length > 0 ? `Comparison (${comparisonList.length})` : 'Comparison', icon: GitCompare, disabled: comparisonList.length === 0 }
    ];

    return (
        <div className="h-full flex flex-col bg-[#0d0d1f] text-white">
            {/* Header */}
            <div className="px-8 pt-7 pb-4 flex items-center justify-between border-b border-[#1e1e3a] flex-shrink-0">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center"><Calculator size={20} /></div>
                        TCO Calculator
                    </h1>
                    <p className="text-sm text-gray-400 mt-1">Calculate and compare Total Cost of Ownership using NPV-discounted analysis.</p>
                </div>
                {comparisonList.length > 0 && (
                    <div className="flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 rounded-xl px-4 py-2">
                        <GitCompare size={16} className="text-blue-400" />
                        <span className="text-blue-300 text-sm font-medium">{comparisonList.length} product{comparisonList.length > 1 ? 's' : ''} in comparison</span>
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="px-8 pt-4 flex gap-1 flex-shrink-0">
                {tabs.map(tab => (
                    <button key={tab.id} onClick={() => !tab.disabled && setActiveTab(tab.id)} disabled={tab.disabled}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : tab.disabled ? 'text-gray-600 cursor-not-allowed' : 'text-gray-400 hover:text-white hover:bg-[#1a1a2e]'}`}>
                        <tab.icon size={15} />{tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-8 py-5">

                {/* CALCULATOR */}
                {activeTab === 'calculator' && (
                    <div className="max-w-4xl mx-auto space-y-4">
                        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl px-5 py-4">
                            <label className="text-xs text-gray-400 font-medium block mb-2">Product / Asset Name (optional)</label>
                            <input type="text" placeholder="e.g. Industrial Pump Model X" value={params.productName}
                                onChange={e => setParams(p => ({ ...p, productName: e.target.value }))}
                                className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg py-2.5 px-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" />
                        </div>

                        <SectionCard icon={DollarSign} title="Basic Parameters" color="#3b82f6">
                            <FormField label="Purchase Price (USD)" field="purchasePrice" value={params.purchasePrice} onChange={handleChange} prefix="$" step={1000} />
                            <FormField label="Lifespan (Years)" field="lifespan" value={params.lifespan} onChange={handleChange} min={1} step={1} />
                            <FormField label="Discount Rate (%)" field="discountRate" value={params.discountRate} onChange={handleChange} step={0.5} suffix="%" />
                            <FormField label="Tax Rate (%)" field="taxRate" value={params.taxRate} onChange={handleChange} step={0.5} suffix="%" />
                        </SectionCard>

                        <SectionCard icon={Clock} title="Maintenance and Operations" color="#10b981">
                            <FormField label="Annual Maintenance Base (USD)" field="annualMaintBase" value={params.annualMaintBase} onChange={handleChange} prefix="$" step={500} />
                            <FormField label="Maintenance Escalation Rate (%)" field="maintenanceEscalation" value={params.maintenanceEscalation} onChange={handleChange} step={0.5} suffix="%" />
                            <FormField label="Utilization (Units per Year)" field="utilization" value={params.utilization} onChange={handleChange} step={100} />
                            <FormField label="Variable Cost per Unit (USD)" field="variableCostPerUnit" value={params.variableCostPerUnit} onChange={handleChange} prefix="$" step={0.1} />
                        </SectionCard>

                        <SectionCard icon={AlertTriangle} title="Downtime and Risk" color="#f59e0b">
                            <FormField label="Incidents per Year" field="incidentsPerYear" value={params.incidentsPerYear} onChange={handleChange} step={1} />
                            <FormField label="Hours per Incident" field="hoursPerIncident" value={params.hoursPerIncident} onChange={handleChange} step={1} />
                            <FormField label="Cost per Hour (USD)" field="costPerHour" value={params.costPerHour} onChange={handleChange} prefix="$" step={50} />
                            <FormField label="Depreciation Period (Years)" field="depreciationPeriod" value={params.depreciationPeriod} onChange={handleChange} min={1} step={1} />
                        </SectionCard>

                        <SectionCard icon={TrendingUp} title="End of Life" color="#8b5cf6">
                            <FormField label="Disposal Cost (USD)" field="disposalCost" value={params.disposalCost} onChange={handleChange} prefix="$" step={100} />
                            <FormField label="Salvage Value (USD)" field="salvageValue" value={params.salvageValue} onChange={handleChange} prefix="$" step={100} />
                            <FormField label="Inflation Rate (%)" field="inflationRate" value={params.inflationRate} onChange={handleChange} step={0.5} suffix="%" />
                        </SectionCard>

                        <div className="flex items-start gap-3 bg-blue-600/10 border border-blue-500/20 rounded-xl px-4 py-3">
                            <Info size={16} className="text-blue-400 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-gray-400 leading-relaxed">
                                All future costs are discounted to <strong className="text-gray-200">Net Present Value (NPV)</strong> using the discount rate.
                                Maintenance escalates annually. Variable costs adjust for inflation. End-of-life net cost is discounted to year {params.lifespan}.
                            </p>
                        </div>

                        <button onClick={handleCalculate}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl text-base transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-3">
                            <Calculator size={20} /> Calculate TCO
                        </button>
                    </div>
                )}

                {/* RESULTS */}
                {activeTab === 'results' && result && (
                    <div className="max-w-5xl mx-auto space-y-5">
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { label: 'Total TCO (NPV)', value: fmt(result.totalTCO), color: '#3b82f6', icon: Calculator },
                                { label: 'Annual TCO', value: fmt(result.annualTCO), color: '#10b981', icon: TrendingUp },
                                { label: 'Cost per Unit', value: `${symbol}${result.unitTCO}`, color: '#f59e0b', icon: DollarSign }
                            ].map(kpi => (
                                <div key={kpi.label} className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-5 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: kpi.color + '20' }}>
                                        <kpi.icon size={22} style={{ color: kpi.color }} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 mb-1">{kpi.label}</p>
                                        <p className="text-xl font-bold text-white">{kpi.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-5 gap-2">
                            {[
                                { label: 'Purchase + Tax', value: result.purchaseCost, color: PIE_COLORS[0], icon: DollarSign },
                                { label: 'Maintenance (PV)', value: result.pvMaintenance, color: PIE_COLORS[1], icon: Clock },
                                { label: 'Variable Ops (PV)', value: result.pvVariable, color: PIE_COLORS[2], icon: TrendingUp },
                                { label: 'Downtime (PV)', value: result.pvDowntime, color: PIE_COLORS[3], icon: AlertTriangle },
                                { label: 'End of Life (PV)', value: result.endOfLifeNPV, color: PIE_COLORS[4], icon: BarChart3 }
                            ].map(item => <BreakdownCard key={item.label} {...item} total={result.totalTCO} fmt={fmt} />)}
                        </div>

                        <div className="grid grid-cols-2 gap-5">
                            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-5">
                                <h3 className="text-sm font-semibold text-white mb-4">Cost Distribution</h3>
                                <ResponsiveContainer width="100%" height={240}>
                                    <RechartsPie>
                                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                                            outerRadius={90} innerRadius={50} paddingAngle={3}
                                            label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                            {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                                        </Pie>
                                        <Tooltip formatter={v => fmt(v)} contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: '12px', color: '#fff' }} />
                                        <Legend wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
                                    </RechartsPie>
                                </ResponsiveContainer>
                            </div>
                            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-5">
                                <h3 className="text-sm font-semibold text-white mb-4">Component Breakdown</h3>
                                <ResponsiveContainer width="100%" height={240}>
                                    <BarChart data={[{
                                        name: params.productName || 'Product',
                                        Purchase: result.purchaseCost, Maintenance: result.pvMaintenance,
                                        Variable: result.pvVariable, Downtime: result.pvDowntime,
                                        'End of Life': Math.max(0, result.endOfLifeNPV)
                                    }]} layout="vertical" margin={{ left: 10, right: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
                                        <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={v => axisFormatter(v)} />
                                        <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} width={80} />
                                        <Tooltip content={<CustomTooltip fmt={fmt} />} />
                                        <Legend wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
                                        {['Purchase', 'Maintenance', 'Variable', 'Downtime', 'End of Life'].map((key, i) => (
                                            <Bar key={key} dataKey={key} stackId="a" fill={PIE_COLORS[i]} radius={i === 4 ? [0, 4, 4, 0] : 0} />
                                        ))}
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-5">
                            <h3 className="text-sm font-semibold text-white mb-1">Cumulative and Annual TCO Trend</h3>
                            <p className="text-xs text-gray-400 mb-4">Shows yearly discounted cash impact and running cumulative TCO.</p>
                            <ResponsiveContainer width="100%" height={240}>
                                <ComposedChart data={trendData} margin={{ right: 20, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
                                    <XAxis dataKey="year" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                                    <YAxis yAxisId="left" tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={v => axisFormatter(v)} />
                                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={v => axisFormatter(v)} />
                                    <Tooltip content={<CustomTooltip fmt={fmt} />} />
                                    <Legend wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
                                    <ReferenceLine yAxisId="left" y={avgAnnual} stroke="#6b7280" strokeDasharray="4 4" ifOverflow="extendDomain" label={{ value: 'Avg Annual', fill: '#9ca3af', fontSize: 10 }} />
                                    <Bar yAxisId="left" dataKey="annualTotal" name="Annual Total (PV)" fill="#14b8a6" radius={[4, 4, 0, 0]} maxBarSize={28} />
                                    <Line yAxisId="right" type="monotone" dataKey="cumulative" name="Cumulative TCO" stroke="#3b82f6" strokeWidth={2.5} dot={{ fill: '#3b82f6', r: 3 }} activeDot={{ r: 5 }} />
                                    <Line yAxisId="left" type="monotone" dataKey="yoyDelta" name="YoY Delta" stroke="#f59e0b" strokeWidth={2} dot={false} strokeDasharray="6 4" />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-5">
                            <h3 className="text-sm font-semibold text-white mb-4">Annual Cost Breakdown (Discounted)</h3>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={result.yearlyData} margin={{ right: 20, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
                                    <XAxis dataKey="year" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                                    <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={v => axisFormatter(v)} />
                                    <Tooltip content={<CustomTooltip fmt={fmt} />} />
                                    <Legend wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
                                    <Bar dataKey="maintenance" name="Maintenance" stackId="a" fill={PIE_COLORS[1]} />
                                    <Bar dataKey="variable" name="Variable" stackId="a" fill={PIE_COLORS[2]} />
                                    <Bar dataKey="downtime" name="Downtime" stackId="a" fill={PIE_COLORS[3]} radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-5">
                            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                                <GitCompare size={16} className="text-blue-400" /> Add to Comparison
                            </h3>
                            <div className="flex gap-3">
                                <div className="flex-1">
                                    <input type="text" placeholder={params.productName || 'Enter product name...'}
                                        value={productName} onChange={e => { setProductName(e.target.value); setNameError(''); }}
                                        onKeyDown={e => e.key === 'Enter' && handleAddToComparison()}
                                        className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl py-2.5 px-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" />
                                    {nameError && <p className="text-xs text-red-400 mt-1">{nameError}</p>}
                                </div>
                                <button onClick={handleAddToComparison}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition-all">
                                    <Plus size={16} /> Add
                                </button>
                                <button onClick={() => { setActiveTab('calculator'); setResult(null); setParams(DEFAULT_PARAMS); }}
                                    className="px-5 py-2.5 border border-[#2a2a4a] hover:border-blue-500/50 text-gray-300 hover:text-white rounded-xl text-sm font-medium transition-all">
                                    New Calculation
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* COMPARISON */}
                {activeTab === 'comparison' && comparisonList.length > 0 && (
                    <div className="max-w-5xl mx-auto space-y-5">
                        {bestProduct && (
                            <div className="flex items-center gap-3 bg-green-600/15 border border-green-500/30 rounded-2xl px-5 py-3.5">
                                <CheckCircle size={20} className="text-green-400 flex-shrink-0" />
                                <span className="text-green-300 font-semibold text-sm">Best Value: {bestProduct.name}</span>
                                <span className="text-gray-400 text-sm ml-1">Lowest TCO at {fmt(bestProduct.totalTCO)}</span>
                            </div>
                        )}

                        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-5">
                            <h3 className="text-sm font-semibold text-white mb-4">Total TCO Comparison</h3>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={comparisonList.map(p => ({ name: p.name, 'Total TCO': p.totalTCO }))} margin={{ left: 10, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
                                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                    <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={v => axisFormatter(v)} />
                                    <Tooltip content={<CustomTooltip fmt={fmt} />} />
                                    <Bar dataKey="Total TCO" radius={[6, 6, 0, 0]}>
                                        {comparisonList.map((p, i) => (
                                            <Cell key={i} fill={COMP_COLORS[i % COMP_COLORS.length]} opacity={bestProduct && p.name === bestProduct.name ? 1 : 0.7} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-5">
                            <h3 className="text-sm font-semibold text-white mb-4">Cost Component Breakdown</h3>
                            <ResponsiveContainer width="100%" height={280}>
                                <BarChart data={compBarData} margin={{ left: 10, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
                                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                    <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={v => axisFormatter(v)} />
                                    <Tooltip content={<CustomTooltip fmt={fmt} />} />
                                    <Legend wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
                                    {['Purchase + Tax', 'Maintenance (PV)', 'Variable Ops (PV)', 'Downtime (PV)', 'End of Life (PV)'].map((key, i) => (
                                        <Bar key={key} dataKey={key} stackId="a" fill={PIE_COLORS[i]} radius={i === 4 ? [4, 4, 0, 0] : 0} />
                                    ))}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-[#2a2a4a]">
                                <h3 className="text-sm font-semibold text-white">Detailed Comparison Table</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-[#2a2a4a]">
                                            <th className="text-left px-5 py-3 text-gray-400 font-medium text-xs">Metric</th>
                                            {comparisonList.map((p, i) => (
                                                <th key={p.name} className="text-right px-4 py-3 text-xs font-medium" style={{ color: COMP_COLORS[i % COMP_COLORS.length] }}>
                                                    {p.name}{bestProduct && p.name === bestProduct.name && <span className="ml-1 text-green-400"> ★</span>}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            { key: 'totalTCO', label: 'Total TCO (NPV)', bold: true },
                                            { key: 'annualTCO', label: 'Annual TCO' },
                                            { key: 'unitTCO', label: 'Cost per Unit', unit: true },
                                            { key: 'purchaseCost', label: 'Purchase + Tax' },
                                            { key: 'pvMaintenance', label: 'Maintenance PV' },
                                            { key: 'pvVariable', label: 'Variable Ops PV' },
                                            { key: 'pvDowntime', label: 'Downtime PV' },
                                            { key: 'endOfLifeNPV', label: 'End of Life PV' }
                                        ].map(row => {
                                            const values = comparisonList.map(p => p[row.key]);
                                            const minVal = Math.min(...values);
                                            return (
                                                <tr key={row.key} className="border-b border-[#1a1a3a] hover:bg-[#1a1a2e] transition-colors">
                                                    <td className={`px-5 py-3 text-xs ${row.bold ? 'font-semibold text-white' : 'text-gray-400'}`}>{row.label}</td>
                                                    {comparisonList.map(p => {
                                                        const v = p[row.key];
                                                        const isBest = v === minVal;
                                                        return (
                                                            <td key={p.name} className={`px-4 py-3 text-right text-xs ${row.bold ? 'font-bold' : 'font-medium'} ${isBest ? 'text-green-400' : 'text-gray-300'}`}>
                                                                {row.unit ? `${symbol}${v}` : fmt(v)}
                                                                {isBest && values.filter(x => x === minVal).length < values.length && <span className="ml-1">▼</span>}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {comparisonList.map((item, i) => (
                                <div key={item.name} className={`bg-[#12122a] border rounded-2xl p-4 ${bestProduct && item.name === bestProduct.name ? 'border-green-500/40' : 'border-[#2a2a4a]'}`}>
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COMP_COLORS[i % COMP_COLORS.length] }} />
                                            <span className="font-semibold text-white text-sm">{item.name}</span>
                                        </div>
                                        <div className="flex gap-3">
                                            <button onClick={() => handleLoadParams(item)} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">Edit</button>
                                            <button onClick={() => handleRemoveFromComparison(item.name)} className="text-gray-500 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                                        </div>
                                    </div>
                                    <p className="text-2xl font-bold text-white mb-1">{fmt(item.totalTCO)}</p>
                                    <p className="text-xs text-gray-400 mb-3">Total TCO over {item.params.lifespan} years</p>
                                    <div className="space-y-1.5 text-xs">
                                        {[['Annual TCO', fmt(item.annualTCO)], ['Cost/Unit', `${symbol}${item.unitTCO}`], ['Purchase + Tax', fmt(item.purchaseCost)]].map(([k, v]) => (
                                            <div key={k} className="flex justify-between text-gray-400"><span>{k}</span><span className="text-gray-200">{v}</span></div>
                                        ))}
                                    </div>
                                    {bestProduct && item.name === bestProduct.name ? (
                                        <div className="mt-3 flex items-center gap-1.5 bg-green-600/15 rounded-lg px-2.5 py-1.5">
                                            <CheckCircle size={12} className="text-green-400" /><span className="text-xs text-green-300 font-medium">Best Value</span>
                                        </div>
                                    ) : bestProduct ? (
                                        <p className="mt-3 text-xs text-gray-500">+{fmt(item.totalTCO - bestProduct.totalTCO)} vs best</p>
                                    ) : null}
                                </div>
                            ))}
                            <button onClick={() => { setParams(DEFAULT_PARAMS); setResult(null); setActiveTab('calculator'); }}
                                className="bg-[#12122a] border border-dashed border-[#2a2a4a] hover:border-blue-500/50 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 text-gray-500 hover:text-blue-400 transition-all min-h-[180px]">
                                <Plus size={28} /><span className="text-sm font-medium">Add Another Product</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
