import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Users, Building2, UserCog, ClipboardList, FileSignature, FileCheck,
    AlertTriangle, Clock, TrendingUp, TrendingDown, Activity,
    CheckCircle, XCircle, RefreshCw, Plus, Eye, Settings, Shield
} from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import apiClient from '../../../src/services/apiClient';

const MONTH_WINDOW = 6;

const DEFAULT_SYSTEM_USAGE = [
    { month: 'Jan', users: 0, actions: 0 },
    { month: 'Feb', users: 0, actions: 0 },
    { month: 'Mar', users: 0, actions: 0 },
    { month: 'Apr', users: 0, actions: 0 },
    { month: 'May', users: 0, actions: 0 },
    { month: 'Jun', users: 0, actions: 0 },
];

const DEFAULT_VENDOR_RISK = [
    { name: 'Low Risk', value: 0, color: '#4caf50' },
    { name: 'Medium Risk', value: 0, color: '#ff9800' },
    { name: 'High Risk', value: 0, color: '#f44336' },
];

const DEFAULT_RFQ_RESPONSE = [
    { month: 'Jan', rate: 0 },
    { month: 'Feb', rate: 0 },
    { month: 'Mar', rate: 0 },
    { month: 'Apr', rate: 0 },
    { month: 'May', rate: 0 },
    { month: 'Jun', rate: 0 },
];

const DEFAULT_CONTRACT_EXPIRY = [
    { month: 'Jan', expiring: 0 },
    { month: 'Feb', expiring: 0 },
    { month: 'Mar', expiring: 0 },
    { month: 'Apr', expiring: 0 },
    { month: 'May', expiring: 0 },
    { month: 'Jun', expiring: 0 },
];

const normalizeApiArray = (payload, keys = []) => {
    if (Array.isArray(payload)) return payload;
    for (const key of keys) {
        if (Array.isArray(payload?.[key])) return payload[key];
    }
    return [];
};

const toMonthKey = (dateValue) => {
    const dt = new Date(dateValue);
    if (Number.isNaN(dt.getTime())) return null;
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
};

const toMonthLabel = (dateValue) => {
    const dt = new Date(dateValue);
    if (Number.isNaN(dt.getTime())) return 'N/A';
    return dt.toLocaleDateString('en-US', { month: 'short' });
};

const getMonthBuckets = (windowSize = MONTH_WINDOW) => {
    const now = new Date();
    const buckets = [];

    for (let i = windowSize - 1; i >= 0; i--) {
        const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
        buckets.push({
            key,
            label: dt.toLocaleDateString('en-US', { month: 'short' }),
            date: dt,
        });
    }

    return buckets;
};

const formatTrendValue = (value) => {
    const numeric = Number(value || 0);
    if (numeric > 0) return `+${numeric}`;
    return `${numeric}`;
};

const getTrendDirection = (value) => {
    const numeric = Number(value || 0);
    if (numeric > 0) return 'up';
    if (numeric < 0) return 'down';
    return 'neutral';
};

const getRelativeTime = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return 'Just now';

    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;

    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
};

const detectActivityType = (entry = {}) => {
    const severity = String(entry.severity || '').toLowerCase();
    const action = String(entry.action || '').toLowerCase();

    if (severity === 'error') return 'error';
    if (severity === 'warning') return 'warning';
    if (action === 'approve' || action === 'approved' || action === 'create') return 'success';
    return 'info';
};

const monthCountFromItems = (items, fieldName) => {
    const buckets = getMonthBuckets();
    const countsByMonth = new Map(buckets.map((item) => [item.key, 0]));

    for (const item of items) {
        const monthKey = toMonthKey(item?.[fieldName]);
        if (monthKey && countsByMonth.has(monthKey)) {
            countsByMonth.set(monthKey, (countsByMonth.get(monthKey) || 0) + 1);
        }
    }

    return buckets.map((bucket) => ({
        month: bucket.label,
        count: countsByMonth.get(bucket.key) || 0,
    }));
};

const KPICard = ({ title, value, icon: Icon, trend, trendValue, delay, subtext }) => (
    <div className="glass-card kpi-card fade-up" style={{ animationDelay: `${delay}s` }}>
        <div className="kpi-header">
            <div className="kpi-icon-wrapper">
                <Icon size={20} />
            </div>
            {trend && (
                <div className={`kpi-trend ${trend === 'up' ? 'positive' : trend === 'down' ? 'negative' : ''}`}>
                    {trend === 'up' ? <TrendingUp size={12} /> : trend === 'down' ? <TrendingDown size={12} /> : null}
                    {trendValue}
                </div>
            )}
        </div>
        <div>
            <div className="kpi-value">{value}</div>
            <div className="kpi-label">{title}</div>
            {subtext && <div className="text-xs text-gray-500 mt-1">{subtext}</div>}
        </div>
    </div>
);

