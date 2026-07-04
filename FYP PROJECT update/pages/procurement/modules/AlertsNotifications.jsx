import React, { useState, useEffect, useCallback } from 'react';
import { Bell, CheckCheck, Trash2, Loader2, AlertTriangle, CheckCircle, Info, XCircle, Clock, RefreshCw, Package, Bot, DollarSign, FileText, Gavel, ShieldAlert, ExternalLink, FileSearch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const typeStyles = {
    critical: { bg: 'bg-red-500/10 border-red-500/30', icon: <XCircle size={20} className="text-red-400" />, dot: 'bg-red-500' },
    warning: { bg: 'bg-yellow-500/10 border-yellow-500/30', icon: <AlertTriangle size={20} className="text-yellow-400" />, dot: 'bg-yellow-500' },
    success: { bg: 'bg-green-500/10 border-green-500/30', icon: <CheckCircle size={20} className="text-green-400" />, dot: 'bg-green-500' },
    info: { bg: 'bg-blue-500/10 border-blue-500/30', icon: <Info size={20} className="text-blue-400" />, dot: 'bg-blue-500' },
};

export default function AlertsNotifications() {
    const navigate = useNavigate();
    const [activeFilter, setActiveFilter] = useState('all');
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    // Entity-type to icon mapping
    const entityIcon = (entityType) => {
        switch (entityType) {
            case 'purchase_order': return <Package size={18} className="text-indigo-400" />;
            case 'rfq': return <FileText size={18} className="text-cyan-400" />;
            case 'bid': return <Gavel size={18} className="text-amber-400" />;
            case 'contract': return <FileSearch size={18} className="text-emerald-400" />;
            case 'invoice_comparison': return <ShieldAlert size={18} className="text-orange-400" />;
            default: return null;
        }
    };

    const entityLabel = (entityType) => {
        const labels = { purchase_order: '📦 Purchase Order', rfq: '📋 RFQ', bid: '🏷️ Bid', contract: '📄 Contract', invoice_comparison: '🤖 Invoice AI' };
        return labels[entityType] || entityType;
    };

    // Navigate to related module
    const viewDetails = (n) => {
        const routes = {
            purchase_order: '/procurement-dashboard?tab=purchase-orders',
            rfq: '/procurement-dashboard?tab=rfq-management',
            bid: '/procurement-dashboard?tab=rfq-management',
            contract: '/procurement-dashboard?tab=contracts',
            invoice_comparison: '/procurement-dashboard?tab=invoice-matching',
        };
        const route = routes[n.entity_type];
        if (route) navigate(route);
    };

    // ─── Fetch notifications ───────────────────────────────────────────────────
    const fetchNotifications = useCallback(async () => {
        try {
            const res = await fetch(`${API}/notifications`, { headers: { Authorization: `Bearer ${token}` } });
            if (!res.ok) {
                let msg = `Server error (${res.status})`;
                try { const e = await res.json(); msg = e.error || msg; } catch (_) {}
                throw new Error(msg);
            }
            const data = await res.json();
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (err) {
            console.error('Notification fetch error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

    // Poll every 30 seconds
    useEffect(() => {
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [fetchNotifications]);

    // ─── Actions ───────────────────────────────────────────────────────────────
    const markAsRead = async (id) => {
        try {
            await fetch(`${API}/notifications/${id}/read`, { method: 'PATCH', headers });
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) { console.error(err); }
    };

    const dismissNotification = async (id) => {
        try {
            await fetch(`${API}/notifications/${id}`, { method: 'DELETE', headers });
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (err) { console.error(err); }
    };

    const markAllRead = async () => {
        try {
            await fetch(`${API}/notifications/read-all`, { method: 'PATCH', headers });
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);
        } catch (err) { console.error(err); }
    };

    const clearAll = async () => {
        try {
            await fetch(`${API}/notifications`, { method: 'DELETE', headers });
            setNotifications([]);
            setUnreadCount(0);
        } catch (err) { console.error(err); }
    };

    // ─── Filter ────────────────────────────────────────────────────────────────
    const filteredNotifications = notifications.filter(n => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'unread') return !n.is_read;
        return n.type === activeFilter;
    });

    const counts = {
        all: notifications.filter(n => !n.is_read).length,
        critical: notifications.filter(n => n.type === 'critical' && !n.is_read).length,
        warning: notifications.filter(n => n.type === 'warning' && !n.is_read).length,
        success: notifications.filter(n => n.type === 'success' && !n.is_read).length,
        info: notifications.filter(n => n.type === 'info' && !n.is_read).length,
    };

    const filterButtons = [
        { id: 'all', label: 'All', color: 'bg-white/10' },
        { id: 'unread', label: 'Unread', color: 'bg-blue-500/20' },
        { id: 'critical', label: 'Critical', color: 'bg-red-500/20' },
        { id: 'warning', label: 'Warning', color: 'bg-yellow-500/20' },
        { id: 'success', label: 'Success', color: 'bg-green-500/20' },
        { id: 'info', label: 'Info', color: 'bg-blue-500/20' },
    ];

    const timeAgo = (dateStr) => {
        const diff = Date.now() - new Date(dateStr).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <Bell className="text-blue-400" /> Smart Notifications
                    </h1>
                    <p className="text-gray-400">Real-time alerts, PO updates, and system notifications.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={fetchNotifications} className="btn-secondary flex items-center gap-2 text-xs" title="Refresh">
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                    <button onClick={markAllRead} className="btn-secondary flex items-center gap-2 text-xs" disabled={counts.all === 0}>
                        <CheckCheck size={14} /> Mark All Read
                    </button>
                    <button onClick={clearAll} className="btn-secondary flex items-center gap-2 text-xs hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/10" disabled={notifications.length === 0}>
                        <Trash2 size={14} /> Clear All
                    </button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 flex items-center gap-3">
                    <AlertTriangle size={18} /> {error}
                </div>
            )}

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
                {filterButtons.map(f => (
                    <button key={f.id} onClick={() => setActiveFilter(f.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${activeFilter === f.id
                            ? 'bg-white text-black border-white'
                            : `${f.color} text-gray-300 border-white/10 hover:border-white/20`
                        }`}>
                        {f.label}
                        {f.id !== 'unread' && counts[f.id] > 0 && (
                            <span className="ml-2 px-1.5 py-0.5 text-xs bg-white/20 rounded-full">{counts[f.id]}</span>
                        )}
                    </button>
                ))}
            </div>

            {/* Notification List */}
            <div className="space-y-4 min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center py-20 text-gray-400 gap-3">
                        <Loader2 size={24} className="animate-spin" /> Loading notifications...
                    </div>
                ) : filteredNotifications.length > 0 ? (
                    filteredNotifications.map((n) => {
                        const style = typeStyles[n.type] || typeStyles.info;
                        const eIcon = entityIcon(n.entity_type);
                        return (
                            <div key={n.id}
                                className={`p-4 rounded-xl border transition-all ${style.bg} ${!n.is_read ? 'ring-1 ring-white/10' : 'opacity-70'}`}>
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 flex-shrink-0">{eIcon || style.icon}</div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            {!n.is_read && <span className={`w-2 h-2 rounded-full ${style.dot}`} />}
                                            <h4 className="text-white font-semibold text-sm">{n.title}</h4>
                                        </div>
                                        <p className="text-gray-400 text-sm">{n.message}</p>
                                        <div className="flex items-center gap-4 mt-3 flex-wrap">
                                            <span className="text-gray-500 text-xs flex items-center gap-1">
                                                <Clock size={12} /> {timeAgo(n.created_at)}
                                            </span>
                                            {n.entity_type && (
                                                <span className="text-gray-400 text-xs px-2 py-0.5 bg-white/5 rounded-full font-medium">
                                                    {entityLabel(n.entity_type)}
                                                </span>
                                            )}
                                            {n.entity_type && (
                                                <button onClick={() => viewDetails(n)}
                                                    className="text-blue-400 text-xs flex items-center gap-1 hover:text-blue-300 transition-colors hover:underline">
                                                    <ExternalLink size={12} /> View Details
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0">
                                        {!n.is_read && (
                                            <button onClick={() => markAsRead(n.id)}
                                                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white" title="Mark as read">
                                                <CheckCheck size={16} />
                                            </button>
                                        )}
                                        <button onClick={() => dismissNotification(n.id)}
                                            className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors text-gray-400 hover:text-red-400" title="Dismiss">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-500 border-2 border-dashed border-white/5 rounded-2xl">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                            <Bell size={32} className="opacity-50" />
                        </div>
                        <p className="font-medium">No notifications found</p>
                        <p className="text-xs mt-1">You're all caught up!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
