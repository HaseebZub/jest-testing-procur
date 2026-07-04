import React, { useState, useEffect, useCallback } from 'react';
import {
    Search, Download, Clock, User, Activity,
    Shield, FileCheck, FileSignature, Building2, Settings,
    ChevronLeft, ChevronRight, Eye, AlertTriangle, CheckCircle,
    XCircle, RefreshCw, LogIn, LogOut as LogOutIcon, Edit2, Trash2, Plus,
    Loader2, Lock, ArrowRight, GitCompare
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const actionTypes = ['All Actions', 'LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT', 'VIEW', 'UPLOAD', 'SYNC', 'FLAG', 'MISMATCH', 'AWARD', 'LOGIN_FAILED', 'BACKUP'];
const moduleTypes = ['All Modules', 'Authentication', 'User Management', 'Vendor Risk', 'RFQ', 'Contract', 'Invoice', 'Invoice Matching', 'Purchase Orders', 'ERP Integration', 'System Settings', 'Audit Logs', 'System'];
const severityTypes = ['All Severity', 'info', 'success', 'warning', 'error'];

export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState({ total: 0, today: 0, warnings: 0, errors: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchTerm, setSearchTerm] = useState('');
    const [actionFilter, setActionFilter] = useState('All Actions');
    const [moduleFilter, setModuleFilter] = useState('All Modules');
    const [severityFilter, setSeverityFilter] = useState('All Severity');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showDiffModal, setShowDiffModal] = useState(false);
    const [selectedLog, setSelectedLog] = useState(null);
    const [isExporting, setIsExporting] = useState(false);
    const itemsPerPage = 15;

    // Color-coded row background by action type
    const getRowColor = (action) => {
        switch (action) {
            case 'CREATE': return 'border-l-4 border-l-blue-500/60';
            case 'UPDATE': return 'border-l-4 border-l-yellow-500/60';
            case 'APPROVE': return 'border-l-4 border-l-green-500/60';
            case 'DELETE': case 'REJECT': case 'TERMINATE': return 'border-l-4 border-l-red-500/60';
            case 'FLAG': case 'MISMATCH': return 'border-l-4 border-l-orange-500/60';
            case 'LOGIN_FAILED': return 'border-l-4 border-l-red-400/60';
            default: return 'border-l-4 border-l-transparent';
        }
    };

    // Parse before/after diff from metadata
    const parseDiff = (log) => {
        if (!log.metadata) return null;
        try {
            const meta = typeof log.metadata === 'string' ? JSON.parse(log.metadata) : log.metadata;
            // New format: { old_value: {...}, new_value: {...} }
            if (meta.old_value && meta.new_value) {
                return { oldValue: meta.old_value, newValue: meta.new_value };
            }
            // Legacy format
            if (meta.previousStatus && meta.newStatus) {
                return { oldValue: { status: meta.previousStatus }, newValue: { status: meta.newStatus }, reason: meta.reason };
            }
        } catch (e) {}
        return null;
    };

    const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');

    // ─── Fetch audit logs from real API ────────────────────────────────────────
    const fetchLogs = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const params = new URLSearchParams({ page: currentPage, limit: itemsPerPage });
            if (searchTerm) params.set('search', searchTerm);
            if (actionFilter !== 'All Actions') params.set('action', actionFilter);
            if (moduleFilter !== 'All Modules') params.set('module', moduleFilter);
            if (severityFilter !== 'All Severity') params.set('severity', severityFilter);
            if (dateFrom) params.set('dateFrom', dateFrom);
            if (dateTo) params.set('dateTo', dateTo);

            const res = await fetch(`${API}/audit-logs?${params}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) {
                let msg = `Server error (${res.status})`;
                try { const e = await res.json(); msg = e.error || msg; } catch (_) {}
                throw new Error(msg);
            }
            const data = await res.json();

            setLogs(data.logs || []);
            setTotalPages(data.totalPages || 1);
            setTotalCount(data.total || 0);
            setStats(data.stats || { total: 0, today: 0, warnings: 0, errors: 0 });
        } catch (err) {
            console.error('Audit fetch error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [currentPage, searchTerm, actionFilter, moduleFilter, severityFilter, dateFrom, dateTo, token]);

    useEffect(() => { fetchLogs(); }, [fetchLogs]);

    // Reset to page 1 on filter change
    useEffect(() => { setCurrentPage(1); }, [searchTerm, actionFilter, moduleFilter, severityFilter, dateFrom, dateTo]);

    // ─── CSV Export ────────────────────────────────────────────────────────────
    const handleExportCSV = async () => {
        setIsExporting(true);
        try {
            const params = new URLSearchParams({ page: 1, limit: 10000 });
            if (searchTerm) params.set('search', searchTerm);
            if (actionFilter !== 'All Actions') params.set('action', actionFilter);
            if (moduleFilter !== 'All Modules') params.set('module', moduleFilter);
            if (severityFilter !== 'All Severity') params.set('severity', severityFilter);
            if (dateFrom) params.set('dateFrom', dateFrom);
            if (dateTo) params.set('dateTo', dateTo);

            const res = await fetch(`${API}/audit-logs?${params}`, { headers: { Authorization: `Bearer ${token}` } });
            if (!res.ok) { let m = `Export failed (${res.status})`; try { m = (await res.json()).error || m; } catch (_) {} throw new Error(m); }
            const data = await res.json();
            const allLogs = data.logs || [];

            let userEmail = 'System';
            try { userEmail = JSON.parse(atob(token.split('.')[1]))?.email || 'System'; } catch (e) {}

            const metaLines = [
                `# ProcureSense AI — Audit Logs Export`,
                `# Exported By: ${userEmail}`,
                `# Generated: ${new Date().toLocaleString()}`,
                `# Filters: Action=${actionFilter}, Module=${moduleFilter}, Severity=${severityFilter}`,
                `# Total Records: ${allLogs.length}`,
                `# NOTE: Audit logs are IMMUTABLE — no records can be modified or deleted`,
                ''
            ].join('\n');
            const header = 'Timestamp,User,Role,Action,Module,Details,Severity,IP Address\n';
            const rows = allLogs.map(l =>
                `"${l.created_at}","${l.user_name}","${l.user_role}","${l.action}","${l.module}","${(l.details || '').replace(/"/g, '""')}","${l.severity}","${l.ip_address || ''}"`
            ).join('\n');

            const blob = new Blob([metaLines + header + rows], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('CSV export error:', err);
        } finally {
            setIsExporting(false);
        }
    };

    // ─── PDF Export ────────────────────────────────────────────────────────────
    const handleExportPDF = async () => {
        setIsExporting(true);
        try {
            const params = new URLSearchParams({ page: 1, limit: 10000 });
            if (searchTerm) params.set('search', searchTerm);
            if (actionFilter !== 'All Actions') params.set('action', actionFilter);
            if (moduleFilter !== 'All Modules') params.set('module', moduleFilter);
            if (severityFilter !== 'All Severity') params.set('severity', severityFilter);
            if (dateFrom) params.set('dateFrom', dateFrom);
            if (dateTo) params.set('dateTo', dateTo);

            const res = await fetch(`${API}/audit-logs?${params}`, { headers: { Authorization: `Bearer ${token}` } });
            if (!res.ok) { let m = `Export failed (${res.status})`; try { m = (await res.json()).error || m; } catch (_) {} throw new Error(m); }
            const data = await res.json();
            const allLogs = data.logs || [];

            const { default: jsPDF } = await import('jspdf');
            const { default: autoTable } = await import('jspdf-autotable');

            let userEmail = 'System';
            try { userEmail = JSON.parse(atob(token.split('.')[1]))?.email || 'System'; } catch (e) {}

            const doc = new jsPDF({ orientation: 'landscape' });
            // Header bar
            doc.setFillColor(15, 23, 42);
            doc.rect(0, 0, doc.internal.pageSize.getWidth(), 38, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(18);
            doc.text('ProcureSense AI — Audit Logs', 14, 16);
            doc.setFontSize(9);
            doc.text(`Exported By: ${userEmail}  |  Generated: ${new Date().toLocaleString()}  |  Total: ${allLogs.length} records`, 14, 26);
            doc.text(`Filters: Action=${actionFilter}, Module=${moduleFilter}, Severity=${severityFilter}  |  IMMUTABLE RECORD`, 14, 33);
            doc.setTextColor(0, 0, 0);

            autoTable(doc, {
                startY: 42,
                head: [['Timestamp', 'User', 'Role', 'Action', 'Module', 'Details', 'Severity']],
                body: allLogs.map(l => [
                    new Date(l.created_at).toLocaleString(), l.user_name, l.user_role,
                    l.action, l.module, (l.details || '').slice(0, 80), l.severity
                ]),
                styles: { fontSize: 7, cellPadding: 2 },
                headStyles: { fillColor: [59, 130, 246] },
                alternateRowStyles: { fillColor: [245, 247, 250] },
            });

            doc.save(`audit_logs_${new Date().toISOString().slice(0, 10)}.pdf`);
        } catch (err) {
            console.error('PDF export error:', err);
        } finally {
            setIsExporting(false);
        }
    };

    // ─── UI Helpers ────────────────────────────────────────────────────────────
    const getSeverityBadge = (severity) => {
        const styles = { info: 'bg-blue-500/20 text-blue-400 border-blue-500/30', success: 'bg-green-500/20 text-green-400 border-green-500/30', warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', error: 'bg-red-500/20 text-red-400 border-red-500/30' };
        return styles[severity] || styles.info;
    };
    const getSeverityIcon = (severity) => {
        switch (severity) {
            case 'success': return <CheckCircle size={14} className="text-green-400" />;
            case 'warning': return <AlertTriangle size={14} className="text-yellow-400" />;
            case 'error': return <XCircle size={14} className="text-red-400" />;
            default: return <Activity size={14} className="text-blue-400" />;
        }
    };
    const getActionIcon = (action) => {
        switch (action) {
            case 'LOGIN': return <LogIn size={16} className="text-green-400" />;
            case 'LOGOUT': return <LogOutIcon size={16} className="text-gray-400" />;
            case 'LOGIN_FAILED': return <XCircle size={16} className="text-red-400" />;
            case 'CREATE': return <Plus size={16} className="text-blue-400" />;
            case 'UPDATE': return <Edit2 size={16} className="text-yellow-400" />;
            case 'DELETE': return <Trash2 size={16} className="text-red-400" />;
            case 'APPROVE': return <CheckCircle size={16} className="text-green-400" />;
            case 'REJECT': return <XCircle size={16} className="text-orange-400" />;
            case 'VIEW': return <Eye size={16} className="text-gray-400" />;
            case 'SYNC': return <RefreshCw size={16} className="text-blue-400" />;
            case 'FLAG': return <AlertTriangle size={16} className="text-yellow-400" />;
            case 'MISMATCH': return <XCircle size={16} className="text-red-400" />;
            default: return <Activity size={16} className="text-gray-400" />;
        }
    };
    const getModuleIcon = (mod) => {
        switch (mod) {
            case 'Authentication': return <Shield size={16} />;
            case 'User Management': return <User size={16} />;
            case 'Vendor Risk': return <Building2 size={16} />;
            case 'RFQ': return <FileCheck size={16} />;
            case 'Contract': return <FileSignature size={16} />;
            case 'Invoice': case 'Invoice Matching': return <FileCheck size={16} />;
            case 'Purchase Orders': return <FileSignature size={16} />;
            case 'System Settings': return <Settings size={16} />;
            case 'ERP Integration': return <RefreshCw size={16} />;
            default: return <Activity size={16} />;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Audit Logs</h1>
                    <div className="flex items-center gap-3">
                        <p className="text-gray-400">Complete system activity log for compliance and security</p>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                            <Lock size={10} /> Immutable
                        </span>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button onClick={handleExportCSV} disabled={isExporting} className="btn-secondary flex items-center gap-2">
                        <Download size={16} /> Export CSV
                    </button>
                    <button onClick={handleExportPDF} disabled={isExporting} className="btn-primary flex items-center gap-2">
                        {isExporting ? <RefreshCw size={16} className="animate-spin" /> : <Download size={16} />}
                        Export PDF
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div><p className="text-gray-400 text-sm">Total Logs</p><p className="text-2xl font-bold text-white">{Number(stats.total).toLocaleString()}</p></div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center"><Activity size={20} className="text-white" /></div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div><p className="text-gray-400 text-sm">Today's Activity</p><p className="text-2xl font-bold text-blue-400">{Number(stats.today)}</p></div>
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center"><Clock size={20} className="text-blue-400" /></div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div><p className="text-gray-400 text-sm">Warnings</p><p className="text-2xl font-bold text-yellow-400">{Number(stats.warnings)}</p></div>
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center"><AlertTriangle size={20} className="text-yellow-400" /></div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div><p className="text-gray-400 text-sm">Errors</p><p className="text-2xl font-bold text-red-400">{Number(stats.errors)}</p></div>
                        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center"><XCircle size={20} className="text-red-400" /></div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input type="text" placeholder="Search by user, details, or IP..." value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-white/30" />
                    </div>
                    <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                        {actionTypes.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                    <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                        {moduleTypes.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                        {severityTypes.map(s => <option key={s} value={s}>{s === 'All Severity' ? s : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                    <div className="flex items-center gap-2">
                        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30" />
                        <span className="text-gray-400">to</span>
                        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30" />
                    </div>
                    <button onClick={fetchLogs} className="p-2.5 hover:bg-white/10 rounded-xl transition-colors" title="Refresh">
                        <RefreshCw size={18} className={`text-gray-400 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Error banner */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 flex items-center gap-3">
                    <AlertTriangle size={18} /> {error}
                </div>
            )}

            {/* Logs Table */}
            <div className="glass-card overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20 text-gray-400 gap-3">
                        <Loader2 size={24} className="animate-spin" /> Loading audit logs...
                    </div>
                ) : logs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                        <Activity size={40} className="opacity-30 mb-3" />
                        <p className="font-medium">No audit logs found</p>
                        <p className="text-xs mt-1">Logs are created when users perform actions in the system</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Timestamp</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">User</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Action</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Module</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Details</th>
                                    <th className="text-center p-4 text-gray-400 font-medium text-sm">Severity</th>
                                    <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log) => (
                                    <tr key={log.id} className={`border-b border-white/5 hover:bg-white/5 transition-colors ${getRowColor(log.action)}`}>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-gray-400 text-sm">
                                                <Clock size={14} />
                                                {new Date(log.created_at).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-medium">
                                                    {(log.user_name || '?').charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-white text-sm font-medium">{log.user_name}</p>
                                                    <p className="text-gray-500 text-xs">{log.user_role}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                {getActionIcon(log.action)}
                                                <span className="text-white text-sm">{log.action}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-gray-300 text-sm">
                                                {getModuleIcon(log.module)}
                                                {log.module}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-gray-400 text-sm truncate max-w-[300px]" title={log.details}>{log.details}</p>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getSeverityBadge(log.severity)}`}>
                                                {getSeverityIcon(log.severity)} {log.severity}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                <button onClick={() => { setSelectedLog(log); setShowDetailsModal(true); }}
                                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors" title="View Details">
                                                    <Eye size={16} className="text-gray-400" />
                                                </button>
                                                {parseDiff(log) && (
                                                    <button onClick={() => { setSelectedLog(log); setShowDiffModal(true); }}
                                                        className="p-2 hover:bg-blue-500/10 rounded-lg transition-colors" title="View Status Change">
                                                        <GitCompare size={16} className="text-blue-400" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && logs.length > 0 && (
                    <div className="flex items-center justify-between p-4 border-t border-white/10">
                        <p className="text-gray-400 text-sm">
                            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} logs
                        </p>
                        <div className="flex items-center gap-2">
                            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                <ChevronLeft size={18} className="text-gray-400" />
                            </button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum;
                                if (totalPages <= 5) pageNum = i + 1;
                                else if (currentPage <= 3) pageNum = i + 1;
                                else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                                else pageNum = currentPage - 2 + i;
                                return (
                                    <button key={pageNum} onClick={() => setCurrentPage(pageNum)}
                                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${currentPage === pageNum ? 'bg-white text-black' : 'text-gray-400 hover:bg-white/10'}`}>
                                        {pageNum}
                                    </button>
                                );
                            })}
                            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                <ChevronRight size={18} className="text-gray-400" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Log Details Modal */}
            {showDetailsModal && selectedLog && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-lg p-6 animate-in fade-in zoom-in duration-300">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Log Details</h2>
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getSeverityBadge(selectedLog.severity)}`}>
                                {getSeverityIcon(selectedLog.severity)} {selectedLog.severity}
                            </span>
                        </div>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-xs text-gray-500 mb-1">Timestamp</label><p className="text-white">{new Date(selectedLog.created_at).toLocaleString()}</p></div>
                                <div><label className="block text-xs text-gray-500 mb-1">IP Address</label><p className="text-white font-mono">{selectedLog.ip_address || 'N/A'}</p></div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-xs text-gray-500 mb-1">User</label><p className="text-white">{selectedLog.user_name}</p></div>
                                <div><label className="block text-xs text-gray-500 mb-1">Role</label><p className="text-white">{selectedLog.user_role}</p></div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Action</label>
                                    <div className="flex items-center gap-2">{getActionIcon(selectedLog.action)}<span className="text-white">{selectedLog.action}</span></div>
                                </div>
                                <div><label className="block text-xs text-gray-500 mb-1">Module</label><p className="text-white">{selectedLog.module}</p></div>
                            </div>
                            {selectedLog.entity_type && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="block text-xs text-gray-500 mb-1">Entity Type</label><p className="text-white">{selectedLog.entity_type}</p></div>
                                    <div><label className="block text-xs text-gray-500 mb-1">Entity ID</label><p className="text-white font-mono">{selectedLog.entity_id}</p></div>
                                </div>
                            )}
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Details</label>
                                <p className="text-white bg-white/5 p-3 rounded-xl">{selectedLog.details}</p>
                            </div>
                            {/* Inline diff preview if available */}
                            {parseDiff(selectedLog) && (
                                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                                    <label className="block text-xs text-gray-500 mb-2">Status Change</label>
                                    <div className="flex items-center gap-3">
                                        <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-sm font-medium">{parseDiff(selectedLog).from}</span>
                                        <ArrowRight size={16} className="text-gray-500" />
                                        <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm font-medium">{parseDiff(selectedLog).to}</span>
                                    </div>
                                    {parseDiff(selectedLog).reason && (
                                        <p className="text-gray-400 text-xs mt-2">Reason: {parseDiff(selectedLog).reason}</p>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="flex items-center justify-between mt-6">
                            <span className="inline-flex items-center gap-1 text-gray-600 text-xs"><Lock size={10} /> Immutable record</span>
                            <button onClick={() => setShowDetailsModal(false)} className="btn-secondary">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Diff View Modal */}
            {showDiffModal && selectedLog && parseDiff(selectedLog) && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <GitCompare size={20} className="text-blue-400" /> Status Change Diff
                            </h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <p className="text-gray-400 text-sm mb-4 text-center">{selectedLog.module} — {selectedLog.entity_type} #{selectedLog.entity_id}</p>
                                {(() => {
                                    const diff = parseDiff(selectedLog);
                                    if (!diff) return null;
                                    const keys = [...new Set([...Object.keys(diff.oldValue || {}), ...Object.keys(diff.newValue || {})])];
                                    return (
                                        <div className="space-y-3">
                                            {keys.map(key => (
                                                <div key={key} className="flex items-center gap-4">
                                                    <div className="flex-1 text-right">
                                                        <p className="text-gray-500 text-xs mb-1">{key} (before)</p>
                                                        <span className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-semibold inline-block">
                                                            {String(diff.oldValue?.[key] ?? 'N/A')}
                                                        </span>
                                                    </div>
                                                    <ArrowRight size={16} className="text-gray-500 flex-shrink-0" />
                                                    <div className="flex-1">
                                                        <p className="text-gray-500 text-xs mb-1">{key} (after)</p>
                                                        <span className="px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-semibold inline-block">
                                                            {String(diff.newValue?.[key] ?? 'N/A')}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })()}
                            </div>
                            <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-xs text-gray-500 space-y-1">
                                <p>Changed by: <span className="text-white">{selectedLog.user_name}</span> ({selectedLog.user_role})</p>
                                <p>Timestamp: <span className="text-white">{new Date(selectedLog.created_at).toLocaleString()}</span></p>
                                <p>IP: <span className="text-white font-mono">{selectedLog.ip_address || 'N/A'}</span></p>
                            </div>
                        </div>
                        <div className="flex justify-end mt-6">
                            <button onClick={() => setShowDiffModal(false)} className="btn-secondary">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
