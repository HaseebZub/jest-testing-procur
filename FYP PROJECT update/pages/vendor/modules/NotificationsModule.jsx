import React, { useState, useEffect } from 'react';
import { Bell, Check, Trash2, CheckCheck, Archive, RefreshCw } from 'lucide-react';
import { EmptyState } from '../../../src/components/vendor/shared/EmptyState';
import { notificationAPI } from '../../../src/services/vendorAPIService';


// Maps backend entity_type → display category and color
const ENTITY_MAP = {
    rfq:            { label: 'RFQ',      color: '#3b82f6' },
    purchase_order: { label: 'PO',       color: '#10b981' },
    invoice:        { label: 'Invoice',  color: '#8b5cf6' },
    contract:       { label: 'Contract', color: '#f97316' },
};

// Maps backend type (severity) → badge color when no entity_type match
const SEVERITY_COLORS = {
    success:  '#10b981',
    info:     '#3b82f6',
    warning:  '#f59e0b',
    critical: '#ef4444',
    error:    '#ef4444',
};

function getNotifMeta(n) {
    const et = (n.entity_type || '').toLowerCase();
    const mapped = ENTITY_MAP[et];
    if (mapped) return mapped;
    return { label: 'System', color: SEVERITY_COLORS[n.type] || '#9a9a9a' };
}

const CATEGORIES = ['All', 'RFQ', 'PO', 'Invoice', 'Contract'];

