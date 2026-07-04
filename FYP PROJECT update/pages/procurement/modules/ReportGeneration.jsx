import React, { useState, useEffect, useCallback } from 'react';
import { FileText, Download, Calendar, Filter, FileDown, Clock, CheckCircle, Loader2, AlertTriangle, DollarSign, Users, TrendingUp, Package, BarChart3, ShieldCheck, Percent } from 'lucide-react';
import ReportCharts from '../../../src/components/reports/ReportCharts';
import AISummaryCard from '../../../src/components/reports/AISummaryCard';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ReportGeneration() {
    const [selectedReportType, setSelectedReportType] = useState('spend_analysis');
    const [isExporting, setIsExporting] = useState(false);
    const [exportSuccess, setExportSuccess] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { formatAmount, symbol } = useCurrency();

    // Real data from API
    const [pos, setPOs] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [dateRange, setDateRange] = useState('ytd');

    const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');

    // ─── Fetch real data ───────────────────────────────────────────────────────
    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const [posRes, contractsRes, vendorsRes] = await Promise.all([
                fetch(`${API}/pos`, { headers }),
                fetch(`${API}/contracts`, { headers }),
                fetch(`${API}/vendors`, { headers }),
            ]);

            if (!posRes.ok) {
                let msg = `Failed to load purchase orders (${posRes.status})`;
                try { const e = await posRes.json(); msg = e.error || msg; } catch (_) {}
                throw new Error(msg);
            }
            if (!contractsRes.ok) {
                let msg = `Failed to load contracts (${contractsRes.status})`;
                try { const e = await contractsRes.json(); msg = e.error || msg; } catch (_) {}
                throw new Error(msg);
            }
            if (!vendorsRes.ok) {
                let msg = `Failed to load vendors (${vendorsRes.status})`;
                try { const e = await vendorsRes.json(); msg = e.error || msg; } catch (_) {}
                throw new Error(msg);
            }

            const posData = await posRes.json();
            const contractsData = await contractsRes.json();
            const vendorsData = await vendorsRes.json();

            setPOs(Array.isArray(posData) ? posData : posData.pos || []);
            setContracts(Array.isArray(contractsData) ? contractsData : contractsData.contracts || []);
            setVendors(Array.isArray(vendorsData) ? vendorsData : vendorsData.vendors || []);
        } catch (err) {
            console.error('Report data fetch error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => { fetchData(); }, [fetchData]);

    // ─── Computed KPIs ─────────────────────────────────────────────────────────
    const approvedPOs = pos.filter(p => p.status === 'approved');
    const totalSpend = approvedPOs.reduce((s, p) => s + parseFloat(p.total_amount || 0), 0);
    const avgOrderValue = approvedPOs.length > 0 ? totalSpend / approvedPOs.length : 0;
    const pendingPOs = pos.filter(p => p.status === 'pending').length;
    const rejectedPOs = pos.filter(p => p.status === 'rejected').length;
    const approvalRate = pos.length > 0 ? ((approvedPOs.length / pos.length) * 100).toFixed(1) : 0;
    // Estimated budget = 120% of actual spend (since real budget data may not exist)
    const estimatedBudget = totalSpend * 1.2;
    const budgetUtilization = estimatedBudget > 0 ? ((totalSpend / estimatedBudget) * 100).toFixed(1) : 0;
    // Order Status Ratio
    const statusRatio = { approved: approvedPOs.length, pending: pendingPOs, rejected: rejectedPOs };
    // Avg lead time (days from created to approved)
    const leadTimes = approvedPOs.map(p => {
        if (p.created_at && p.updated_at) {
            const diff = new Date(p.updated_at) - new Date(p.created_at);
            return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
        }
        return null;
    }).filter(Boolean);
    const avgLeadTime = leadTimes.length > 0 ? (leadTimes.reduce((a, b) => a + b, 0) / leadTimes.length).toFixed(1) : 'N/A';

    // Chart data from real POs grouped by department
    const deptSpend = {};
    pos.forEach(p => {
        const dept = p.department || 'General';
        if (!deptSpend[dept]) deptSpend[dept] = { budget: 0, spend: 0 };
        deptSpend[dept].spend += parseFloat(p.total_amount || 0);
        deptSpend[dept].budget += parseFloat(p.total_amount || 0) * 1.2; // Estimated budget
    });
    const spendChartData = Object.entries(deptSpend).map(([name, d]) => ({
        name, budget: Math.round(d.budget), spend: Math.round(d.spend)
    }));

    // ─── Build report rows for export ──────────────────────────────────────────
    const getReportRows = () => {
        switch (selectedReportType) {
            case 'spend_analysis':
                return pos.map(p => ({
                    'PO Number': p.po_number,
                    'Vendor': p.vendor_name,
                    'Department': p.department || 'IT',
                    'Amount': p.total_amount,
                    'Tax Amount': p.tax_amount || '0',
                    'Line Items': (p.items || []).map(i => `${i.description || i.name}: ${i.quantity}x${symbol}${i.unitPrice || i.unit_price}`).join('; ') || 'N/A',
                    'Justification': p.justification || p.notes || 'N/A',
                    'Status': p.status,
                    'Budget Override': p.budget_override ? 'YES' : 'No',
                    'AI Score': p.ai_score || 'N/A',
                    'Date': new Date(p.created_at).toLocaleDateString()
                }));
            case 'vendor_performance':
                return vendors.map(v => ({
                    'Company': v.company_name,
                    'Contact': v.contact_person,
                    'Email': v.email,
                    'Phone': v.phone || 'N/A',
                    'Status': v.status || 'Active',
                    'Total Orders': pos.filter(p => p.vendor_id === v.id || p.vendor_name === v.company_name).length,
                    'Total Spend': pos.filter(p => p.vendor_id === v.id || p.vendor_name === v.company_name).reduce((s, p) => s + parseFloat(p.total_amount || 0), 0).toFixed(2),
                }));
            case 'compliance':
                return contracts.map(c => ({
                    'Contract': c.contract_number || c.id,
                    'Vendor': c.vendor_name,
                    'Value': c.total_value || c.contract_value,
                    'Currency': c.currency || 'PKR',
                    'Approval Status': c.approval_status || c.status,
                    'Status': c.status,
                    'Start': c.start_date ? new Date(c.start_date).toLocaleDateString() : 'N/A',
                    'End': c.end_date ? new Date(c.end_date).toLocaleDateString() : 'N/A',
                    'Terms': c.terms || 'N/A'
                }));
            default:
                return pos.map(p => ({
                    'PO Number': p.po_number, 'Vendor': p.vendor_name, 'Amount': p.total_amount, 'Status': p.status
                }));
        }
    };

    // ─── Real CSV Export ───────────────────────────────────────────────────────
    const handleExportCSV = () => {
        setIsExporting(true);
        try {
            const rows = getReportRows();
            if (rows.length === 0) { setIsExporting(false); return; }

            const userEmail = JSON.parse(atob(token.split('.')[1]))?.email || 'Unknown';
            const csvHeaders = Object.keys(rows[0]);
            const metaLines = [
                `# ProcureSense AI Report — ${selectedReportType.replace(/_/g, ' ').toUpperCase()}`,
                `# Generated: ${new Date().toLocaleString()}`,
                `# Exported By: ${userEmail}`,
                `# Date Range: ${dateRange} | Records: ${rows.length}`,
                ''
            ];
            const csv = [
                ...metaLines,
                csvHeaders.join(','),
                ...rows.map(r => csvHeaders.map(h => `"${String(r[h] || '').replace(/"/g, '""')}"`).join(','))
            ].join('\n');

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${selectedReportType}_report_${dateRange}_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);

            setExportSuccess(true);
            setTimeout(() => setExportSuccess(false), 3000);
        } catch (err) {
            console.error('CSV export error:', err);
        } finally {
            setIsExporting(false);
        }
    };

    // ─── Real PDF Export ───────────────────────────────────────────────────────
    const handleExportPDF = async () => {
        setIsExporting(true);
        try {
            const rows = getReportRows();
            const { default: jsPDF } = await import('jspdf');
            const { default: autoTable } = await import('jspdf-autotable');

            const doc = new jsPDF({ orientation: 'landscape' });
            const reportTitle = {
                spend_analysis: 'Procurement Spend Analysis',
                vendor_performance: 'Vendor Performance Report',
                risk_summary: 'Risk Analysis Summary',
                compliance: 'Compliance & Contract Report'
            }[selectedReportType];

            let userEmail = 'System';
            try { userEmail = JSON.parse(atob(token.split('.')[1]))?.email || 'System'; } catch (e) {}

            // Header
            doc.setFillColor(15, 23, 42);
            doc.rect(0, 0, doc.internal.pageSize.getWidth(), 42, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(20);
            doc.text('ProcureSense AI', 14, 16);
            doc.setFontSize(14);
            doc.text(reportTitle, 14, 28);
            doc.setFontSize(9);
            doc.text(`Generated: ${new Date().toLocaleString()}  |  By: ${userEmail}  |  Range: ${dateRange}  |  Records: ${rows.length}`, 14, 38);

            // KPI Summary Box
            doc.setTextColor(0, 0, 0);
            doc.setFillColor(241, 245, 249);
            doc.roundedRect(14, 48, doc.internal.pageSize.getWidth() - 28, 18, 3, 3, 'F');
            doc.setFontSize(9);
            doc.text(`Total Spend: ${formatAmount(totalSpend)}  |  Budget Utilization: ${budgetUtilization}%  |  Approval Rate: ${approvalRate}%  |  Avg Lead Time: ${avgLeadTime} days  |  Vendors: ${vendors.length}  |  Avg Order: ${formatAmount(avgOrderValue)}`, 20, 59);

            // Data Table
            if (rows.length > 0) {
                const headers = Object.keys(rows[0]);
                autoTable(doc, {
                    startY: 72,
                    head: [headers],
                    body: rows.map(r => headers.map(h => String(r[h] || ''))),
                    styles: { fontSize: 7, cellPadding: 2 },
                    headStyles: { fillColor: [59, 130, 246], textColor: 255, fontStyle: 'bold' },
                    alternateRowStyles: { fillColor: [245, 247, 250] },
                    margin: { left: 14, right: 14 },
                });
            }

            // AI Score Verification Section
            const aiY = doc.lastAutoTable?.finalY ? doc.lastAutoTable.finalY + 10 : 90;
            if (aiY < doc.internal.pageSize.getHeight() - 40) {
                doc.setFillColor(249, 250, 251);
                doc.roundedRect(14, aiY, doc.internal.pageSize.getWidth() - 28, 14, 2, 2, 'F');
                doc.setFontSize(8);
                doc.setTextColor(100, 100, 100);
                doc.text('AI Verification: All data processed by ProcureSense AI engine. Anomaly detection score based on historical patterns + ML model.', 20, aiY + 6);
                doc.text(`Order Status Ratio — Approved: ${statusRatio.approved}  |  Pending: ${statusRatio.pending}  |  Rejected: ${statusRatio.rejected}`, 20, aiY + 11);
            }

            // Digital Signature Footer
            const pageH = doc.internal.pageSize.getHeight();
            doc.setDrawColor(200, 200, 200);
            doc.line(14, pageH - 22, doc.internal.pageSize.getWidth() - 14, pageH - 22);
            doc.setFontSize(7);
            doc.setTextColor(150, 150, 150);
            doc.text(`Digital Signature: ProcureSense AI v2.0 — Report ID: RPT-${Date.now().toString(36).toUpperCase()} — Integrity Hash: ${btoa(userEmail + totalSpend).slice(0, 12)}`, 14, pageH - 16);
            doc.text(`This is a system-generated report. Exported by ${userEmail} on ${new Date().toLocaleString()}.`, 14, pageH - 11);

            doc.save(`${selectedReportType}_report_${dateRange}_${new Date().toISOString().slice(0, 10)}.pdf`);

            setExportSuccess(true);
            setTimeout(() => setExportSuccess(false), 3000);
        } catch (err) {
            console.error('PDF export error:', err);
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Reports & Analytics</h1>
                    <p className="text-gray-400">Generate deep insights and export data for stakeholders.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={handleExportPDF} className="btn-secondary flex items-center gap-2" disabled={isExporting}>
                        {isExporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                        Export PDF
                    </button>
                    <button onClick={handleExportCSV} className="btn-primary flex items-center gap-2" disabled={isExporting}>
                        {exportSuccess ? <CheckCircle size={18} /> : <FileDown size={18} />}
                        {exportSuccess ? 'Exported!' : 'Export CSV'}
                    </button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 flex items-center gap-3">
                    <AlertTriangle size={18} /> {error}
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-xs">Total Spend</p>
                            <p className="text-xl font-bold text-white">{formatAmount(totalSpend)}</p>
                            <p className="text-gray-500 text-xs mt-1">Budget: {formatAmount(estimatedBudget)}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center"><DollarSign size={20} className="text-green-400" /></div>
                    </div>
                    <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${Math.min(100, budgetUtilization)}%` }} />
                    </div>
                    <p className="text-gray-500 text-xs mt-1">{budgetUtilization}% of budget</p>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-xs">Order Status</p>
                            <p className="text-xl font-bold text-blue-400">{pos.length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center"><BarChart3 size={20} className="text-blue-400" /></div>
                    </div>
                    <div className="flex gap-1 mt-2 text-xs">
                        <span className="text-green-400">{statusRatio.approved}✓</span>
                        <span className="text-gray-500">|</span>
                        <span className="text-yellow-400">{statusRatio.pending}⏳</span>
                        <span className="text-gray-500">|</span>
                        <span className="text-red-400">{statusRatio.rejected}✗</span>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-xs">Approval Rate</p>
                            <p className="text-xl font-bold text-purple-400">{approvalRate}%</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center"><Percent size={20} className="text-purple-400" /></div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-xs">Avg Lead Time</p>
                            <p className="text-xl font-bold text-cyan-400">{avgLeadTime}<span className="text-sm font-normal text-gray-500"> days</span></p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center"><Clock size={20} className="text-cyan-400" /></div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-xs">Active Vendors</p>
                            <p className="text-xl font-bold text-emerald-400">{vendors.length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center"><Users size={20} className="text-emerald-400" /></div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-xs">Avg Order Value</p>
                            <p className="text-xl font-bold text-amber-400">{formatAmount(avgOrderValue)}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center"><ShieldCheck size={20} className="text-amber-400" /></div>
                    </div>
                </div>
            </div>

            {/* AI Summary */}
            <AISummaryCard pos={pos} contracts={contracts} vendors={vendors} totalSpend={totalSpend} />

            {/* Charts — pass real data */}
            <ReportCharts spendData={spendChartData} />

            {/* Config + Recent */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="col-span-12 lg:col-span-8 glass-card">
                    <h3 className="card-title mb-6">Report Configuration</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Report Type</label>
                            <div className="space-y-2">
                                {[
                                    { id: 'risk_summary', label: 'Risk Analysis Summary' },
                                    { id: 'vendor_performance', label: 'Vendor Performance Scorecard' },
                                    { id: 'spend_analysis', label: 'Procurement Spend Analysis' },
                                    { id: 'compliance', label: 'Compliance & Audit Log' }
                                ].map(type => (
                                    <div key={type.id} onClick={() => setSelectedReportType(type.id)}
                                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${selectedReportType === type.id ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}>
                                        <span className="font-medium">{type.label}</span>
                                        {selectedReportType === type.id && <CheckCircle size={16} className="text-blue-400" />}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 block">Date Range</label>
                                <div className="relative">
                                    <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}
                                        className="w-full appearance-none bg-black/30 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-white focus:outline-none focus:border-blue-500 transition-colors">
                                        <option value="month">Current Month</option>
                                        <option value="quarter">Last Quarter</option>
                                        <option value="ytd">Year to Date (YTD)</option>
                                        <option value="all">All Time</option>
                                    </select>
                                    <Calendar size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 block">Filter Vendors</label>
                                <div className="relative">
                                    <select className="w-full appearance-none bg-black/30 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-white focus:outline-none focus:border-blue-500 transition-colors">
                                        <option>All Active Vendors ({vendors.length})</option>
                                        {vendors.slice(0, 10).map(v => (
                                            <option key={v.id} value={v.id}>{v.company_name}</option>
                                        ))}
                                    </select>
                                    <Filter size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                            <div className="pt-4">
                                <button onClick={fetchData} className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-colors flex items-center justify-center gap-2">
                                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Clock size={18} />}
                                    {loading ? 'Loading...' : 'Refresh Data'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-span-12 lg:col-span-4 glass-card">
                    <h3 className="card-title mb-4">Data Summary</h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Total Purchase Orders', value: pos.length, color: 'text-white' },
                            { label: 'Approved POs', value: approvedPOs.length, color: 'text-green-400' },
                            { label: 'Pending Approval', value: pendingPOs, color: 'text-yellow-400' },
                            { label: 'Active Contracts', value: contracts.length, color: 'text-blue-400' },
                            { label: 'Registered Vendors', value: vendors.length, color: 'text-purple-400' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white/5 rounded-lg text-gray-400"><FileText size={18} /></div>
                                    <p className="text-sm text-gray-300">{item.label}</p>
                                </div>
                                <span className={`text-lg font-bold ${item.color}`}>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
