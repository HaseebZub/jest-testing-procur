import React, { useState, useEffect } from 'react';
import {
    ClipboardList, Eye, ChevronDown, ChevronUp, Award,
    XCircle, Clock, CheckCircle, AlertTriangle, Search, Filter, ShoppingCart
} from 'lucide-react';
import { quotationAPI } from '../../../src/services/vendorAPIService';
import { useCurrency } from '../../../src/context/CurrencyContext';

const MOCK_QUOTATIONS = [];

const STATUS_META = {
    Awarded: { color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: Award },
    Rejected: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', icon: XCircle },
    Pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: Clock },
    'Under Review': { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', icon: CheckCircle }
};

function StatusBadge({ status }) {
    const meta = STATUS_META[status] || { color: '#9a9a9a', bg: 'rgba(154,154,154,0.12)', icon: AlertTriangle };
    const Icon = meta.icon;
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '4px 10px', borderRadius: '20px',
            background: meta.bg, color: meta.color,
            fontSize: '12px', fontWeight: '600'
        }}>
            <Icon size={12} />
            {status}
        </span>
    );
}

function QuotationRow({ quot, expanded, onToggle, onViewPO, formatAmountFrom }) {
    const isAwarded = quot.status === 'Awarded';
    return (
        <div style={{
            background: isAwarded ? 'rgba(16,185,129,0.04)' : 'rgba(255,255,255,0.03)', borderRadius: '12px',
            border: isAwarded ? '1px solid rgba(16,185,129,0.15)' : '1px solid rgba(255,255,255,0.07)', marginBottom: '8px', overflow: 'hidden'
        }}>
            {/* Header row */}
            <div
                onClick={onToggle}
                style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '14px 18px', cursor: 'pointer',
                    justifyContent: 'space-between'
                }}
            >
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>{quot.rfqTitle}</span>
                        <span style={{ fontSize: '11px', color: '#6a6a6a', fontFamily: 'monospace' }}>{quot.rfqNumber}</span>
                        <StatusBadge status={quot.status} />
                    </div>
                    <div style={{ display: 'flex', gap: '16px', marginTop: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '12px', color: '#9a9a9a' }}>Submitted: <b style={{ color: '#ccc' }}>{new Date(quot.submittedDate).toLocaleDateString()}</b></span>
                        <span style={{ fontSize: '12px', color: '#9a9a9a' }}>Deadline: <b style={{ color: '#ccc' }}>{new Date(quot.deadline).toLocaleDateString()}</b></span>
                        <span style={{ fontSize: '12px', color: '#9a9a9a' }}>Total: <b style={{ color: '#10b981' }}>{formatAmountFrom(quot.totalAmount, quot.currency)}</b></span>
                    </div>
                </div>
                {expanded ? <ChevronUp size={16} style={{ color: '#6a6a6a', flexShrink: 0 }} /> : <ChevronDown size={16} style={{ color: '#6a6a6a', flexShrink: 0 }} />}
            </div>

            {/* Expanded Detail */}
            {expanded && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '16px 18px 20px' }}>
                    {/* Items table */}
                    <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontSize: '12px', color: '#9a9a9a', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase' }}>Items Quoted</div>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                            <thead>
                                <tr style={{ color: '#6a6a6a' }}>
                                    {['Item', 'Qty', 'Unit Price', 'Total'].map(h => (
                                        <th key={h} style={{ textAlign: 'left', padding: '6px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {(quot.items || []).map((item, i) => (
                                    <tr key={i} style={{ color: '#c0c0c0' }}>
                                        <td style={{ padding: '6px 10px' }}>{item.name}</td>
                                        <td style={{ padding: '6px 10px' }}>{item.qty}</td>
                                        <td style={{ padding: '6px 10px' }}>{formatAmountFrom(item.unitPrice, quot.currency)}</td>
                                        <td style={{ padding: '6px 10px', fontWeight: '600', color: '#fff' }}>{formatAmountFrom(item.total, quot.currency)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Notes */}
                    {quot.notes && (
                        <div style={{ marginBottom: '12px' }}>
                            <span style={{ fontSize: '12px', color: '#9a9a9a', fontWeight: '600' }}>Notes: </span>
                            <span style={{ fontSize: '13px', color: '#c0c0c0' }}>{quot.notes}</span>
                        </div>
                    )}

                    {/* Award info */}
                    {quot.status === 'Awarded' && (
                        <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', padding: '12px 14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                                <Award size={14} style={{ color: '#10b981' }} />
                                <span style={{ fontSize: '13px', fontWeight: '700', color: '#10b981' }}>Awarded{quot.awardDate ? ` on ${new Date(quot.awardDate).toLocaleDateString()}` : ''}</span>
                            </div>
                            {quot.awardReason && <p style={{ fontSize: '12px', color: '#86efac', margin: '0 0 8px' }}>{quot.awardReason}</p>}
                            {onViewPO && (
                                <button onClick={(e) => { e.stopPropagation(); onViewPO(); }} style={{
                                    background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)',
                                    borderRadius: '6px', color: '#34d399', padding: '6px 14px', cursor: 'pointer',
                                    fontSize: '12px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '4px'
                                }}>
                                    <ShoppingCart size={13} /> View Linked PO
                                </button>
                            )}
                        </div>
                    )}

                    {/* Rejection info */}
                    {quot.status === 'Rejected' && (
                        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '12px 14px', marginTop: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <XCircle size={14} style={{ color: '#ef4444' }} />
                                <span style={{ fontSize: '13px', fontWeight: '700', color: '#ef4444' }}>Rejection Reason</span>
                            </div>
                            {quot.rejectionReason && <p style={{ fontSize: '12px', color: '#fca5a5', margin: '0 0 8px' }}>{quot.rejectionReason}</p>}
                            {quot.aiFeedback && (
                                <div style={{ background: 'rgba(59,130,246,0.08)', borderRadius: '6px', padding: '8px 10px' }}>
                                    <span style={{ fontSize: '11px', color: '#60a5fa', fontWeight: '700' }}>🤖 AI Feedback: </span>
                                    <span style={{ fontSize: '12px', color: '#93c5fd' }}>{quot.aiFeedback}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export function QuotationsModule() {
    const { formatAmountFrom } = useCurrency();
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchQuotations();
    }, []);

    const fetchQuotations = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await quotationAPI.getMyBids();
            const mapped = (Array.isArray(data) ? data : data.bids || data.quotations || []).map(b => {
                // Normalize status from backend (lowercase) to display (capitalized)
                const rawStatus = (b.status || 'submitted').toLowerCase();
                const statusMap = {
                    submitted: 'Pending',
                    pending: 'Pending',
                    under_review: 'Under Review',
                    'under review': 'Under Review',
                    accepted: 'Awarded',
                    approved: 'Awarded',
                    awarded: 'Awarded',
                    rejected: 'Rejected',
                    withdrawn: 'Rejected',
                };
                return {
                    id: b.id || b._id,
                    rfqNumber: b.rfq_number || b.rfqNumber || `RFQ-${b.rfq_id}`,
                    rfqTitle: b.rfq_title || b.rfqTitle || b.title || 'RFQ Request',
                    submittedDate: b.submitted_at || b.submittedDate || b.created_at,
                    deadline: b.deadline || b.rfq_deadline,
                    totalAmount: b.total_price || b.totalAmount || b.amount,
                    currency: b.currency || 'PKR',
                    status: statusMap[rawStatus] || 'Pending',
                    awardDate: b.award_date || b.awardDate,
                    awardReason: b.award_reason || b.awardReason,
                    rejectionReason: b.rejection_reason || b.rejectionReason,
                    aiFeedback: b.ai_feedback || b.aiFeedback,
                    items: b.items || b.bid_items || [],
                    notes: b.notes || '',
                    poId: b.po_id || b.poId || null
                };
            });
            setQuotations(mapped);
        } catch (e) {
            console.error('Failed to load quotations:', e);
            setError('Failed to load quotations.');
            setQuotations([]);
        } finally {
            setLoading(false);
        }
    };

    const statuses = ['All', 'Pending', 'Under Review', 'Awarded', 'Rejected'];
    const filtered = quotations.filter(q => {
        const matchFilter = filter === 'All' || q.status === filter;
        const matchSearch = !search || q.rfqTitle?.toLowerCase().includes(search.toLowerCase()) || q.rfqNumber?.toLowerCase().includes(search.toLowerCase());
        return matchFilter && matchSearch;
    });

    const counts = {
        Awarded: quotations.filter(q => q.status === 'Awarded').length,
        Rejected: quotations.filter(q => q.status === 'Rejected').length,
        Pending: quotations.filter(q => q.status === 'Pending').length,
    };
    const winRate = quotations.length > 0 ? Math.round((counts.Awarded / quotations.length) * 100) : 0;

    return (
        <div className="vendor-module">
            <div className="vendor-module-header">
                <div className="vendor-module-title-section">
                    <ClipboardList size={28} />
                    <div>
                        <h1 className="vendor-module-title">My Quotations</h1>
                        <p className="vendor-module-description">Track submitted bids, awards, and rejection feedback</p>
                    </div>
                </div>
            </div>

            {/* KPI Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '14px', margin: '0 0 20px' }}>
                {[
                    { label: 'Total Submitted', value: quotations.length, color: '#3b82f6' },
                    { label: 'Awarded', value: counts.Awarded, color: '#10b981' },
                    { label: 'Rejected', value: counts.Rejected, color: '#ef4444' },
                    { label: 'Pending', value: counts.Pending, color: '#f59e0b' },
                    { label: 'Win Rate', value: `${winRate}%`, color: '#8b5cf6' },
                ].map(k => (
                    <div key={k.label} className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: k.color }}>{k.value}</div>
                        <div style={{ fontSize: '11px', color: '#9a9a9a', textTransform: 'uppercase', marginTop: '4px' }}>{k.label}</div>
                    </div>
                ))}
            </div>

            {/* Filters & Search */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '2px', gap: '2px' }}>
                    {statuses.map(s => (
                        <button key={s} onClick={() => setFilter(s)} style={{
                            padding: '6px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                            fontSize: '12px', fontWeight: '600',
                            background: filter === s ? 'rgba(59,130,246,0.3)' : 'transparent',
                            color: filter === s ? '#60a5fa' : '#9a9a9a', transition: 'all 0.2s'
                        }}>{s}</button>
                    ))}
                </div>
                <div style={{ position: 'relative', marginLeft: 'auto' }}>
                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#6a6a6a' }} />
                    <input
                        value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search RFQ..."
                        style={{
                            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px', color: '#fff', fontSize: '13px',
                            padding: '7px 12px 7px 32px', outline: 'none', width: '220px'
                        }}
                    />
                </div>
            </div>

            {/* List */}
            <div className="vendor-module-content">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#6a6a6a' }}>Loading quotations…</div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#6a6a6a' }}>No quotations found.</div>
                ) : (
                    filtered.map(q => (
                        <QuotationRow
                            key={q.id} quot={q}
                            expanded={expandedId === q.id}
                            onToggle={() => setExpandedId(expandedId === q.id ? null : q.id)}
                            formatAmountFrom={formatAmountFrom}
                            onViewPO={q.status === 'Awarded' ? () => {
                                // Navigate to Purchase Orders module - parent VendorDashboard handles navigation
                                const event = new CustomEvent('vendor-navigate', { detail: { module: 'orders' } });
                                window.dispatchEvent(event);
                            } : null}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

export default QuotationsModule;
