import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    FileText, Download, Filter, BarChart2, PieChart, TrendingUp,
    Users, Building2, FileCheck, FileSignature, Receipt, AlertTriangle,
    RefreshCw, CheckCircle, Eye
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, PieChart as RechartsPie, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area
} from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import apiClient from '../../../src/services/apiClient';
import { useCurrency } from '../../../src/context/CurrencyContext';

const CATEGORY_COLORS = ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#22C55E'];

const reportTemplates = [
    { id: 1, name: 'Procurement Summary', description: 'Overview of RFQs, POs, contracts and invoices', icon: FileText, category: 'Summary' },
    { id: 2, name: 'Vendor Performance', description: 'Top vendors by spend and execution quality', icon: Building2, category: 'Vendor' },
    { id: 3, name: 'Spend Analysis', description: 'Department-wise spend and trend analysis', icon: PieChart, category: 'Financial' },
    { id: 4, name: 'RFQ Analytics', description: 'RFQ trend and operational volume', icon: FileCheck, category: 'RFQ' },
    { id: 5, name: 'Contract Compliance', description: 'Contract status and approval posture', icon: FileSignature, category: 'Contract' },
    { id: 6, name: 'Invoice Matching', description: 'Invoice throughput and match quality', icon: Receipt, category: 'Invoice' },
    { id: 7, name: 'Risk Assessment', description: 'Vendor risk distribution and warning scan', icon: AlertTriangle, category: 'Risk' },
    { id: 8, name: 'User Activity', description: 'System activity and audit footprint', icon: Users, category: 'System' },
];

const normalizeArray = (payload, key) => {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload[key])) return payload[key];
    return [];
};

const toAmount = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
};

const toDate = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
};

const getStartDateByRange = (range) => {
    const now = new Date();
    const start = new Date(now);
    if (range === 'last7') start.setDate(now.getDate() - 7);
    else if (range === 'last30') start.setDate(now.getDate() - 30);
    else if (range === 'last90') start.setDate(now.getDate() - 90);
    else if (range === 'thisYear') return new Date(now.getFullYear(), 0, 1);
    else return null;
    return start;
};

const isWithinRange = (dateValue, range) => {
    if (!dateValue) return true;
    const start = getStartDateByRange(range);
    const date = toDate(dateValue);
    if (!date || !start) return true;
    return date >= start;
};

const monthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

const buildMonthBuckets = (count) => {
    const now = new Date();
    const items = [];
    for (let i = count - 1; i >= 0; i -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        items.push({
            key: monthKey(d),
            month: d.toLocaleString('en-US', { month: 'short' }),
            rfqs: 0,
            pos: 0,
            contracts: 0,
            invoices: 0,
        });
    }
    return items;
};

