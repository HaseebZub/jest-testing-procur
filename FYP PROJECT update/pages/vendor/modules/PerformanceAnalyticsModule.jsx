import React, { useState, useEffect } from 'react';
import { TrendingUp, Award, Clock, Target, Star, Activity } from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { performanceAPI } from '../../../src/services/vendorAPIService';

const KPICard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="glass-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={22} style={{ color }} />
            </div>
        </div>
        <div style={{ fontSize: '32px', fontWeight: '800', color: '#fff', marginBottom: '4px' }}>{value}</div>
        <div style={{ fontSize: '13px', color: '#9a9a9a', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{title}</div>
        {subtitle && <div style={{ fontSize: '11px', color: '#6a6a6a', marginTop: '4px' }}>{subtitle}</div>}
    </div>
);

export function PerformanceAnalyticsModule() {
    const [kpis, setKpis] = useState({ delivery: 0, quality: 0, timeliness: 0, overall: 0 });
    const [rawStats, setRawStats] = useState({});
    const [trendData, setTrendData] = useState([]);
    const [radarData, setRadarData] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPerformance();
    }, []);

    const fetchPerformance = async () => {
        try {
            const [perfRes, trendRes] = await Promise.allSettled([
                performanceAPI.getMyPerformance(),
                performanceAPI.getPerformanceTrend()
            ]);

            if (perfRes.status === 'fulfilled' && perfRes.value) {
                const d = perfRes.value;
                const delivery = d.delivery_performance ?? 0;
                const quality = d.quality_rating ?? 0;
                const timeliness = d.timeliness_score ?? 0;
                const overall = d.overall_score ?? 0;
                setKpis({ delivery, quality, timeliness, overall });
                setRawStats(d);

                setRadarData([
                    { metric: 'Delivery', value: delivery },
                    { metric: 'Quality', value: quality },
                    { metric: 'Timeliness', value: timeliness },
                    { metric: 'Overall', value: overall }
                ]);
            } else {
                setError('Performance data unavailable. Submit bids and invoices to generate scores.');
            }

            if (trendRes.status === 'fulfilled') {
                const t = Array.isArray(trendRes.value) ? trendRes.value : [];
                if (t.length > 0) {
                    setTrendData(t);
                    // Show all 6 months; use 0 for months with no data
                    const monthly = t.map(m => {
                        const d = m.delivery ?? 0;
                        const q = m.quality ?? 0;
                        const score = (d > 0 || q > 0) ? Math.round((d + q) / ((d > 0 ? 1 : 0) + (q > 0 ? 1 : 0))) : 0;
                        return { month: m.month, score };
                    });
                    setMonthlyData(monthly);
                }
            }
        } catch (e) {
            console.error('Failed to load performance data:', e);
            setError('Could not load performance data.');
        } finally {
            setLoading(false);
        }
    };

    const hasData = kpis.delivery > 0 || kpis.quality > 0 || kpis.overall > 0;

    const insights = [];
    if (!hasData) {
        insights.push({ icon: '📊', text: 'No performance data yet. Submit bids and invoices to start tracking your scores.', color: '#6a6a6a' });
    } else {
        if (kpis.delivery >= 90) {
            insights.push({ icon: '✓', text: `Your delivery performance is at ${kpis.delivery}% — above the 90% target.`, color: '#4caf50' });
        } else if (kpis.delivery >= 60) {
            insights.push({ icon: '⚠️', text: `Delivery performance at ${kpis.delivery}%. Focus on winning more bids to improve.`, color: '#ffc107' });
        } else if (kpis.delivery > 0) {
            insights.push({ icon: '❌', text: `Delivery performance is low at ${kpis.delivery}%. High Risk Vendor — immediate improvement needed.`, color: '#f44336' });
        }

        if (kpis.quality >= 90) {
            insights.push({ icon: '✓', text: `Quality rating is excellent at ${kpis.quality}%.`, color: '#4caf50' });
        } else if (kpis.quality > 0) {
            insights.push({ icon: '⚠️', text: `Quality rating at ${kpis.quality}%. Get more invoices approved to raise this score.`, color: '#ffc107' });
        }

        insights.push({
            icon: '📈',
            text: `Overall performance score: ${kpis.overall}% — ${kpis.overall >= 90 ? 'Excellent' : kpis.overall >= 60 ? 'Good, room for improvement' : 'Needs attention'}.`,
            color: '#3b82f6'
        });

        if (rawStats.avg_delay_days > 0) {
            insights.push({ icon: '🕐', text: `Average delivery time from your bids: ${rawStats.avg_delay_days} days.`, color: '#06b6d4' });
        }
    }

    return (
        <div className="space-y-6">
            {error && (
                <div style={{ padding: '12px 16px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '10px', color: '#f59e0b', fontSize: '13px' }}>
                    {error}
                </div>
            )}

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                <KPICard title="Delivery Performance" value={loading ? '…' : `${kpis.delivery}%`} icon={Clock} color="#3b82f6"
                    subtitle={rawStats.total_bids ? `${rawStats.awarded_bids}/${rawStats.total_bids} bids awarded` : null} />
                <KPICard title="Quality Rating" value={loading ? '…' : `${kpis.quality}%`} icon={Award} color="#10b981"
                    subtitle={rawStats.total_invoices ? `${rawStats.approved_invoices}/${rawStats.total_invoices} invoices approved` : null} />
                <KPICard title="Timeliness Score" value={loading ? '…' : `${kpis.timeliness}%`} icon={Activity} color="#06b6d4"
                    subtitle={rawStats.avg_delay_days ? `Avg ${rawStats.avg_delay_days} day delivery` : null} />
                <KPICard title="Overall Score" value={loading ? '…' : `${kpis.overall}%`} icon={Star} color="#ffc107" />
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
                {/* Performance Trends */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', margin: '0 0 4px' }}>Performance Trends</h3>
                    <p style={{ fontSize: '12px', color: '#6a6a6a', marginBottom: '20px' }}>Delivery & Quality over 6 months</p>
                    <div style={{ height: '280px' }}>
                        {trendData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={trendData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                                    <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.95)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px' }} />
                                    <Line type="monotone" dataKey="delivery" name="Delivery %" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                                    <Line type="monotone" dataKey="quality" name="Quality %" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6a6a6a', fontSize: '13px' }}>
                                No trend data yet — submit bids & invoices over multiple months
                            </div>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: '16px', marginTop: '12px', justifyContent: 'center' }}>
                        {[['Delivery', '#3b82f6'], ['Quality', '#10b981']].map(([l, c]) => (
                            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <div style={{ width: '12px', height: '3px', background: c, borderRadius: '2px' }} />
                                <span style={{ fontSize: '12px', color: '#9a9a9a' }}>{l}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Radar Chart */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', margin: '0 0 4px' }}>Performance Matrix</h3>
                    <p style={{ fontSize: '12px', color: '#6a6a6a', marginBottom: '20px' }}>Multi-dimensional performance assessment</p>
                    <div style={{ height: '280px' }}>
                        {hasData ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart data={radarData}>
                                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                    <PolarAngleAxis dataKey="metric" tick={{ fill: '#9a9a9a', fontSize: 12 }} />
                                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#6a6a6a', fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                                    <Radar name="Performance" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} strokeWidth={2} />
                                </RadarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6a6a6a', fontSize: '13px' }}>
                                No data available yet
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Monthly Bar */}
            <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', margin: '0 0 4px' }}>Monthly Overall Score</h3>
                <p style={{ fontSize: '12px', color: '#6a6a6a', marginBottom: '20px' }}>Aggregate performance rating by month</p>
                <div style={{ height: '240px' }}>
                    {monthlyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
                                <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.95)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px' }} />
                                <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                                    {monthlyData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill="#3b82f6" />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6a6a6a', fontSize: '13px' }}>
                            No monthly data yet
                        </div>
                    )}
                </div>
            </div>

            {/* AI Insights */}
            <div className="glass-card" style={{ padding: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg,rgba(59,130,246,0.2),rgba(139,92,246,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Target size={20} style={{ color: '#3b82f6' }} />
                    </div>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', margin: 0 }}>AI-Generated Insights</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {insights.map((ins, i) => (
                        <div key={i} style={{
                            display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px',
                            background: 'rgba(255,255,255,0.02)', borderRadius: '12px',
                            border: `1px solid rgba(255,255,255,0.05)`, borderLeft: `3px solid ${ins.color}`
                        }}>
                            <span style={{ fontSize: '16px', flexShrink: 0 }}>{ins.icon}</span>
                            <span style={{ fontSize: '14px', color: '#c0c0c0', lineHeight: '1.5' }}>{ins.text}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default PerformanceAnalyticsModule;