const QuickActionButton = ({ icon: Icon, label, onClick, variant = 'default' }) => (
    <button className="quick-action-btn" onClick={onClick}>
        <Icon size={16} />
        {label}
    </button>
);

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass-card" style={{ padding: '12px 16px', minWidth: '120px' }}>
                <p className="text-gray-300 font-medium mb-2">{label}</p>
                {payload.map((entry, index) => (
                    <p key={index} className="text-sm" style={{ color: entry.color }}>
                        {entry.name}: {entry.value}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export default function AdminDashboardHome({ onNavigateModule }) {
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [kpis, setKpis] = useState({
        totalUsers: 0,
        usersTrend: 0,
        totalVendors: 0,
        vendorsTrend: 0,
        procurementOfficers: 0,
        officersTrend: 0,
        activeRFQs: 0,
        rfqTrend: 0,
        activeContracts: 0,
        contractsTrend: 0,
        invoicesProcessed: 0,
        invoicesTrend: 0,
        highRiskVendors: 0,
        highRiskTrend: 0,
        pendingApprovals: 0,
        pendingTrend: 0,
    });
    const [systemUsageData, setSystemUsageData] = useState(DEFAULT_SYSTEM_USAGE);
    const [vendorRiskData, setVendorRiskData] = useState(DEFAULT_VENDOR_RISK);
    const [rfqResponseData, setRfqResponseData] = useState(DEFAULT_RFQ_RESPONSE);
    const [contractExpiryData, setContractExpiryData] = useState(DEFAULT_CONTRACT_EXPIRY);
    const [recentActivities, setRecentActivities] = useState([]);

    const fetchDashboardData = useCallback(async () => {
        setRefreshing(true);

        try {
            const [
                usersRes,
                vendorsRes,
                dashboardStatsRes,
                contractsStatsRes,
                contractsRes,
                auditLogsRes,
                rfqsRes,
                invoiceComparisonsRes,
                vendorMasterRes,
                pendingPORes,
            ] = await Promise.all([
                apiClient.get('/users').catch(() => ({ data: {} })),
                apiClient.get('/vendors').catch(() => ({ data: [] })),
                apiClient.get('/dashboard/statistics').catch(() => ({ data: {} })),
                apiClient.get('/contracts/stats').catch(() => ({ data: {} })),
                apiClient.get('/contracts').catch(() => ({ data: {} })),
                apiClient.get('/audit-logs?limit=100&page=1').catch(() => ({ data: {} })),
                apiClient.get('/rfqs').catch(() => ({ data: [] })),
                apiClient.get('/invoice-matching/comparisons').catch(() => ({ data: {} })),
                apiClient.get('/admin/vendor-master').catch(() => ({ data: {} })),
                apiClient.get('/pos?status=pending').catch(() => ({ data: {} })),
            ]);

            const users = normalizeApiArray(usersRes.data, ['users']);
            const vendors = normalizeApiArray(vendorsRes.data, ['vendors']);
            const dashboardStats = dashboardStatsRes.data || {};
            const contractStats = contractsStatsRes.data?.stats || {};
            const contracts = normalizeApiArray(contractsRes.data, ['contracts']);
            const auditLogs = normalizeApiArray(auditLogsRes.data, ['logs']);
            const rfqs = normalizeApiArray(rfqsRes.data, ['rfqs']);
            const comparisons = normalizeApiArray(invoiceComparisonsRes.data, ['comparisons']);
            const vendorMaster = normalizeApiArray(vendorMasterRes.data, ['vendors']);
            const pendingPOs = Number(pendingPORes.data?.count || 0);

            const thisMonthStart = new Date();
            thisMonthStart.setDate(1);
            thisMonthStart.setHours(0, 0, 0, 0);

            const previousMonthStart = new Date(thisMonthStart.getFullYear(), thisMonthStart.getMonth() - 1, 1);
            const previousMonthEnd = new Date(thisMonthStart.getTime() - 1);

            const toInRangeCount = (items, fieldName, startDate, endDate = new Date()) =>
                items.filter((entry) => {
                    const date = new Date(entry?.[fieldName]);
                    return !Number.isNaN(date.getTime()) && date >= startDate && date <= endDate;
                }).length;

            const usersThisMonth = toInRangeCount(users, 'created_at', thisMonthStart);
            const vendorsThisMonth = toInRangeCount(vendors, 'created_at', thisMonthStart);
            const officers = users.filter((u) => {
                const normalizedRole = String(u?.role || '').toLowerCase().replace(/\s+/g, '_');
                return normalizedRole === 'procurement_officer';
            });
            const officersThisMonth = toInRangeCount(officers, 'created_at', thisMonthStart);
            const officersPreviousMonth = toInRangeCount(officers, 'created_at', previousMonthStart, previousMonthEnd);

            const invoicesTotal = comparisons.length;
            const invoicesThisMonth = toInRangeCount(comparisons, 'created_at', thisMonthStart);
            const invoicesPreviousMonth = toInRangeCount(comparisons, 'created_at', previousMonthStart, previousMonthEnd);

            const highRiskVendors = vendorMaster.filter(
                (vendor) => String(vendor?.risk_label || '').toLowerCase() === 'high'
            );

            const highRiskTrend = 0;
            const pendingApprovals = Number(contractStats.pending_approval_count || 0) + pendingPOs;
            const pendingTrend = 0;

            setKpis({
                totalUsers: users.length,
                usersTrend: usersThisMonth,
                totalVendors: vendors.length || vendorMaster.length,
                vendorsTrend: vendorsThisMonth,
                procurementOfficers: officers.length,
                officersTrend: officersThisMonth - officersPreviousMonth,
                activeRFQs: Number(dashboardStats?.activeRFQs?.count || rfqs.length),
                rfqTrend: Number(dashboardStats?.activeRFQs?.trend || 0),
                activeContracts: Number(contractStats.active_count || 0),
                contractsTrend: Number(contractStats.expiring_soon_count || 0),
                invoicesProcessed: invoicesTotal,
                invoicesTrend: invoicesThisMonth - invoicesPreviousMonth,
                highRiskVendors: highRiskVendors.length,
                highRiskTrend,
                pendingApprovals,
                pendingTrend,
            });

            const usageBuckets = getMonthBuckets();
            const eventsByMonth = new Map(usageBuckets.map((bucket) => [bucket.key, 0]));
            const usersByMonth = new Map(usageBuckets.map((bucket) => [bucket.key, new Set()]));

            for (const log of auditLogs) {
                const key = toMonthKey(log?.created_at);
                if (key && eventsByMonth.has(key)) {
                    eventsByMonth.set(key, (eventsByMonth.get(key) || 0) + 1);
                    if (log?.user_id) {
                        usersByMonth.get(key).add(log.user_id);
                    }
                }
            }

            setSystemUsageData(
                usageBuckets.map((bucket) => ({
                    month: bucket.label,
                    actions: eventsByMonth.get(bucket.key) || 0,
                    users: usersByMonth.get(bucket.key)?.size || 0,
                }))
            );

            const riskCounts = {
                low: 0,
                medium: 0,
                high: 0,
            };

            for (const vendor of vendorMaster) {
                const risk = String(vendor?.risk_label || '').toLowerCase();
                if (risk === 'low') riskCounts.low += 1;
                else if (risk === 'high') riskCounts.high += 1;
                else riskCounts.medium += 1;
            }

            setVendorRiskData([
                { name: 'Low Risk', value: riskCounts.low, color: '#4caf50' },
                { name: 'Medium Risk', value: riskCounts.medium, color: '#ff9800' },
                { name: 'High Risk', value: riskCounts.high, color: '#f44336' },
            ]);

            const rfqBuckets = getMonthBuckets();
            const rfqMonthStats = new Map(rfqBuckets.map((bucket) => [bucket.key, { total: 0, responded: 0 }]));

            for (const rfq of rfqs) {
                const key = toMonthKey(rfq?.created_at);
                if (!key || !rfqMonthStats.has(key)) continue;
                const monthData = rfqMonthStats.get(key);
                monthData.total += 1;
                if (Number(rfq?.bid_count || 0) > 0) {
                    monthData.responded += 1;
                }
            }

            setRfqResponseData(
                rfqBuckets.map((bucket) => {
                    const data = rfqMonthStats.get(bucket.key) || { total: 0, responded: 0 };
                    const rate = data.total > 0 ? Math.round((data.responded / data.total) * 100) : 0;
                    return { month: bucket.label, rate };
                })
            );

            const expiryBuckets = getMonthBuckets();
            const expiryCounts = new Map(expiryBuckets.map((bucket) => [bucket.key, 0]));

            for (const contract of contracts) {
                if (String(contract?.status || '').toLowerCase() !== 'active') continue;
                const key = toMonthKey(contract?.end_date);
                if (key && expiryCounts.has(key)) {
                    expiryCounts.set(key, (expiryCounts.get(key) || 0) + 1);
                }
            }

            setContractExpiryData(
                expiryBuckets.map((bucket) => ({
                    month: bucket.label,
                    expiring: expiryCounts.get(bucket.key) || 0,
                }))
            );

            const mappedActivities = auditLogs.slice(0, 8).map((entry) => ({
                id: entry.id,
                action: entry.details || `${entry.action} in ${entry.module}`,
                user: entry.user_name || 'System',
                time: getRelativeTime(entry.created_at),
                type: detectActivityType(entry),
            }));

            setRecentActivities(mappedActivities);
        } catch (error) {
            console.error('Failed to fetch admin dashboard data:', error);
        } finally {
            setRefreshing(false);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const vendorRiskTotal = useMemo(
        () => vendorRiskData.reduce((sum, item) => sum + Number(item.value || 0), 0),
        [vendorRiskData]
    );

    const handleRefresh = () => {
        if (!refreshing) {
            fetchDashboardData();
        }
    };

    const openModule = (moduleId) => {
        if (typeof onNavigateModule === 'function') {
            onNavigateModule(moduleId);
        }
    };

    return (
        <div className="space-y-6">
            {/* Quick Actions */}
            <div className="quick-actions-container">
                <QuickActionButton icon={Plus} label="Create User" onClick={() => openModule('iam')} />
                <QuickActionButton icon={RefreshCw} label="Sync Data" onClick={handleRefresh} />
                <QuickActionButton icon={Shield} label="Manage Roles" onClick={() => openModule('iam')} />
                <QuickActionButton icon={Eye} label="View Audit Logs" onClick={() => openModule('audit')} />
                <QuickActionButton icon={Settings} label="System Settings" onClick={() => openModule('settings')} />
            </div>

            {/* KPI Grid - Extended for Admin */}
            <div className="kpi-grid">
                <KPICard
                    title="Total Users"
                    value={kpis.totalUsers}
                    icon={Users}
                    trend={getTrendDirection(kpis.usersTrend)}
                    trendValue={formatTrendValue(kpis.usersTrend)}
                    delay={0.1}
                    subtext="Active accounts"
                />
                <KPICard
                    title="Total Vendors"
                    value={kpis.totalVendors}
                    icon={Building2}
                    trend={getTrendDirection(kpis.vendorsTrend)}
                    trendValue={formatTrendValue(kpis.vendorsTrend)}
                    delay={0.15}
                    subtext="Registered vendors"
                />
                <KPICard
                    title="Procurement Officers"
                    value={kpis.procurementOfficers}
                    icon={UserCog}
                    trend={getTrendDirection(kpis.officersTrend)}
                    trendValue={formatTrendValue(kpis.officersTrend)}
                    delay={0.2}
                    subtext="Active officers"
                />
                <KPICard
                    title="Active RFQs"
                    value={kpis.activeRFQs}
                    icon={ClipboardList}
                    trend={getTrendDirection(kpis.rfqTrend)}
                    trendValue={formatTrendValue(kpis.rfqTrend)}
                    delay={0.25}
                    subtext="Open requests"
                />
                <KPICard
                    title="Active Contracts"
                    value={kpis.activeContracts}
                    icon={FileSignature}
                    trend={getTrendDirection(kpis.contractsTrend)}
                    trendValue={formatTrendValue(kpis.contractsTrend)}
                    delay={0.3}
                    subtext="Running contracts"
                />
                <KPICard
                    title="Invoices Processed"
                    value={kpis.invoicesProcessed}
                    icon={FileCheck}
                    trend={getTrendDirection(kpis.invoicesTrend)}
                    trendValue={formatTrendValue(kpis.invoicesTrend)}
                    delay={0.35}
                    subtext="Overall processed"
                />
                <KPICard
                    title="High-Risk Vendors"
                    value={kpis.highRiskVendors}
                    icon={AlertTriangle}
                    trend={getTrendDirection(kpis.highRiskTrend)}
                    trendValue={formatTrendValue(kpis.highRiskTrend)}
                    delay={0.4}
                    subtext="Requires attention"
                />
                <KPICard
                    title="Pending Approvals"
                    value={kpis.pendingApprovals}
                    icon={Clock}
                    trend={getTrendDirection(kpis.pendingTrend)}
                    trendValue={formatTrendValue(kpis.pendingTrend)}
                    delay={0.45}
                    subtext="Awaiting review"
                />
            </div>

            {/* Charts Grid */}
            <div className="dashboard-grid">
                {/* System Usage Chart */}
                <div className="col-span-8 glass-card fade-up" style={{ animationDelay: '0.55s' }}>
                    <div className="widget-header">
                        <h3 className="widget-title">System Usage Analytics</h3>
                        <select className="bg-white/5 border border-white/10 rounded-lg text-xs text-gray-400 px-3 py-1 outline-none">
                            <option>Last 6 Months</option>
                            <option>Last Year</option>
                        </select>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={systemUsageData}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Area
                                    type="monotone"
                                    dataKey="actions"
                                    stroke="#ffffff"
                                    strokeWidth={2}
                                    fill="url(#colorUsers)"
                                    name="Audit Events"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Vendor Risk Distribution */}
                <div className="col-span-4 glass-card fade-up" style={{ animationDelay: '0.6s' }}>
                    <div className="widget-header">
                        <h3 className="widget-title">Vendor Risk Distribution</h3>
                    </div>
                    <div className="h-[200px] w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={vendorRiskData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {vendorRiskData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0.5)" />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-2xl font-bold text-white">{vendorRiskTotal}</span>
                            <span className="text-xs text-gray-500">Vendors</span>
                        </div>
                    </div>
                    <div className="mt-4 space-y-2">
                        {vendorRiskData.map((item) => (
                            <div key={item.name} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                    <span className="text-sm text-gray-400">{item.name}</span>
                                </div>
                                <span className="text-sm font-medium text-white">
                                    {item.value}
                                    {vendorRiskTotal > 0 ? ` (${Math.round((item.value / vendorRiskTotal) * 100)}%)` : ''}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* RFQ Response Rate */}
                <div className="col-span-6 glass-card fade-up" style={{ animationDelay: '0.65s' }}>
                    <div className="widget-header">
                        <h3 className="widget-title">RFQ Response Rate</h3>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={rfqResponseData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(value) => `${value}%`}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Line
                                    type="monotone"
                                    dataKey="rate"
                                    stroke="#ffffff"
                                    strokeWidth={3}
                                    dot={{ fill: '#000', stroke: '#fff', strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6, fill: '#fff' }}
                                    name="Response Rate"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Contract Expiry Timeline */}
                <div className="col-span-6 glass-card fade-up" style={{ animationDelay: '0.7s' }}>
                    <div className="widget-header">
                        <h3 className="widget-title">Contract Expiry Timeline</h3>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={contractExpiryData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar
                                    dataKey="expiring"
                                    fill="rgba(255,255,255,0.2)"
                                    stroke="rgba(255,255,255,0.5)"
                                    strokeWidth={1}
                                    radius={[4, 4, 0, 0]}
                                    name="Expiring Contracts"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="col-span-12 glass-card fade-up" style={{ animationDelay: '0.75s' }}>
                    <div className="widget-header">
                        <h3 className="widget-title">Recent System Activity</h3>
                        <button className="btn-secondary text-xs py-1 px-3" onClick={() => openModule('audit')}>View All</button>
                    </div>
                    <div className="space-y-3">
                        {recentActivities.length === 0 && (
                            <div className="text-sm text-gray-400 px-2 py-3">
                                {loading ? 'Loading recent activity...' : 'No recent system activity found.'}
                            </div>
                        )}

                        {recentActivities.map((activity) => (
                            <div 
                                key={activity.id} 
                                className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/8 transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                        activity.type === 'success' ? 'bg-green-500/20' :
                                        activity.type === 'warning' ? 'bg-yellow-500/20' :
                                        activity.type === 'error' ? 'bg-red-500/20' :
                                        'bg-white/10'
                                    }`}>
                                        {activity.type === 'success' && <CheckCircle size={18} className="text-green-400" />}
                                        {activity.type === 'warning' && <AlertTriangle size={18} className="text-yellow-400" />}
                                        {activity.type === 'error' && <XCircle size={18} className="text-red-400" />}
                                        {activity.type === 'info' && <Activity size={18} className="text-gray-400" />}
                                    </div>
                                    <div>
                                        <p className="text-white font-medium">{activity.action}</p>
                                        <p className="text-gray-500 text-sm">By {activity.user}</p>
                                    </div>
                                </div>
                                <span className="text-gray-500 text-sm">{activity.time}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
