import React, { useState, useEffect } from 'react';
import {
    DollarSign, ArrowUpRight, ShoppingCart, FileText,
    FileCheck, Award, Bell,
    AlertTriangle, CheckCircle, Clock
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN = () => sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');

const DEFAULT_STATS = {
    activeRFQs: 0, awardedRFQs: 0, pendingRFQs: 0,
    rejectedQuotations: 0,
    invoicesSubmitted: 0, invoicesApproved: 0,
    contractCount: 0, performanceScore: 0
};

function MiniKPI({ label, value, color = '#3b82f6', icon: Icon }) {
    return (
        <div className="glass-card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
                width: '40px', height: '40px', borderRadius: '10px',
                background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
                <Icon size={20} style={{ color }} />
            </div>
            <div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: '#fff' }}>{value}</div>
                <div style={{ fontSize: '11px', color: '#9a9a9a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
            </div>
        </div>
    );
}

function QuickAction({ label, description, icon: Icon, color, onClick }) {
    return (
        <button onClick={onClick} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px', padding: '14px 16px', color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left',
            width: '100%', transition: 'all 0.2s'
        }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = color; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
        >
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} style={{ color }} />
            </div>
            <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '2px' }}>{label}</div>
                <div style={{ fontSize: '11px', color: '#6a6a6a' }}>{description}</div>
            </div>
            <ArrowUpRight size={14} style={{ color: '#6a6a6a' }} />
        </button>
    );
}

