import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    ShoppingCart, CheckCircle, XCircle, Clock, Eye,
    RefreshCw, AlertTriangle, DollarSign, Calendar,
    User, Package, ChevronDown, ChevronUp, Loader,
} from 'lucide-react';
import { useCurrency } from '../../../src/context/CurrencyContext';

const RAW_API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API_BASE = RAW_API_BASE.replace(/\/+$/, '').replace(/\/api$/, '');

const STATUS_CONFIG = {
    pending:  { label: 'Pending',  color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.35)'  },
    approved: { label: 'Approved', color: '#22c55e', bg: 'rgba(34,197,94,0.12)',   border: 'rgba(34,197,94,0.35)'   },
    rejected: { label: 'Rejected', color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.35)'   },
};

function StatusBadge({ status }) {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
    return (
        <span className="text-xs font-bold px-2.5 py-1 rounded-full"
            style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
            {cfg.label}
        </span>
    );
}

export default function POApproval() {
    const [pos, setPos]             = useState([]);
    const [loading, setLoading]     = useState(true);
    const [error, setError]         = useState('');
    const [filter, setFilter]       = useState('pending');
    const [expandedId, setExpandedId] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [actionError, setActionError]     = useState('');
    const [actionSuccess, setActionSuccess] = useState('');
    const { formatAmount } = useCurrency();
    // Rejection note modal
    const [rejectModal, setRejectModal] = useState(null);   // { poId, poNumber }
    const [rejectionNote, setRejectionNote] = useState('');
    const [rejectError, setRejectError]     = useState('');

    const fetchPOs = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const params = filter !== 'all' ? `?status=${filter}` : '';
            const res = await axios.get(`${API_BASE}/api/pos${params}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setPos(res.data.pos || []);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load purchase orders');
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => { fetchPOs(); }, [fetchPOs]);

    const handleAction = async (poId, status, rejectionNoteText = '') => {
        setActionLoading(poId);
        setActionError('');
        setActionSuccess('');
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const body = { status };
            if (status === 'rejected') body.rejectionNote = rejectionNoteText;
            await axios.patch(`${API_BASE}/api/pos/${poId}/status`,
                body,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            // Optimistically update
            setPos(prev => prev.map(p => p.id === poId
                ? { ...p, status, rejection_note: rejectionNoteText }
                : p
            ));
            setActionSuccess(status === 'approved'
                ? 'Purchase order approved successfully.'
                : 'Purchase order rejected.');
            setTimeout(() => setActionSuccess(''), 4000);
        } catch (err) {
            setActionError(err.response?.data?.error || 'Action failed. Please try again.');
        } finally {
            setActionLoading(null);
        }
    };

    const openRejectModal = (po) => {
        setRejectModal({ poId: po.id, poNumber: po.po_number });
        setRejectionNote('');
        setRejectError('');
    };

    const confirmReject = async () => {
        if (!rejectionNote.trim()) { setRejectError('Please provide a reason for rejection.'); return; }
        setRejectModal(null);
        await handleAction(rejectModal.poId, 'rejected', rejectionNote.trim());
        setRejectionNote('');
    };

    const totalPending = pos.filter(p => p.status === 'pending').length;

    return (
        <div className="space-y-6">

            {/* ── Rejection Note Modal ── */}
            {rejectModal && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 9999,
                    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
                }}>
                    <div style={{
                        background: '#1a1a2e', border: '1px solid rgba(239,68,68,0.35)',
                        borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '440px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <XCircle size={22} style={{ color: '#ef4444', flexShrink: 0 }} />
                            <div>
                                <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '16px', margin: 0 }}>Reject Purchase Order</h3>
                                <p style={{ color: '#9ca3af', fontSize: '13px', margin: '4px 0 0' }}>PO: <strong style={{ color: '#f87171' }}>{rejectModal.poNumber}</strong></p>
                            </div>
                        </div>
                        <label style={{ display: 'block', fontSize: '13px', color: '#d1d5db', marginBottom: '8px', fontWeight: '500' }}>
                            Reason for Rejection <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <textarea
                            rows={4}
                            value={rejectionNote}
                            onChange={e => { setRejectionNote(e.target.value); setRejectError(''); }}
                            placeholder="e.g. Budget exceeded, incorrect vendor, missing approvals…"
                            style={{
                                width: '100%', background: 'rgba(255,255,255,0.05)',
                                border: `1px solid ${rejectError ? '#ef4444' : 'rgba(255,255,255,0.15)'}`,
                                borderRadius: '10px', color: '#fff', fontSize: '13px',
                                padding: '10px 12px', outline: 'none', resize: 'vertical', boxSizing: 'border-box',
                            }}
                        />
                        {rejectError && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{rejectError}</p>}
                        <div style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setRejectModal(null)}
                                style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#d1d5db', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                                Cancel
                            </button>
                            <button onClick={confirmReject}
                                style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#ef4444', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                                Confirm Rejection
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <ShoppingCart size={26} className="text-blue-400" />
                        Purchase Order Approvals
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">
                        Review and approve or reject purchase orders from procurement officers
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {totalPending > 0 && (
                        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                            style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                            <Clock size={12} /> {totalPending} Awaiting Approval
                        </span>
                    )}
                    <button onClick={fetchPOs}
                        className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                        title="Refresh">
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2">
                {[
                    { id: 'pending',  label: 'Pending',  icon: Clock },
                    { id: 'approved', label: 'Approved', icon: CheckCircle },
                    { id: 'rejected', label: 'Rejected', icon: XCircle },
                    { id: 'all',      label: 'All POs',  icon: Package },
                ].map(({ id, label, icon: Icon }) => (
                    <button key={id} onClick={() => setFilter(id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            filter === id
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                        }`}>
                        <Icon size={14} /> {label}
                    </button>
                ))}
            </div>

            {/* Fetch error */}
            {error && (
                <div className="flex items-center gap-3 p-4 rounded-xl border"
                    style={{ background: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.3)' }}>
                    <AlertTriangle size={18} className="text-red-400" />
                    <span className="text-red-300 text-sm">{error}</span>
                </div>
            )}

            {/* Action error (replaces alert popup) */}
            {actionError && (
                <div className="flex items-center justify-between gap-3 p-4 rounded-xl border"
                    style={{ background: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.35)' }}>
                    <div className="flex items-center gap-2">
                        <XCircle size={16} className="text-red-400 flex-shrink-0" />
                        <span className="text-red-300 text-sm font-medium">{actionError}</span>
                    </div>
                    <button onClick={() => setActionError('')}
                        className="text-red-400 hover:text-red-200 transition-colors flex-shrink-0">
                        <XCircle size={15} />
                    </button>
                </div>
            )}

            {/* Action success */}
            {actionSuccess && (
                <div className="flex items-center justify-between gap-3 p-4 rounded-xl border"
                    style={{ background: 'rgba(34,197,94,0.1)', borderColor: 'rgba(34,197,94,0.35)' }}>
                    <div className="flex items-center gap-2">
                        <CheckCircle size={16} className="text-green-400 flex-shrink-0" />
                        <span className="text-green-300 text-sm font-medium">{actionSuccess}</span>
                    </div>
                    <button onClick={() => setActionSuccess('')}
                        className="text-green-400 hover:text-green-200 transition-colors flex-shrink-0">
                        <XCircle size={15} />
                    </button>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-20 text-gray-500 gap-3">
                    <Loader size={22} className="animate-spin" /> Loading purchase orders…
                </div>
            )}

            {/* Empty */}
            {!loading && !error && pos.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-3">
                    <ShoppingCart size={40} className="opacity-30" />
                    <p className="text-sm">No {filter !== 'all' ? filter : ''} purchase orders found</p>
                </div>
            )}

            {/* PO List */}
            {!loading && pos.length > 0 && (
                <div className="space-y-3">
                    {pos.map(po => {
                        const isExpanded = expandedId === po.id;
                        const items = Array.isArray(po.items) ? po.items : [];
                        return (
                            <div key={po.id}
                                className="rounded-xl border overflow-hidden transition-all"
                                style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }}>

                                {/* Row */}
                                <div className="flex items-center gap-4 p-4">
                                    {/* PO Number */}
                                    <div className="flex-shrink-0">
                                        <div className="text-xs text-gray-500 mb-0.5">PO Number</div>
                                        <div className="font-mono font-bold text-blue-400 text-sm">{po.po_number}</div>
                                    </div>

                                    {/* Vendor */}
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs text-gray-500 mb-0.5">Vendor</div>
                                        <div className="font-semibold text-white text-sm truncate">{po.vendor_name || '—'}</div>
                                    </div>

                                    {/* Submitted by */}
                                    <div className="flex-1 min-w-0 hidden sm:block">
                                        <div className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><User size={10}/> Submitted by</div>
                                        <div className="text-sm text-gray-300 truncate">
                                            {po.created_by_name
                                                ? po.created_by_name.replace(/\b\w/g, c => c.toUpperCase())
                                                : `User #${po.created_by}`}
                                        </div>
                                    </div>

                                    {/* Total */}
                                    <div className="flex-shrink-0 text-right">
                                        <div className="text-xs text-gray-500 mb-0.5 flex items-center gap-1 justify-end"><DollarSign size={10}/> Total</div>
                                        <div className="font-bold text-white text-sm">
                                            {formatAmount(parseFloat(po.total_amount || 0))}
                                        </div>
                                    </div>

                                    {/* Delivery */}
                                    <div className="flex-shrink-0 hidden md:block text-right">
                                        <div className="text-xs text-gray-500 mb-0.5 flex items-center gap-1 justify-end"><Calendar size={10}/> Delivery</div>
                                        <div className="text-sm text-gray-300">
                                            {po.delivery_date ? new Date(po.delivery_date).toLocaleDateString() : '—'}
                                        </div>
                                    </div>

                                    {/* Status */}
                                    <div className="flex-shrink-0">
                                        <StatusBadge status={po.status} />
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        {po.status === 'pending' && (
                                            <>
                                                <button onClick={() => handleAction(po.id, 'approved')}
                                                    disabled={actionLoading === po.id}
                                                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                                                    style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.35)' }}>
                                                    {actionLoading === po.id
                                                        ? <Loader size={12} className="animate-spin" />
                                                        : <CheckCircle size={13} />}
                                                    Approve
                                                </button>
                                                <button onClick={() => openRejectModal(po)}
                                                    disabled={actionLoading === po.id}
                                                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                                                    style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.35)' }}>
                                                    {actionLoading === po.id
                                                        ? <Loader size={12} className="animate-spin" />
                                                        : <XCircle size={13} />}
                                                    Reject
                                                </button>
                                            </>
                                        )}
                                        <button onClick={() => setExpandedId(isExpanded ? null : po.id)}
                                            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded detail */}
                                {isExpanded && (
                                    <div className="border-t px-4 pb-4 pt-3 space-y-3"
                                        style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>

                                        {/* Line items */}
                                        {items.length > 0 && (
                                            <div>
                                                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Line Items</div>
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="text-xs text-gray-500 text-left border-b" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                                                            <th className="pb-1.5">Description</th>
                                                            <th className="pb-1.5 text-center w-16">Qty</th>
                                                            <th className="pb-1.5 text-right w-24">Unit Price</th>
                                                            <th className="pb-1.5 text-right w-24">Total</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y" style={{ '--tw-divide-opacity': '1' }}>
                                                        {items.map((item, i) => (
                                                            <tr key={i} className="text-gray-300">
                                                                <td className="py-1.5">{item.name || '—'}</td>
                                                                <td className="py-1.5 text-center">{item.qty}</td>
                                                                <td className="py-1.5 text-right">{formatAmount(parseFloat(item.price || 0))}</td>
                                                                <td className="py-1.5 text-right text-white font-semibold">{formatAmount(item.qty * item.price)}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        {/* Meta row */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                                            {[
                                                ['Department', po.department || '—'],
                                                ['Payment Terms', po.payment_terms || '—'],
                                                ['Subtotal', formatAmount(parseFloat(po.subtotal || 0))],
                                                ['Tax (8%)',  formatAmount(parseFloat(po.tax || 0))],
                                            ].map(([l, v]) => (
                                                <div key={l} className="rounded-lg p-2.5" style={{ background: 'rgba(255,255,255,0.04)' }}>
                                                    <div className="text-gray-500 mb-1">{l}</div>
                                                    <div className="text-white font-semibold">{v}</div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Notes */}
                                        {po.notes && (
                                            <div className="p-3 rounded-lg text-sm text-gray-300"
                                                style={{ background: 'rgba(255,255,255,0.04)' }}>
                                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Notes / Justification</span>
                                                {po.notes}
                                            </div>
                                        )}

                                        {/* Rejection reason (shown after rejecting) */}
                                        {po.status === 'rejected' && po.rejection_note && (
                                            <div className="p-3 rounded-lg text-sm"
                                                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
                                                <span className="text-xs font-bold uppercase tracking-wider block mb-1" style={{ color: '#ef4444' }}>Rejection Reason</span>
                                                <span className="text-red-200">{po.rejection_note}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