export default function AdminReports() {
    const { formatAmount } = useCurrency();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedDateRange, setSelectedDateRange] = useState('last30');
    const [isGenerating, setIsGenerating] = useState(false);
    const [selectedReport, setSelectedReport] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [rfqs, setRfqs] = useState([]);
    const [pos, setPos] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [vendorMaster, setVendorMaster] = useState([]);

    const [customType, setCustomType] = useState('vendors');
    const [customFormat, setCustomFormat] = useState('csv');

    const fetchReportsData = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const responses = await Promise.allSettled([
                apiClient.get('/rfqs'),
                apiClient.get('/pos?limit=500'),
                apiClient.get('/contracts'),
                apiClient.get('/vendor-invoices/admin/all'),
                apiClient.get('/admin/vendor-master'),
            ]);

            const [rfqRes, poRes, contractRes, invoiceRes, vendorRes] = responses;

            if (rfqRes.status === 'fulfilled') setRfqs(normalizeArray(rfqRes.value.data, 'rfqs'));
            if (poRes.status === 'fulfilled') setPos(normalizeArray(poRes.value.data, 'pos'));
            if (contractRes.status === 'fulfilled') setContracts(normalizeArray(contractRes.value.data, 'contracts'));
            if (invoiceRes.status === 'fulfilled') setInvoices(normalizeArray(invoiceRes.value.data, 'invoices'));
            if (vendorRes.status === 'fulfilled') setVendorMaster(normalizeArray(vendorRes.value.data, 'vendors'));

            const failedCount = responses.filter((r) => r.status === 'rejected').length;
            if (failedCount > 0) setError(`${failedCount} report sources failed to load. Showing available data.`);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load report data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReportsData();
    }, [fetchReportsData]);

    const filteredData = useMemo(() => {
        const rfqFiltered = rfqs.filter((r) => isWithinRange(r.created_at || r.createdAt || r.due_date, selectedDateRange));
        const poFiltered = pos.filter((p) => isWithinRange(p.created_at || p.updated_at, selectedDateRange));
        const contractFiltered = contracts.filter((c) => isWithinRange(c.created_at || c.start_date || c.startDate, selectedDateRange));
        const invoiceFiltered = invoices.filter((i) => isWithinRange(i.submission_date || i.invoice_date || i.created_at, selectedDateRange));
        return { rfqFiltered, poFiltered, contractFiltered, invoiceFiltered };
    }, [rfqs, pos, contracts, invoices, selectedDateRange]);

    const dashboardMetrics = useMemo(() => {
        const { rfqFiltered, poFiltered, contractFiltered, invoiceFiltered } = filteredData;
        const approvedPOs = poFiltered.filter((p) => ['approved', 'completed', 'delivered'].includes(String(p.status || '').toLowerCase()));
        const totalSpend = approvedPOs.reduce((sum, p) => sum + toAmount(p.total_amount || p.totalAmount), 0);
        const activeContracts = contractFiltered.filter((c) => String(c.status || '').toLowerCase() === 'active').length;
        const invoicesMatched = invoiceFiltered.filter((i) => ['approved', 'matched', 'paid'].includes(String(i.match_status || i.status || '').toLowerCase())).length;
        const avgMatchRate = invoiceFiltered.length ? Math.round((invoicesMatched / invoiceFiltered.length) * 1000) / 10 : 0;
        return { totalRfqs: rfqFiltered.length, activeContracts, totalSpend, avgMatchRate };
    }, [filteredData]);

    const procurementTrendData = useMemo(() => {
        const buckets = buildMonthBuckets(6);
        const map = new Map(buckets.map((b) => [b.key, b]));

        const bump = (items, dateAccessor, key) => {
            items.forEach((item) => {
                const date = toDate(dateAccessor(item));
                if (!date) return;
                const k = monthKey(date);
                const target = map.get(k);
                if (target) target[key] += 1;
            });
        };

        const { rfqFiltered, poFiltered, contractFiltered, invoiceFiltered } = filteredData;
        bump(rfqFiltered, (r) => r.created_at || r.createdAt || r.due_date, 'rfqs');
        bump(poFiltered, (p) => p.created_at || p.updated_at, 'pos');
        bump(contractFiltered, (c) => c.created_at || c.start_date || c.startDate, 'contracts');
        bump(invoiceFiltered, (i) => i.submission_date || i.invoice_date || i.created_at, 'invoices');

        return buckets;
    }, [filteredData]);

    const spendByCategory = useMemo(() => {
        const buckets = {};
        filteredData.poFiltered
            .filter((p) => ['approved', 'completed', 'delivered'].includes(String(p.status || '').toLowerCase()))
            .forEach((p) => {
                const category = p.department || 'General';
                buckets[category] = (buckets[category] || 0) + toAmount(p.total_amount || p.totalAmount);
            });

        return Object.entries(buckets)
            .map(([name, value], index) => ({ name, value, color: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 7);
    }, [filteredData.poFiltered]);

    const vendorPerformanceData = useMemo(() => {
        return vendorMaster
            .map((v) => {
                const totalPos = Number(v.total_pos || 0);
                const approvedPos = Number(v.approved_pos || 0);
                const deliveryRate = totalPos > 0 ? Math.round((approvedPos / totalPos) * 100) : 0;
                return {
                    name: v.name || v.company_name || `Vendor ${v.id}`,
                    score: Number(v.performance_index || 0),
                    deliveryRate,
                    qualityScore: Number(v.reliability || 0),
                    responseTime: Number(v.rating || 0) > 0 ? Number((6 - Math.min(5, Number(v.rating || 0))).toFixed(1)) : 0,
                    totalSpend: toAmount(v.total_spend),
                };
            })
            .sort((a, b) => b.totalSpend - a.totalSpend)
            .slice(0, 6);
    }, [vendorMaster]);

    const getExportRows = useCallback(() => {
        return vendorPerformanceData.map((vendor) => ({
            Vendor: vendor.name,
            Score: vendor.score,
            DeliveryRate: `${vendor.deliveryRate}%`,
            Reliability: vendor.qualityScore,
            AvgResponseTimeDays: vendor.responseTime,
            TotalSpend: vendor.totalSpend,
        }));
    }, [vendorPerformanceData]);

    const exportAsExcel = useCallback((rows, sheetName = 'Report') => {
        const worksheet = XLSX.utils.json_to_sheet(rows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        XLSX.writeFile(workbook, `procuresense-report-${Date.now()}.xlsx`);
    }, []);

    const exportAsPdf = useCallback((rows) => {
        const doc = new jsPDF({ orientation: 'landscape' });
        doc.setFillColor(27, 32, 44);
        doc.rect(0, 0, 297, 20, 'F');
        doc.setFillColor(99, 102, 241);
        doc.circle(13, 10, 5, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.text('PS', 10.8, 11.3);
        doc.setFontSize(14);
        doc.text('ProcureSense AI - Management Report', 22, 12);
        doc.setFontSize(10);
        doc.text(`Date of Export: ${new Date().toLocaleString()}`, 210, 12, { align: 'right' });

        const headers = rows.length ? Object.keys(rows[0]) : ['Message'];
        const body = rows.length ? rows.map((r) => headers.map((h) => r[h])) : [['No data available for selected filters']];

        autoTable(doc, { startY: 30, head: [headers], body, styles: { fontSize: 9 }, headStyles: { fillColor: [79, 70, 229] } });
        doc.setTextColor(120, 120, 120);
        doc.setFontSize(10);
        doc.text('Generated by AI Procurement System', 148.5, 200, { align: 'center' });
        doc.save(`procuresense-report-${Date.now()}.pdf`);
    }, []);

    const handleExport = useCallback((format, rows, sheetName) => {
        setIsGenerating(true);
        try {
            const safeRows = rows && rows.length ? rows : getExportRows();
            if (format === 'xlsx' || format === 'excel') {
                exportAsExcel(safeRows, sheetName || 'Admin Report');
            } else if (format === 'pdf') {
                exportAsPdf(safeRows);
            } else {
                if (!safeRows.length) return;
                const csvLines = [Object.keys(safeRows[0]).join(','), ...safeRows.map((r) => Object.values(r).join(','))];
                const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.setAttribute('download', `procuresense-report-${Date.now()}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        } finally {
            setIsGenerating(false);
        }
    }, [exportAsExcel, exportAsPdf, getExportRows]);

    const handleGenerateReport = (report) => {
        setSelectedReport(report.name);
        handleExport('pdf', getExportRows(), report.name);
    };

    const exportCards = useMemo(() => ([
        { title: 'All RFQs', desc: 'Export all RFQ records', count: `${filteredData.rfqFiltered.length} records`, rows: filteredData.rfqFiltered },
        { title: 'All Contracts', desc: 'Export contract details and terms', count: `${filteredData.contractFiltered.length} records`, rows: filteredData.contractFiltered },
        { title: 'All Invoices', desc: 'Export invoice and payment data', count: `${filteredData.invoiceFiltered.length} records`, rows: filteredData.invoiceFiltered },
        { title: 'Vendor Directory', desc: 'Export vendor master metrics', count: `${vendorMaster.length} vendors`, rows: vendorMaster },
    ]), [filteredData, vendorMaster]);

    const customRows = useMemo(() => {
        if (customType === 'rfqs') return filteredData.rfqFiltered;
        if (customType === 'contracts') return filteredData.contractFiltered;
        if (customType === 'invoices') return filteredData.invoiceFiltered;
        return vendorMaster;
    }, [customType, filteredData, vendorMaster]);

    const renderDashboard = () => (
        <div className="space-y-6">
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4"><div className="flex items-center justify-between"><div><p className="text-gray-400 text-sm">Total RFQs</p><p className="text-2xl font-bold text-white">{dashboardMetrics.totalRfqs}</p></div><div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center"><FileCheck size={20} className="text-blue-400" /></div></div></div>
                <div className="glass-card p-4"><div className="flex items-center justify-between"><div><p className="text-gray-400 text-sm">Active Contracts</p><p className="text-2xl font-bold text-white">{dashboardMetrics.activeContracts}</p></div><div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center"><FileSignature size={20} className="text-purple-400" /></div></div></div>
                <div className="glass-card p-4"><div className="flex items-center justify-between"><div><p className="text-gray-400 text-sm">Total Spend</p><p className="text-2xl font-bold text-white">{formatAmount(dashboardMetrics.totalSpend, { compact: true })}</p></div><div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center"><TrendingUp size={20} className="text-green-400" /></div></div></div>
                <div className="glass-card p-4"><div className="flex items-center justify-between"><div><p className="text-gray-400 text-sm">Avg Match Rate</p><p className="text-2xl font-bold text-white">{dashboardMetrics.avgMatchRate}%</p></div><div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center"><CheckCircle size={20} className="text-cyan-400" /></div></div></div>
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Procurement Trends</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <AreaChart data={procurementTrendData}>
                            <defs>
                                <linearGradient id="colorRfqs" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} /><stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} /></linearGradient>
                                <linearGradient id="colorPos" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} /><stop offset="95%" stopColor="#06B6D4" stopOpacity={0} /></linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="month" stroke="#666" />
                            <YAxis stroke="#666" />
                            <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} labelStyle={{ color: '#fff' }} />
                            <Legend />
                            <Area type="monotone" dataKey="rfqs" name="RFQs" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorRfqs)" />
                            <Area type="monotone" dataKey="pos" name="POs" stroke="#06B6D4" fillOpacity={1} fill="url(#colorPos)" />
                            <Area type="monotone" dataKey="contracts" name="Contracts" stroke="#10B981" fillOpacity={0.2} fill="#10B981" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Spend by Department</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <RechartsPie>
                            <Pie data={spendByCategory} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                {spendByCategory.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} formatter={(value) => [formatAmount(Number(value)), 'Spend']} />
                            <Legend />
                        </RechartsPie>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Top Vendor Performance</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vendorPerformanceData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis type="number" domain={[0, 100]} stroke="#666" />
                        <YAxis type="category" dataKey="name" stroke="#666" width={140} />
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                        <Legend />
                        <Bar dataKey="score" name="Performance" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="deliveryRate" name="Delivery Rate" fill="#06B6D4" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="qualityScore" name="Reliability" fill="#10B981" radius={[0, 4, 4, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );

    const renderTemplates = () => (
        <div className="space-y-6">
            {selectedReport && <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-300 text-sm">Last generated: {selectedReport}</div>}
            <div className="grid grid-cols-2 gap-4">
                {reportTemplates.map((report) => (
                    <div key={report.id} className="glass-card p-6 hover:bg-white/5 transition-colors cursor-pointer">
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center"><report.icon size={24} className="text-white" /></div>
                                <div>
                                    <h3 className="text-white font-semibold">{report.name}</h3>
                                    <p className="text-gray-400 text-sm mt-1">{report.description}</p>
                                    <span className="inline-block mt-2 px-2 py-1 bg-white/10 rounded-lg text-xs text-gray-300">{report.category}</span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <button onClick={() => handleGenerateReport(report)} className="btn-primary text-sm py-2 px-4 flex items-center gap-2">{isGenerating ? <RefreshCw size={14} className="animate-spin" /> : <FileText size={14} />}Generate</button>
                                <button onClick={() => handleExport('csv', getExportRows(), report.name)} className="btn-secondary text-sm py-2 px-4 flex items-center gap-2"><Eye size={14} /> Preview Data (CSV)</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderExports = () => (
        <div className="space-y-6">
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Export Data</h3>
                <p className="text-gray-400 mb-6">Export real module datasets for compliance, review, and audits.</p>
                <div className="grid grid-cols-2 gap-4">
                    {exportCards.map((item) => (
                        <div key={item.title} className="p-4 bg-white/5 rounded-xl border border-white/10">
                            <h4 className="text-white font-medium">{item.title}</h4>
                            <p className="text-gray-500 text-sm mt-1">{item.desc}</p>
                            <p className="text-gray-400 text-xs mt-2">{item.count}</p>
                            <div className="flex gap-2 mt-4">
                                <button onClick={() => handleExport('csv', item.rows, item.title)} className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-colors">CSV</button>
                                <button onClick={() => handleExport('xlsx', item.rows, item.title)} className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-colors">Excel</button>
                                <button onClick={() => handleExport('pdf', item.rows, item.title)} className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-colors">PDF</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Custom Export</h3>
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Data Type</label>
                        <select value={customType} onChange={(e) => setCustomType(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                            <option value="rfqs">RFQs</option>
                            <option value="contracts">Contracts</option>
                            <option value="invoices">Invoices</option>
                            <option value="vendors">Vendors</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Format</label>
                        <select value={customFormat} onChange={(e) => setCustomFormat(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                            <option value="csv">CSV</option>
                            <option value="xlsx">Excel (XLSX)</option>
                            <option value="pdf">PDF</option>
                        </select>
                    </div>
                </div>
                <div className="mt-4">
                    <button onClick={() => handleExport(customFormat, customRows, customType)} className="btn-primary flex items-center gap-2"><Download size={16} /> Generate Custom Export</button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Reports & Analytics</h1>
                    <p className="text-gray-400">Live procurement reporting using RFQ, PO, contract, invoice and vendor-master data.</p>
                </div>
                <div className="flex items-center gap-3">
                    <select value={selectedDateRange} onChange={(e) => setSelectedDateRange(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                        <option value="last7">Last 7 days</option>
                        <option value="last30">Last 30 days</option>
                        <option value="last90">Last 90 days</option>
                        <option value="thisYear">This Year</option>
                    </select>
                    <button className="btn-primary flex items-center gap-2" onClick={fetchReportsData}><RefreshCw size={16} /> Refresh</button>
                    <button className="btn-primary flex items-center gap-2" onClick={() => handleExport('xlsx', getExportRows(), 'All')}><Download size={16} /> Export All</button>
                </div>
            </div>

            {error && <div className="glass-card p-4 border border-yellow-500/40 bg-yellow-500/10 text-yellow-200 text-sm">{error}</div>}

            <div className="glass-card p-2">
                <div className="flex gap-2">
                    <button onClick={() => setActiveTab('dashboard')} className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><BarChart2 size={18} /> Dashboard</button>
                    <button onClick={() => setActiveTab('templates')} className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'templates' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><FileText size={18} /> Report Templates</button>
                    <button onClick={() => setActiveTab('exports')} className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'exports' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Download size={18} /> Exports</button>
                </div>
            </div>

            {loading ? (
                <div className="glass-card p-8 text-center text-gray-300"><RefreshCw size={18} className="inline-block mr-2 animate-spin" /> Loading live report data...</div>
            ) : (
                <>
                    {activeTab === 'dashboard' && renderDashboard()}
                    {activeTab === 'templates' && renderTemplates()}
                    {activeTab === 'exports' && renderExports()}
                </>
            )}
        </div>
    );
}