const VendorDashboardHome = ({ setActiveModule }) => {
    const [stats, setStats] = useState(DEFAULT_STATS);
    const [performanceData, setPerformanceData] = useState([]);
    const [bidTrendData, setBidTrendData] = useState([]);
    const [invoiceData, setInvoiceData] = useState([]);
    const [loadingStats, setLoadingStats] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        const token = TOKEN();
        if (!token) { setLoadingStats(false); return; }

        try {
            const res = await fetch(`${API_BASE}/dashboard/vendor-stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const d = await res.json();
                setStats({
                    activeRFQs: d.active_rfqs ?? 0,
                    awardedRFQs: d.awarded_rfqs ?? 0,
                    pendingRFQs: d.pending_rfqs ?? 0,
                    rejectedQuotations: d.rejected_quotations ?? 0,
                    invoicesSubmitted: d.invoices_submitted ?? 0,
                    invoicesApproved: d.invoices_approved ?? 0,
                    contractCount: d.contract_count ?? 0,
                    performanceScore: d.performance_score ?? 0,
                });

                // Build invoice chart from invoice_stats breakdown
                if (d.invoice_stats && d.invoice_stats.length > 0) {
                    const statusMap = {};
                    d.invoice_stats.forEach(s => { statusMap[s.status] = parseInt(s.count); });
                    setInvoiceData([
                        { label: 'Approved', count: statusMap['approved'] || statusMap['paid'] || 0 },
                        { label: 'Pending', count: statusMap['pending'] || 0 },
                        { label: 'Rejected', count: statusMap['rejected'] || 0 },
                    ]);
                }

                // Build bid trend chart
                if (d.bid_trend && d.bid_trend.length > 0) {
                    setBidTrendData(d.bid_trend.map(b => ({ month: b.month, bids: parseInt(b.count) })));
                }
            }
        } catch (e) { /* use defaults */ }

        // Performance trend from vendor-performance API
        try {
            const res2 = await fetch(`${API_BASE}/vendor-performance/trend`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res2.ok) {
                const trend = await res2.json();
                if (Array.isArray(trend) && trend.length > 0) {
                    setPerformanceData(trend);
                }
            }
        } catch (e) { /* use empty */ }

        setLoadingStats(false);
    };

    const navigate = (module) => setActiveModule && setActiveModule(module);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* ─── KPI Grid ─────────────────────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                <MiniKPI label="Active RFQs" value={stats.activeRFQs} icon={FileText} color="#3b82f6" />
                <MiniKPI label="Awarded Bids" value={stats.awardedRFQs} icon={CheckCircle} color="#10b981" />
                <MiniKPI label="Pending Bids" value={stats.pendingRFQs} icon={Clock} color="#f59e0b" />
                <MiniKPI label="Rejected Bids" value={stats.rejectedQuotations} icon={AlertTriangle} color="#ef4444" />
                <MiniKPI label="Invoices Submitted" value={stats.invoicesSubmitted} icon={DollarSign} color="#06b6d4" />
                <MiniKPI label="Invoices Approved" value={stats.invoicesApproved} icon={CheckCircle} color="#22c55e" />
                <MiniKPI label="Contracts" value={stats.contractCount} icon={FileCheck} color="#f97316" />
                <MiniKPI label="Performance Score" value={stats.performanceScore ? `${stats.performanceScore}%` : '—'} icon={Award} color="#a855f7" />
            </div>

            {/* ─── Charts Row ───────────────────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
                {/* Performance Trend */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Performance Trend</div>
                    <div style={{ fontSize: '12px', color: '#6a6a6a', marginBottom: '20px' }}>Delivery & Quality over 6 months</div>
                    <div style={{ height: '200px' }}>
                        {performanceData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={performanceData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                                    <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.95)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', fontSize: '12px' }} />
                                    <Line type="monotone" dataKey="delivery" name="Delivery %" stroke="#4caf50" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                                    <Line type="monotone" dataKey="quality" name="Quality %" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6a6a6a', fontSize: '13px' }}>
                                No performance data yet — submit bids & invoices to see trends
                            </div>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '12px' }}>
                        {[['Delivery', '#4caf50'], ['Quality', '#3b82f6']].map(([l, c]) => (
                            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: '10px', height: '3px', background: c, borderRadius: '2px' }} />
                                <span style={{ fontSize: '11px', color: '#9a9a9a' }}>{l}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Monthly Bid Trend */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Monthly Bid Activity</div>
                    <div style={{ fontSize: '12px', color: '#6a6a6a', marginBottom: '20px' }}>Bids submitted per month</div>
                    <div style={{ height: '200px' }}>
                        {bidTrendData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={bidTrendData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                                    <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.95)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px' }} />
                                    <Bar dataKey="bids" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6a6a6a', fontSize: '13px' }}>
                                No bid data yet
                            </div>
                        )}
                    </div>
                </div>

                {/* Invoice Status Breakdown */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Invoice Status</div>
                    <div style={{ fontSize: '12px', color: '#6a6a6a', marginBottom: '20px' }}>Approved vs Pending vs Rejected</div>
                    <div style={{ height: '200px' }}>
                        {invoiceData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={invoiceData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="label" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                                    <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.95)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px' }} />
                                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                        {invoiceData.map((entry, i) => {
                                            const colors = { Approved: '#10b981', Pending: '#f59e0b', Rejected: '#ef4444' };
                                            return <Cell key={i} fill={colors[entry.label] || '#3b82f6'} />;
                                        })}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6a6a6a', fontSize: '13px' }}>
                                No invoices yet
                            </div>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '12px' }}>
                        {[['Approved', '#10b981'], ['Pending', '#f59e0b'], ['Rejected', '#ef4444']].map(([l, c]) => (
                            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: '10px', height: '10px', background: c, borderRadius: '2px' }} />
                                <span style={{ fontSize: '11px', color: '#9a9a9a' }}>{l}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ─── Quick Actions ────────────────────────────────────────────── */}
            <div className="glass-card" style={{ padding: '24px' }}>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff', marginBottom: '16px' }}>Quick Actions</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
                    <QuickAction label="RFQ / Quotations" description="Browse RFQs & track your bids" icon={FileText} color="#3b82f6" onClick={() => navigate('rfqs')} />
                    <QuickAction label="Upload Invoice" description="Submit new payment invoice" icon={DollarSign} color="#10b981" onClick={() => navigate('invoices')} />
                    <QuickAction label="Purchase Orders" description="View POs issued to you" icon={ShoppingCart} color="#f59e0b" onClick={() => navigate('orders')} />
                    <QuickAction label="Contracts" description="View active contracts & SLAs" icon={FileCheck} color="#f97316" onClick={() => navigate('contracts')} />
                    <QuickAction label="Notifications" description="View all alerts & updates" icon={Bell} color="#a855f7" onClick={() => navigate('notifications')} />
                </div>
            </div>
        </div>
    );
};

export default VendorDashboardHome;