function NotifCard({ notif, onRead, onDelete }) {
    const meta = getNotifMeta(notif);
    const color = meta.color;
    return (
        <div style={{
            display: 'flex', gap: '14px', alignItems: 'flex-start',
            padding: '14px 16px', borderRadius: '10px', marginBottom: '6px',
            background: notif.read ? 'rgba(255,255,255,0.02)' : 'rgba(59,130,246,0.06)',
            border: `1px solid ${notif.read ? 'rgba(255,255,255,0.06)' : 'rgba(59,130,246,0.2)'}`,
            transition: 'all 0.2s'
        }}>
            {/* Type dot */}
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, marginTop: '5px', flexShrink: 0, opacity: notif.read ? 0.4 : 1 }} />

            {/* Content */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '13px', fontWeight: notif.read ? '500' : '700', color: notif.read ? '#c0c0c0' : '#fff' }}>{notif.title}</span>
                    <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '10px', background: `${color}20`, color, fontWeight: '600' }}>{meta.label}</span>
                    {!notif.read && <span style={{ fontSize: '10px', color: '#60a5fa', fontWeight: '600' }}>• NEW</span>}
                </div>
                <p style={{ fontSize: '12px', color: '#9a9a9a', margin: '0 0 4px', lineHeight: '1.5' }}>{notif.message}</p>
                <span style={{ fontSize: '11px', color: '#6a6a6a' }}>
                    {notif.date ? new Date(notif.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                </span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                {!notif.read && (
                    <button onClick={() => onRead(notif.id)} title="Mark as read"
                        style={{ background: 'rgba(16,185,129,0.12)', border: 'none', borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#10b981', display: 'flex' }}>
                        <Check size={13} />
                    </button>
                )}
                <button onClick={() => onDelete(notif.id)} title="Archive"
                    style={{ background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#ef4444', display: 'flex' }}>
                    <Trash2 size={13} />
                </button>
            </div>
        </div>
    );
}

export function NotificationsModule() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState('All');
    const [readFilter, setReadFilter] = useState('all'); // all | unread | read
    const [showPrefs, setShowPrefs] = useState(false);
    const [preferences, setPreferences] = useState(() => {
        try {
            const saved = localStorage.getItem('vendorNotificationPrefs');
            return saved ? JSON.parse(saved) : {
                RFQ: true,
                PO: true,
                Invoice: true,
                Contract: true,
                System: true
            };
        } catch {
            return { RFQ: true, PO: true, Invoice: true, Contract: true, System: true };
        }
    });

    useEffect(() => { fetchNotifications(); }, []);
    useEffect(() => {
        localStorage.setItem('vendorNotificationPrefs', JSON.stringify(preferences));
    }, [preferences]);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const data = await notificationAPI.getAll();
            const rows = Array.isArray(data) ? data : data.notifications || [];
            const mapped = rows.map(n => ({
                id: n.id || n._id,
                type: n.type || 'info',              // severity: success/info/warning/critical
                entity_type: n.entity_type || null,   // purchase_order / rfq / contract / invoice
                title: n.title,
                message: n.message || n.body,
                date: n.created_at || n.date,
                read: n.is_read ?? n.read ?? false
            }));
            setNotifications(mapped);
        } catch {
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    const markRead = async (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        try { await notificationAPI.markRead(id); } catch { }
    };

    const markAllRead = async () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        try { await notificationAPI.markAllRead(); } catch { }
    };

    const archive = async (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
        try { await notificationAPI.archive(id); } catch { }
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    const filtered = notifications.filter(n => {
        const meta = getNotifMeta(n);
        const catMatch = category === 'All' || meta.label === category;
        const readMatch = readFilter === 'all' ? true : readFilter === 'unread' ? !n.read : n.read;
        const prefMatch = preferences[meta.label] ?? true;
        return catMatch && readMatch && prefMatch;
    });

    return (
        <div className="vendor-module">
            <div className="vendor-module-header">
                <div className="vendor-module-title-section">
                    <Bell size={28} />
                    <div>
                        <h1 className="vendor-module-title">
                            Notifications
                            {unreadCount > 0 && (
                                <span style={{ marginLeft: '10px', fontSize: '13px', fontWeight: '700', background: 'rgba(239,68,68,0.2)', color: '#ef4444', padding: '2px 8px', borderRadius: '10px' }}>
                                    {unreadCount} unread
                                </span>
                            )}
                        </h1>
                        <p className="vendor-module-description">Stay updated with RFQs, POs, invoices, contracts, and alerts</p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={fetchNotifications} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '7px 10px', cursor: 'pointer', color: '#9a9a9a', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
                        <RefreshCw size={13} /> Refresh
                    </button>
                    <button onClick={() => setShowPrefs(v => !v)} style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '8px', padding: '7px 10px', cursor: 'pointer', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
                        Preferences
                    </button>
                    {unreadCount > 0 && (
                        <button onClick={markAllRead} style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', padding: '7px 12px', cursor: 'pointer', color: '#34d399', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
                            <CheckCheck size={13} /> Mark All Read
                        </button>
                    )}
                </div>
            </div>

            {showPrefs && (
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '12px 14px', marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#9a9a9a', textTransform: 'uppercase', marginBottom: '10px' }}>
                        Notification Preferences
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {Object.keys(preferences).map((label) => (
                            <button
                                key={label}
                                onClick={() => setPreferences(prev => ({ ...prev, [label]: !prev[label] }))}
                                style={{
                                    padding: '6px 10px', borderRadius: '8px', border: '1px solid', cursor: 'pointer', fontSize: '12px',
                                    borderColor: preferences[label] ? 'rgba(16,185,129,0.35)' : 'rgba(255,255,255,0.15)',
                                    background: preferences[label] ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.03)',
                                    color: preferences[label] ? '#34d399' : '#9a9a9a'
                                }}
                            >
                                {preferences[label] ? 'On' : 'Off'}: {label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Category Tabs */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                {CATEGORIES.map(c => {
                    const count = c === 'All' ? notifications.length : notifications.filter(n => getNotifMeta(n).label === c).length;
                    return (
                        <button key={c} onClick={() => setCategory(c)} style={{
                            padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                            background: category === c ? `${Object.values(ENTITY_MAP).find(m=>m.label===c)?.color || '#3b82f6'}25` : 'rgba(255,255,255,0.04)',
                            color: category === c ? (Object.values(ENTITY_MAP).find(m=>m.label===c)?.color || '#60a5fa') : '#9a9a9a',
                            borderWidth: '1px', borderStyle: 'solid',
                            borderColor: category === c ? `${Object.values(ENTITY_MAP).find(m=>m.label===c)?.color || '#3b82f6'}40` : 'transparent'
                        }}>
                            {c} {count > 0 ? `(${count})` : ''}
                        </button>
                    );
                })}
                <div style={{ marginLeft: 'auto', display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', overflow: 'hidden' }}>
                    {[['all', 'All'], ['unread', 'Unread'], ['read', 'Read']].map(([v, l]) => (
                        <button key={v} onClick={() => setReadFilter(v)} style={{
                            padding: '6px 12px', border: 'none', cursor: 'pointer', fontSize: '12px',
                            background: readFilter === v ? 'rgba(59,130,246,0.25)' : 'transparent',
                            color: readFilter === v ? '#60a5fa' : '#9a9a9a'
                        }}>{l}</button>
                    ))}
                </div>
            </div>

            <div className="vendor-module-content">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#6a6a6a' }}>Loading notifications…</div>
                ) : filtered.length === 0 ? (
                    <EmptyState icon={Bell} title="No Notifications" description="You're all caught up!" />
                ) : (
                    filtered.map(n => (
                        <NotifCard key={n.id} notif={n} onRead={markRead} onDelete={archive} />
                    ))
                )}
            </div>
        </div>
    );
}

export default NotificationsModule;
