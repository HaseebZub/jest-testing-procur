import React, { useState, useEffect, useCallback } from 'react';
import {
    CheckCircle, XCircle, Clock, AlertTriangle, ChevronRight,
    User, Shield, TrendingUp, FileSignature, ShoppingCart,
    RefreshCw, Loader, Filter, Search
} from 'lucide-react';
import { useAuthStore } from '../../../src/context/authStore';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

/* ─── Status-badge styles ─────────────────────────────────────────── */
const stepStatusStyle = {
    completed: { icon: CheckCircle, color: '#22c55e', bg: 'rgba(34,197,94,0.15)', label: 'Completed' },
    pending:   { icon: Clock,       color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', label: 'Pending' },
    approved:  { icon: CheckCircle, color: '#22c55e', bg: 'rgba(34,197,94,0.15)', label: 'Approved' },
    rejected:  { icon: XCircle,     color: '#ef4444', bg: 'rgba(239,68,68,0.15)', label: 'Rejected' },
};

const overallBadge = (status) => {
    switch (status) {
        case 'approved': return { color: '#22c55e', bg: 'rgba(34,197,94,0.15)', label: 'Approved' };
        case 'rejected': return { color: '#ef4444', bg: 'rgba(239,68,68,0.15)', label: 'Rejected' };
        default:         return { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', label: 'Pending Admin' };
    }
};

/* ─── Helpers ──────────────────────────────────────────────────────── */
const fmtDate = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) +
        ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

const fmtCurrency = (v) =>
    '$' + Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ─── Build a unified approval item from a PO or Contract ─────────── */
function buildApprovalItem(raw, type, userName) {
    const isPO = type === 'po';
    const id = isPO ? (raw.po_number || `PO-${raw.id}`) : `CTR-${raw.id}`;
    const amount = isPO ? raw.total_amount : raw.value;
    const status = isPO ? raw.status : (raw.approval_status || raw.status);
    const createdAt = raw.created_at;
    const vendor = raw.vendor_name || raw.display_vendor_name || 'N/A';
    const dept = raw.department || 'General';
    const createdByName = raw.created_by_name || userName;
    const reviewedByName = isPO ? raw.reviewed_by_name : raw.approved_by_name;
    const reviewedAt = isPO ? raw.reviewed_at : raw.approval_date;
    const rejectionNote = raw.rejection_note || raw.termination_reason || null;

    // Build 2-step approval chain
    const steps = [
        {
            level: 'Created',
            role: 'Procurement Officer',
            name: createdByName,
            status: 'completed',
            time: fmtDate(createdAt),
            comment: isPO
                ? (raw.rfq_id ? `PO generated from RFQ #${raw.rfq_id}` : 'Purchase Order created')
                : (raw.title || 'Contract created'),
        },
        {
            level: 'Admin Approval',
            role: 'Admin / Manager',
            name: status === 'pending' || status === 'pending_approval'
                ? 'Awaiting Admin Action'
                : (reviewedByName || 'Admin'),
            status: status === 'approved' ? 'approved'
                  : status === 'rejected' ? 'rejected'
                  : 'pending',
            time: status !== 'pending' && status !== 'pending_approval' ? fmtDate(reviewedAt) : null,
            comment: status === 'approved' ? 'Approved by Admin'
                   : status === 'rejected' ? (rejectionNote || 'Rejected by Admin')
                   : null,
        }
    ];

    return {
        id,
        rawId: raw.id,
        type: isPO ? 'Purchase Order' : 'Contract',
        typeIcon: isPO ? ShoppingCart : FileSignature,
        amount: Number(amount || 0),
        dept,
        vendor,
        requestedBy: createdByName,
        submittedAt: fmtDate(createdAt),
        status, // raw status: pending, approved, rejected
        steps,
        rejectionNote,
        aiReference: raw.ai_reference || null,
        aiScore: raw.ai_score || null,
    };
}

/* ═══════════════════════════════════════════════════════════════════════
   ApprovalWorkflow — Real-time integrated module
   ═══════════════════════════════════════════════════════════════════ */
export default function ApprovalWorkflow() {
    const { user } = useAuthStore();
    const userName = user?.name
        ? user.name.replace(/\b\w/g, c => c.toUpperCase())
        : (user?.email || 'Officer');

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selected, setSelected] = useState(null);
    const [filterType, setFilterType] = useState('all'); // all | po | contract
    const [filterStatus, setFilterStatus] = useState('all'); // all | pending | approved | rejected
    const [searchQ, setSearchQ] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);

    /* ── Fetch POs + Contracts ─────────────────────────────────────── */
    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const headers = { Authorization: `Bearer ${token}` };

            const [posRes, ctRes] = await Promise.all([
                fetch(`${API_BASE}/api/pos`, { headers }),
                fetch(`${API_BASE}/api/contracts`, { headers }),
            ]);

            let poItems = [];
            let ctItems = [];

            if (posRes.ok) {
                const posData = await posRes.json();
                poItems = (posData.pos || []).map(po => buildApprovalItem(po, 'po', userName));
            }

            if (ctRes.ok) {
                const ctData = await ctRes.json();
                ctItems = (ctData.contracts || []).map(c => buildApprovalItem(c, 'contract', userName));
            }

            const all = [...poItems, ...ctItems].sort(
                (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)
            );

            setItems(all);
            // Auto-select first if none selected
            if (!selected && all.length > 0) setSelected(all[0]);
        } catch (err) {
            console.error('ApprovalWorkflow fetch error:', err);
            setError('Failed to load approval data. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [userName, refreshKey]);

    useEffect(() => { fetchData(); }, [fetchData]);

    // Auto-refresh every 30s
    useEffect(() => {
        const iv = setInterval(() => setRefreshKey(k => k + 1), 30000);
        return () => clearInterval(iv);
    }, []);

    /* ── Filters ───────────────────────────────────────────────────── */
    const filtered = items.filter(it => {
        if (filterType === 'po' && it.type !== 'Purchase Order') return false;
        if (filterType === 'contract' && it.type !== 'Contract') return false;
        if (filterStatus !== 'all' && it.status !== filterStatus) return false;
        if (searchQ) {
            const q = searchQ.toLowerCase();
            return it.id.toLowerCase().includes(q) ||
                   it.vendor.toLowerCase().includes(q) ||
                   it.requestedBy.toLowerCase().includes(q);
        }
        return true;
    });

    /* ── KPI calculations ──────────────────────────────────────────── */
    const pendingCount = items.filter(i =>
        i.status === 'pending' || i.status === 'pending_approval'
    ).length;
    const approvedCount = items.filter(i => i.status === 'approved').length;
    const rejectedCount = items.filter(i => i.status === 'rejected').length;

    // Avg approval time (among approved items that have step 2 time)
    const avgTime = (() => {
        const approved = items.filter(i => i.status === 'approved' && i.steps[1]?.time && i.steps[0]?.time);
        if (approved.length === 0) return 'N/A';
        const totalMs = approved.reduce((acc, it) => {
            const created = new Date(it.steps[0].time);
            const reviewed = new Date(it.steps[1].time);
            return acc + (reviewed - created);
        }, 0);
        const avgMs = totalMs / approved.length;
        const hours = Math.round(avgMs / (1000 * 60 * 60));
        if (hours < 1) return '<1h';
        if (hours > 48) return `${Math.round(hours / 24)}d`;
        return `${hours}h`;
    })();

    const kpis = [
        { label: 'Pending Approval', value: pendingCount, color: '#f59e0b', icon: Clock },
        { label: 'Approved', value: approvedCount, color: '#22c55e', icon: CheckCircle },
        { label: 'Rejected', value: rejectedCount, color: '#ef4444', icon: XCircle },
        { label: 'Avg Approval Time', value: avgTime, color: '#60a5fa', icon: TrendingUp },
    ];

    /* ── Render ─────────────────────────────────────────────────────── */
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">
                        <Shield className="inline mr-2 mb-1" size={28} /> Approval Workflow
                    </h1>
                    <p className="text-gray-400 text-sm">
                        Track approval status for Purchase Orders and Contracts
                    </p>
                </div>
                <button
                    onClick={() => setRefreshKey(k => k + 1)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-sm transition-colors"
                >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-4 gap-4">
                {kpis.map((kpi, i) => (
                    <div key={i} className="glass-card p-5" style={{ borderLeft: `3px solid ${kpi.color}` }}>
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-2 rounded-lg" style={{ background: `${kpi.color}20` }}>
                                <kpi.icon size={18} style={{ color: kpi.color }} />
                            </div>
                        </div>
                        <div className="text-2xl font-bold text-white mb-1">{kpi.value}</div>
                        <div className="text-xs text-gray-400">{kpi.label}</div>
                    </div>
                ))}
            </div>

            {/* Error banner */}
            {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3">
                    <AlertTriangle size={18} className="text-red-400" />
                    <span className="text-red-300 text-sm">{error}</span>
                    <button onClick={() => setRefreshKey(k => k + 1)} className="ml-auto text-xs text-red-400 underline">Retry</button>
                </div>
            )}

            {/* Filters Row */}
            <div className="flex items-center gap-3 flex-wrap">
                {/* Search */}
                <div className="relative flex-1 max-w-xs">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                        value={searchQ}
                        onChange={e => setSearchQ(e.target.value)}
                        placeholder="Search by ID, vendor…"
                        className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                </div>
                {/* Type filter */}
                <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5 border border-white/10">
                    {[['all', 'All'], ['po', 'POs'], ['contract', 'Contracts']].map(([val, lbl]) => (
                        <button key={val}
                            onClick={() => setFilterType(val)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                filterType === val ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                        >{lbl}</button>
                    ))}
                </div>
                {/* Status filter */}
                <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5 border border-white/10">
                    {[['all', 'All'], ['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']].map(([val, lbl]) => (
                        <button key={val}
                            onClick={() => setFilterStatus(val)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                filterStatus === val ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                        >{lbl}</button>
                    ))}
                </div>
            </div>

            {/* Loading state */}
            {loading && items.length === 0 && (
                <div className="flex items-center justify-center py-16">
                    <Loader size={24} className="animate-spin text-blue-400 mr-3" />
                    <span className="text-gray-400">Loading approvals…</span>
                </div>
            )}

            {/* Main grid */}
            {(!loading || items.length > 0) && (
                <div className="grid grid-cols-12 gap-6">
                    {/* ── Left Panel: Approval List ──────────────────────────── */}
                    <div className="col-span-4 glass-card p-4" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                        <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider flex items-center justify-between">
                            <span>Approvals ({filtered.length})</span>
                            {loading && <Loader size={12} className="animate-spin text-blue-400" />}
                        </h3>

                        {filtered.length === 0 && !loading && (
                            <div className="text-center py-12">
                                <Shield size={32} className="text-gray-600 mx-auto mb-3" />
                                <p className="text-gray-500 text-sm">No approvals found</p>
                            </div>
                        )}

                        <div className="space-y-3">
                            {filtered.map(ap => {
                                const badge = overallBadge(ap.status);
                                const isSelected = selected?.id === ap.id;
                                const TypeIcon = ap.typeIcon;
                                return (
                                    <div key={ap.id} onClick={() => setSelected(ap)}
                                        className="p-3 rounded-xl border cursor-pointer transition-all"
                                        style={{
                                            background: isSelected ? 'rgba(96,165,250,0.1)' : 'rgba(255,255,255,0.03)',
                                            borderColor: isSelected ? 'rgba(96,165,250,0.5)' : 'rgba(255,255,255,0.1)',
                                        }}>
                                        <div className="flex items-start justify-between mb-1">
                                            <div className="flex items-center gap-1.5">
                                                <TypeIcon size={12} className="text-gray-500" />
                                                <span className="font-mono text-blue-400 text-xs font-bold">{ap.id}</span>
                                            </div>
                                            <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                                                style={{ background: badge.bg, color: badge.color }}>
                                                {badge.label}
                                            </span>
                                        </div>
                                        <div className="text-white text-sm font-medium">{ap.type}</div>
                                        <div className="text-gray-400 text-xs mt-1">
                                            {ap.vendor} • {fmtCurrency(ap.amount)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* ── Right Panel: Detail ────────────────────────────────── */}
                    <div className="col-span-8 space-y-5">
                        {selected ? (
                            <>
                                {/* Header Card */}
                                <div className="glass-card p-5">
                                    <div className="flex items-start justify-between mb-5">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <selected.typeIcon size={16} className="text-blue-400" />
                                                <span className="text-xs text-gray-400">{selected.type}</span>
                                            </div>
                                            <h2 className="text-xl font-bold text-white">{selected.id}</h2>
                                            <p className="text-gray-400 text-sm mt-1">
                                                {selected.vendor} • Dept: {selected.dept}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-white">{fmtCurrency(selected.amount)}</div>
                                            <div className="text-xs text-gray-400 mt-1">Requested by {selected.requestedBy}</div>
                                            <div className="text-xs text-gray-500 mt-0.5">Submitted: {selected.submittedAt}</div>
                                        </div>
                                    </div>

                                    {/* AI Reference (if any) */}
                                    {selected.aiReference && (
                                        <div className="mb-5 px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2"
                                            style={{ background: 'rgba(167,139,250,0.12)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)' }}>
                                            <span>✦</span> {selected.aiReference}
                                        </div>
                                    )}

                                    {/* 2-Step Approval Chain Timeline */}
                                    <div>
                                        <h4 className="text-xs text-gray-400 uppercase tracking-wider mb-4">Approval Chain</h4>
                                        <div className="space-y-0">
                                            {selected.steps.map((step, i) => {
                                                const s = stepStatusStyle[step.status] || stepStatusStyle.pending;
                                                const Icon = s.icon;
                                                const isLast = i === selected.steps.length - 1;
                                                return (
                                                    <div key={i} className="flex items-start gap-3">
                                                        {/* Step indicator */}
                                                        <div className="flex flex-col items-center">
                                                            <div className="p-1.5 rounded-full"
                                                                style={{ background: s.bg, border: `2px solid ${s.color}` }}>
                                                                <Icon size={14} style={{ color: s.color }} />
                                                            </div>
                                                            {!isLast && <div className="w-0.5 h-8 bg-white/10" />}
                                                        </div>
                                                        {/* Step content */}
                                                        <div className="flex-1 pb-5">
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <span className="text-white font-semibold text-sm">{step.level}</span>
                                                                    <span className="text-gray-400 text-xs ml-2">• {step.role}</span>
                                                                </div>
                                                                {step.time && <span className="text-xs text-gray-500">{step.time}</span>}
                                                            </div>
                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                <User size={12} className="text-gray-500" />
                                                                <span className="text-gray-300 text-sm">{step.name}</span>
                                                            </div>
                                                            {step.comment && (
                                                                <div className="mt-2 p-2 rounded-lg text-xs text-gray-300 italic"
                                                                    style={{ background: 'rgba(255,255,255,0.05)' }}>
                                                                    "{step.comment}"
                                                                </div>
                                                            )}
                                                            {step.status === 'pending' && (
                                                                <span className="mt-1 inline-block px-2 py-0.5 rounded text-xs font-medium"
                                                                    style={{ background: 'rgba(245,158,11,0.2)', color: '#fbbf24' }}>
                                                                    ⏳ Awaiting Admin Action
                                                                </span>
                                                            )}
                                                            {step.status === 'rejected' && (
                                                                <span className="mt-1 inline-block px-2 py-0.5 rounded text-xs font-medium"
                                                                    style={{ background: 'rgba(239,68,68,0.2)', color: '#f87171' }}>
                                                                    ❌ Rejected
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Rejection Note Card (if rejected) */}
                                {selected.status === 'rejected' && selected.rejectionNote && (
                                    <div className="glass-card p-5" style={{ borderColor: 'rgba(239,68,68,0.4)' }}>
                                        <div className="flex items-start gap-3">
                                            <XCircle size={20} className="text-red-400 mt-0.5" />
                                            <div>
                                                <div className="text-white font-bold text-sm mb-1">Rejection Reason</div>
                                                <p className="text-gray-300 text-sm">{selected.rejectionNote}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Status Summary Card */}
                                <div className="glass-card p-5"
                                    style={{
                                        borderColor: selected.status === 'approved'
                                            ? 'rgba(34,197,94,0.4)'
                                            : selected.status === 'rejected'
                                                ? 'rgba(239,68,68,0.4)'
                                                : 'rgba(245,158,11,0.3)',
                                    }}>
                                    <div className="flex items-center gap-3">
                                        {selected.status === 'approved' ? (
                                            <CheckCircle size={24} className="text-green-400" />
                                        ) : selected.status === 'rejected' ? (
                                            <XCircle size={24} className="text-red-400" />
                                        ) : (
                                            <Clock size={24} className="text-yellow-400" />
                                        )}
                                        <div>
                                            <div className="text-white font-bold">
                                                {selected.status === 'approved'
                                                    ? '✓ Approved by Admin'
                                                    : selected.status === 'rejected'
                                                        ? '✗ Rejected by Admin'
                                                        : '⏳ Awaiting Admin Review'}
                                            </div>
                                            <div className="text-gray-400 text-sm mt-0.5">
                                                {selected.status === 'pending' || selected.status === 'pending_approval'
                                                    ? 'This item is waiting for admin approval.'
                                                    : `Status updated${selected.steps[1]?.time ? ` on ${selected.steps[1].time}` : ''}`}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="glass-card p-16 text-center">
                                <Shield size={48} className="text-gray-600 mx-auto mb-4" />
                                <p className="text-gray-500 text-lg font-medium">Select an item to view approval details</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
