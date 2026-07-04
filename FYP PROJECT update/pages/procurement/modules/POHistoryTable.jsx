import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Package, RefreshCw, ExternalLink, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const statusConfig = {
    pending:  { label: 'Pending',  style: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30', icon: Clock },
    approved: { label: 'Approved', style: 'bg-green-500/20  text-green-400  border border-green-500/30',  icon: CheckCircle },
    rejected: { label: 'Rejected', style: 'bg-red-500/20    text-red-400    border border-red-500/30',    icon: AlertTriangle },
};

export default function POHistoryTable({ onNewAlert }) {
    const { formatAmountFrom } = useCurrency();
    const [pos, setPos]           = useState([]);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const prevStatusMap = useRef({});  // track prior statuses for change detection

    const fetchPOs = async (isRefresh = false) => {
        try {
            isRefresh ? setRefreshing(true) : setLoading(true);
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const res = await axios.get(`${API_BASE}/api/pos?limit=10`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const newPOs = res.data.pos || [];

            // Detect status changes since last fetch → emit notification
            newPOs.forEach(po => {
                const prev = prevStatusMap.current[po.id];
                if (prev && prev !== po.status && onNewAlert) {
                    if (po.status === 'approved') {
                        onNewAlert({ type: 'approved', po });
                    } else if (po.status === 'rejected') {
                        onNewAlert({ type: 'rejected', po });
                    }
                }
                prevStatusMap.current[po.id] = po.status;
            });

            setPos(newPOs);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load purchase orders');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Initial load
    useEffect(() => { fetchPOs(); }, []);

    // Poll every 30s so status updates appear without manual refresh
    useEffect(() => {
        const interval = setInterval(() => fetchPOs(true), 30000);
        return () => clearInterval(interval);
    }, []);

    const formatDate = (dateStr) =>
        dateStr ? new Date(dateStr).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    return (
        <div className="glass-card overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-xl">
                        <Package size={16} className="text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-base">Recent Purchase Orders</h3>
                        <p className="text-gray-500 text-xs mt-0.5">Live from database · auto-refreshes every 30s</p>
                    </div>
                </div>
                <button
                    onClick={() => fetchPOs(true)}
                    disabled={refreshing}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white text-xs font-medium transition-all"
                >
                    <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="flex items-center gap-3 text-gray-400">
                        <div className="animate-spin h-5 w-5 border-2 border-blue-400 border-t-transparent rounded-full" />
                        <span className="text-sm">Loading purchase orders...</span>
                    </div>
                </div>
            ) : error ? (
                <div className="flex items-center justify-center py-12">
                    <p className="text-red-400 text-sm">{error}</p>
                </div>
            ) : pos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-2">
                    <Package size={32} className="text-gray-600" />
                    <p className="text-gray-500 text-sm">No purchase orders yet</p>
                    <p className="text-gray-600 text-xs">Submit a PO from Vendor Comparison to see it here</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/10">
                                <th className="text-left py-3 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">PO Number</th>
                                <th className="text-left py-3 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Vendor</th>
                                <th className="text-right py-3 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                                <th className="text-center py-3 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">AI Verify</th>
                                <th className="text-center py-3 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                <th className="text-center py-3 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {pos.map((po) => {
                                const sc = statusConfig[po.status] || statusConfig.pending;
                                const StatusIcon = sc.icon;
                                const hasAI = po.ai_reference && po.ai_reference.trim().length > 0;
                                return (
                                    <React.Fragment key={po.id}>
                                        <tr className="hover:bg-white/5 transition-colors duration-150 group">
                                            {/* PO Number */}
                                            <td className="py-4 px-5">
                                                <span className="font-mono text-sm font-bold text-blue-400">
                                                    {po.po_number}
                                                </span>
                                            </td>
                                            {/* Vendor */}
                                            <td className="py-4 px-5">
                                                <div>
                                                    <span className="text-white text-sm font-medium">{po.vendor_name}</span>
                                                    {po.department && (
                                                        <p className="text-gray-500 text-xs mt-0.5">{po.department}</p>
                                                    )}
                                                </div>
                                            </td>
                                            {/* Amount */}
                                            <td className="py-4 px-5 text-right">
                                                <span className="text-white font-semibold text-sm">
                                                    {formatAmountFrom(po.total_amount, po.currency || 'USD')}
                                                </span>
                                            </td>
                                            {/* AI Verify */}
                                            <td className="py-4 px-5 text-center">
                                                {hasAI ? (
                                                    <span
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold cursor-default"
                                                        style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}
                                                        title={po.ai_reference}
                                                    >
                                                        <Sparkles size={10} /> AI-Verified
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-600 text-sm">—</span>
                                                )}
                                            </td>
                                            {/* Status */}
                                            <td className="py-4 px-5 text-center">
                                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${sc.style}`}>
                                                    <StatusIcon size={10} /> {sc.label}
                                                </span>
                                            </td>
                                            {/* Date */}
                                            <td className="py-4 px-5 text-center">
                                                <span className="text-gray-400 text-xs">{formatDate(po.created_at)}</span>
                                            </td>
                                        </tr>
                                        {/* Rejection note row */}
                                        {po.status === 'rejected' && po.rejection_note && (
                                            <tr className="bg-red-500/5">
                                                <td colSpan={6} className="px-5 py-2.5">
                                                    <div className="flex items-start gap-2 text-xs">
                                                        <AlertTriangle size={13} className="text-red-400 mt-0.5 flex-shrink-0" />
                                                        <div>
                                                            <span className="text-red-400 font-bold">Rejection Reason: </span>
                                                            <span className="text-red-300">{po.rejection_note}</span>
                                                            {po.reviewed_by_name && (
                                                                <span className="text-gray-500 ml-2">
                                                                    — by {po.reviewed_by_name.replace(/\b\w/g, c => c.toUpperCase())}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Footer */}
            {pos.length > 0 && (
                <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-gray-500 text-xs">Showing {pos.length} most recent POs</span>
                    <span className="text-gray-600 text-xs">Auto-refreshes every 30s</span>
                </div>
            )}
        </div>
    );
}
