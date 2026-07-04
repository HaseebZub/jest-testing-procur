import React, { useState, useEffect, useCallback } from 'react';
import {
    TrendingUp, TrendingDown, Users, Clock, CheckCircle,
    ShoppingCart, ArrowUpRight, ArrowDownRight,
    FileText, FileQuestion, Receipt, AlertTriangle,
    Bell, AlertCircle, XCircle, ChevronRight, RefreshCw, Loader2
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import POHistoryTable from './POHistoryTable';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const getAuthHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem('authToken') || localStorage.getItem('authToken')}`,
    'Content-Type': 'application/json'
});

// ===== COMPONENTS =====

const iconColors = {
    emerald: '#10B981',
    purple: '#8B5CF6',
    orange: '#F59E0B',
    pink: '#EC4899',
    blue: '#3B82F6',
    cyan: '#06B6D4'
};

const KPICard = ({ icon: Icon, title, value, trend, trendLabel, color, loading }) => {
    const TrendIcon = trend > 0 ? ArrowUpRight : trend < 0 ? ArrowDownRight : ArrowUpRight;
    const trendClass = trend > 0 ? 'up' : trend < 0 ? 'down' : 'up';

    return (
        <div className="dashboard-kpi-card glass-card">
            <div className="kpi-card-header">
                <div
                    className="kpi-icon-wrapper"
                    style={{
                        background: `linear-gradient(135deg, ${iconColors[color]}15 0%, ${iconColors[color]}08 100%)`,
                        border: `1px solid ${iconColors[color]}30`
                    }}
                >
                    <Icon size={24} style={{ color: iconColors[color] }} />
                </div>
                {trend !== undefined && trend !== null && (
                    <div className={`kpi-trend ${trendClass}`}>
                        <TrendIcon size={14} />
                        <span>{trend > 0 ? '+' : ''}{trend}</span>
                    </div>
                )}
            </div>
            <div className="kpi-card-body">
                <h3 className="kpi-value">{loading ? '...' : value}</h3>
                <p className="kpi-title">{title}</p>
                {trendLabel && <p className="kpi-subtitle">{trendLabel}</p>}
            </div>
        </div>
    );
};

const WorkflowPipeline = ({ title, data, totalLabel, loading }) => {
    const total = data.reduce((sum, item) => sum + item.count, 0);

    if (loading) {
        return (
            <div className="glass-card workflow-pipeline">
                <div className="widget-header">
                    <h3 className="widget-title">{title}</h3>
                </div>
                <div style={{ padding: '2rem', textAlign: 'center', color: '#9CA3AF' }}>
                    <Loader2 size={20} className="animate-spin" style={{ margin: '0 auto 8px' }} />
                    Loading...
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card workflow-pipeline">
            <div className="widget-header">
                <h3 className="widget-title">{title}</h3>
                <span className="workflow-total">{total} {totalLabel}</span>
            </div>
            <div className="workflow-stages">
                {data.map((stage, idx) => (
                    <div key={idx} className="workflow-stage">
                        <div className="stage-header">
                            <span className="stage-name">{stage.status}</span>
                            <span className="stage-count">{stage.count}</span>
                        </div>
                        <div className="stage-progress-bar">
                            <div
                                className="stage-progress-fill"
                                style={{
                                    width: total > 0 ? `${Math.round((stage.count / total) * 100)}%` : '0%',
                                    background: stage.color
                                }}
                            />
                        </div>
                        <span className="stage-percentage">
                            {total > 0 ? Math.round((stage.count / total) * 100) : 0}%
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const NotificationItem = ({ notification }) => {
    const typeColors = {
        contract_expiry: '#F59E0B',
        rfq_created: '#3B82F6',
        bid_submitted: '#8B5CF6',
        po_created: '#06B6D4',
        po_approved: '#10B981',
        po_rejected: '#EF4444',
        invoice_submitted: '#EC4899',
        default: '#6B7280'
    };
    const color = typeColors[notification.type] || typeColors.default;
    const timeAgo = getTimeAgo(notification.created_at);

    return (
        <div className="alert-item" style={{ opacity: notification.is_read ? 0.6 : 1 }}>
            <div className="alert-icon" style={{ background: `${color}20` }}>
                <Bell size={18} style={{ color }} />
            </div>
            <div className="alert-content">
                <h4 className="alert-title">{notification.title || notification.type?.replace(/_/g, ' ')}</h4>
                <p className="alert-message">{notification.message}</p>
                <span className="alert-time">{timeAgo}</span>
            </div>
            {!notification.is_read && (
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
            )}
        </div>
    );
};

function getTimeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

// ===== MAIN DASHBOARD =====

const DashboardHome = () => {
    const { formatAmountFrom } = useCurrency();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [contractStats, setContractStats] = useState(null);
    const [rfqTrend, setRfqTrend] = useState([]);
    const [rfqPipeline, setRfqPipeline] = useState([]);
    const [poPipeline, setPoPipeline] = useState([]);
    const [invoicePipeline, setInvoicePipeline] = useState([]);
    const [invoiceTotalCount, setInvoiceTotalCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [vendorCount, setVendorCount] = useState(0);
    const [poAlerts, setPoAlerts] = useState([]);
    const [error, setError] = useState(null);

    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const headers = getAuthHeaders();

            const [statsRes, contractRes, trendRes, rfqRes, poRes, invoiceRes, notifRes, vendorRes] = await Promise.all([
                fetch(`${API}/api/dashboard/statistics`, { headers }).then(r => r.json()).catch(() => null),
                fetch(`${API}/api/contracts/stats`, { headers }).then(r => r.json()).catch(() => null),
                fetch(`${API}/api/dashboard/trend?months=12`, { headers }).then(r => r.json()).catch(() => null),
                fetch(`${API}/api/rfqs`, { headers }).then(r => r.json()).catch(() => []),
                fetch(`${API}/api/pos`, { headers }).then(r => r.json()).catch(() => ({ pos: [] })),
                fetch(`${API}/api/invoice-matching/comparisons`, { headers }).then(r => r.json()).catch(() => ({ comparisons: [] })),
                fetch(`${API}/api/notifications`, { headers }).then(r => r.json()).catch(() => []),
                fetch(`${API}/api/vendors`, { headers }).then(r => r.json()).catch(() => [])
            ]);

            // Dashboard statistics
            if (statsRes) setStats(statsRes);

            // Contract stats
            if (contractRes?.stats) setContractStats(contractRes.stats);

            // RFQ Trend chart
            if (Array.isArray(trendRes)) {
                setRfqTrend(trendRes.map(t => ({ month: t.month, count: parseInt(t.count) || 0 })));
            }

            // RFQ Pipeline from actual RFQ data
            const rfqs = Array.isArray(rfqRes) ? rfqRes : (rfqRes?.rfqs || []);
            const rfqStatusMap = {};
            rfqs.forEach(r => {
                const s = (r.status || 'draft').toLowerCase();
                rfqStatusMap[s] = (rfqStatusMap[s] || 0) + 1;
            });
            setRfqPipeline([
                { status: 'Open', count: rfqStatusMap['open'] || 0, color: '#3B82F6' },
                { status: 'Closed', count: rfqStatusMap['closed'] || 0, color: '#10B981' },
                { status: 'Draft', count: rfqStatusMap['draft'] || 0, color: '#9CA3AF' },
                { status: 'Cancelled', count: rfqStatusMap['cancelled'] || 0, color: '#EF4444' }
            ]);

            // PO Pipeline
            const pos = poRes?.pos || (Array.isArray(poRes) ? poRes : []);
            const poStatusMap = {};
            pos.forEach(p => {
                const s = (p.status || 'pending').toLowerCase();
                poStatusMap[s] = (poStatusMap[s] || 0) + 1;
            });
            setPoPipeline([
                { status: 'Pending', count: poStatusMap['pending'] || 0, color: '#F59E0B' },
                { status: 'Approved', count: poStatusMap['approved'] || 0, color: '#10B981' },
                { status: 'Rejected', count: poStatusMap['rejected'] || 0, color: '#EF4444' },
                { status: 'Completed', count: poStatusMap['completed'] || poStatusMap['delivered'] || 0, color: '#3B82F6' }
            ]);

            // Invoice Pipeline
            const invoices = invoiceRes?.comparisons || (Array.isArray(invoiceRes) ? invoiceRes : []);
            setInvoiceTotalCount(invoiceRes?.count || invoices.length);
            const invStatusMap = {};
            invoices.forEach(inv => {
                const s = (inv.status || 'pending').toLowerCase();
                invStatusMap[s] = (invStatusMap[s] || 0) + 1;
            });
            setInvoicePipeline([
                { status: 'Pending', count: invStatusMap['pending'] || 0, color: '#F59E0B' },
                { status: 'Matched', count: (invStatusMap['matched'] || 0) + (invStatusMap['approved'] || 0) + (invStatusMap['partially_matched'] || 0), color: '#10B981' },
                { status: 'Mismatched', count: (invStatusMap['mismatched'] || 0) + (invStatusMap['flagged'] || 0), color: '#EF4444' },
                { status: 'Reviewed', count: invStatusMap['reviewed'] || 0, color: '#3B82F6' }
            ]);

            // Notifications
            const notifs = Array.isArray(notifRes) ? notifRes : (notifRes?.notifications || []);
            setNotifications(notifs.slice(0, 6));

            // Vendor count
            const vendors = Array.isArray(vendorRes) ? vendorRes : (vendorRes?.vendors || []);
            setVendorCount(vendors.length);

        } catch (err) {
            console.error('Dashboard fetch error:', err);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const handleNewPOAlert = ({ type, po }) => {
        const id = `${po.id}-${type}-${Date.now()}`;
        const msg = type === 'approved'
            ? `✅ Your PO ${po.po_number} has been Approved by Admin`
            : `⚠️ Action Required: PO ${po.po_number} was Rejected${po.rejection_note ? ` — Reason: ${po.rejection_note}` : ''}`;
        setPoAlerts(prev => [{ id, type, msg, po }, ...prev].slice(0, 5));
        if (type === 'approved') {
            setTimeout(() => setPoAlerts(prev => prev.filter(a => a.id !== id)), 10000);
        }
    };

    // Derived KPI values
    const activeRFQs = stats?.activeRFQs?.count ?? 0;
    const rfqTrendVal = stats?.activeRFQs?.trend ?? null;
    const totalBids = stats?.submittedQuotes?.count ?? 0;
    const bidTrend = stats?.submittedQuotes?.trend ?? null;
    const urgentRFQs = stats?.urgentRFQs?.count ?? 0;
    const activeContracts = parseInt(contractStats?.active_count) || 0;
    const totalContracts = parseInt(contractStats?.total_count) || 0;
    const expiringSoon = parseInt(contractStats?.expiring_soon_count) || 0;
    const pendingApproval = parseInt(contractStats?.pending_approval_count) || 0;
    const totalPOs = poPipeline.reduce((s, p) => s + p.count, 0);
    const pendingPOs = poPipeline.find(p => p.status === 'Pending')?.count || 0;
    const totalInvoices = invoiceTotalCount;

    return (
        <div className="dashboard-home-container">
            {/* PO ADMIN DECISIONS ALERT BANNER */}
            {poAlerts.length > 0 && (
                <div className="dashboard-section" style={{ marginBottom: '0' }}>
                    <div className="space-y-2">
                        {poAlerts.map(alert => (
                            <div key={alert.id}
                                className="flex items-start gap-3 px-4 py-3 rounded-xl text-sm font-medium border"
                                style={{
                                    background: alert.type === 'approved' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                    borderColor: alert.type === 'approved' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)',
                                    color: alert.type === 'approved' ? '#4ade80' : '#f87171',
                                }}>
                                <Bell size={15} className="mt-0.5 flex-shrink-0" />
                                <span className="flex-1">{alert.msg}</span>
                                <button
                                    onClick={() => setPoAlerts(prev => prev.filter(a => a.id !== alert.id))}
                                    className="opacity-50 hover:opacity-100 transition-opacity">
                                    <XCircle size={15} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ERROR STATE */}
            {error && (
                <div className="dashboard-section">
                    <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                        <AlertCircle size={24} style={{ color: '#EF4444', margin: '0 auto 8px' }} />
                        <p style={{ color: '#EF4444', marginBottom: '12px' }}>{error}</p>
                        <button onClick={fetchDashboardData}
                            style={{ padding: '6px 16px', borderRadius: '8px', background: 'rgba(99,102,241,0.2)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.3)', cursor: 'pointer' }}>
                            <RefreshCw size={14} style={{ display: 'inline', marginRight: 6 }} /> Retry
                        </button>
                    </div>
                </div>
            )}

            {/* 1. EXECUTIVE OVERVIEW - 6 KPI CARDS */}
            <div className="dashboard-section">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <h2 className="section-title" style={{ marginBottom: 0 }}>Executive Overview</h2>
                    <button onClick={fetchDashboardData} disabled={loading}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: '8px', background: 'rgba(139,92,246,0.1)', color: '#A78BFA', border: '1px solid rgba(139,92,246,0.2)', cursor: 'pointer', fontSize: '12px' }}>
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                        {loading ? 'Loading...' : 'Refresh'}
                    </button>
                </div>
                <div className="dashboard-kpi-row">
                    <KPICard icon={FileQuestion} title="Total RFQs" value={activeRFQs} trend={rfqTrendVal} trendLabel="this month" color="purple" loading={loading} />
                    <KPICard icon={FileText} title="Total Bids" value={totalBids} trend={bidTrend} trendLabel="this month" color="blue" loading={loading} />
                    <KPICard icon={CheckCircle} title="Total Contracts" value={totalContracts} trend={null} trendLabel={`${activeContracts} active · ${expiringSoon} expiring`} color="emerald" loading={loading} />
                    <KPICard icon={ShoppingCart} title="Purchase Orders" value={totalPOs} trend={null} trendLabel={`${pendingPOs} pending approval`} color="cyan" loading={loading} />
                    <KPICard icon={Receipt} title="Invoice Comparisons" value={totalInvoices} trend={null} trendLabel="All time" color="pink" loading={loading} />
                    <KPICard icon={Users} title="Registered Vendors" value={vendorCount} trend={null} trendLabel={`${urgentRFQs} urgent RFQs`} color="orange" loading={loading} />
                </div>
            </div>

            {/* 2. RFQ ACTIVITY TREND + CONTRACT SUMMARY */}
            <div className="dashboard-section">
                <h2 className="section-title">Activity Overview</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }}>
                    {/* RFQ Trend Chart */}
                    <div className="glass-card">
                        <div className="widget-header">
                            <h3 className="widget-title">RFQ Activity — Last 12 Months</h3>
                        </div>
                        <div className="chart-container" style={{ height: '260px' }}>
                            {rfqTrend.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={rfqTrend}>
                                        <defs>
                                            <linearGradient id="rfqGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.1)" vertical={false} />
                                        <XAxis dataKey="month" stroke="#6366F1" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <YAxis stroke="#6366F1" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                                        <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.95)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 12, color: '#fff' }} />
                                        <Area type="monotone" dataKey="count" stroke="#8B5CF6" strokeWidth={2} fill="url(#rfqGrad)" name="RFQs Created" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#6B7280' }}>
                                    {loading ? <><Loader2 size={20} className="animate-spin" style={{ marginRight: 8 }} /> Loading trend data...</> : 'No trend data available'}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contract Summary */}
                    <div className="glass-card">
                        <div className="widget-header">
                            <h3 className="widget-title">Contract Summary</h3>
                        </div>
                        <div style={{ padding: '0.5rem 0' }}>
                            {[
                                { label: 'Active', value: activeContracts, color: '#10B981' },
                                { label: 'Expiring Soon', value: expiringSoon, color: '#F59E0B' },
                                { label: 'Terminated/Expired', value: parseInt(contractStats?.terminated_count) || 0, color: '#EF4444' },
                                { label: 'Pending Approval', value: pendingApproval, color: '#8B5CF6' }
                            ].map((item, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                                        <span style={{ color: '#D1D5DB', fontSize: 14 }}>{item.label}</span>
                                    </div>
                                    <span style={{ color: item.color, fontWeight: 700, fontSize: 18 }}>
                                        {loading ? '...' : item.value}
                                    </span>
                                </div>
                            ))}
                            {contractStats?.total_active_value && (
                                <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
                                    <span style={{ color: '#9CA3AF', fontSize: 12 }}>Total Active Value</span>
                                    <div style={{ color: '#10B981', fontWeight: 700, fontSize: 20 }}>
                                        {formatAmountFrom(contractStats.total_active_value, 'USD')}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. WORKFLOW PIPELINES */}
            <div className="dashboard-section">
                <h2 className="section-title">Operational Workflow Status</h2>
                <div className="workflow-grid">
                    <WorkflowPipeline title="RFQ Pipeline" data={rfqPipeline} totalLabel="RFQs" loading={loading} />
                    <WorkflowPipeline title="Purchase Orders" data={poPipeline} totalLabel="POs" loading={loading} />
                    <WorkflowPipeline title="Invoice Matching" data={invoicePipeline} totalLabel="Invoices" loading={loading} />
                </div>
            </div>

            {/* 4. NOTIFICATIONS */}
            <div className="dashboard-section">
                <h2 className="section-title">Recent Notifications</h2>
                <div className="glass-card">
                    {notifications.length > 0 ? (
                        <div className="alerts-list">
                            {notifications.map((n, i) => (
                                <NotificationItem key={n.id || i} notification={n} />
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#6B7280' }}>
                            {loading ? (
                                <><Loader2 size={20} className="animate-spin" style={{ margin: '0 auto 8px' }} /> Loading notifications...</>
                            ) : (
                                <>
                                    <Bell size={24} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                                    <p>No notifications yet</p>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* 5. RECENT PURCHASE ORDERS */}
            <div className="dashboard-section">
                <POHistoryTable onNewAlert={handleNewPOAlert} />
            </div>
        </div>
    );
};

export default DashboardHome;
