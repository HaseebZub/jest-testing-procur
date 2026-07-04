import React, { useEffect, useState, useMemo } from 'react';
import {
    Bell, Send, Users, Mail, Search, Filter, Plus, Edit2, Trash2,
    CheckCircle, XCircle, Clock, Eye, ChevronLeft, ChevronRight,
    AlertTriangle, Info, Megaphone, Calendar, RefreshCw
} from 'lucide-react';
import apiClient from '../../../src/services/apiClient';

const MOCK_TEMPLATES = [
    {
        id: 'mock-tpl-1',
        name: 'RFQ Status Update',
        type: 'email',
        trigger: 'rfq_updated',
        subject: 'RFQ {{rfq_id}} status changed to {{status}}',
        body: 'Hello {{user_name}}, RFQ {{rfq_id}} is now {{status}}.',
        active: true
    },
    {
        id: 'mock-tpl-2',
        name: 'PO Approved Alert',
        type: 'system',
        trigger: 'po_approved',
        subject: 'Purchase Order {{po_number}} approved',
        body: 'PO {{po_number}} has been approved. Please review next actions.',
        active: true
    },
    {
        id: 'mock-tpl-3',
        name: 'Contract Expiry Reminder',
        type: 'email',
        trigger: 'contract_expiring',
        subject: 'Contract {{contract_id}} expiring in {{days_left}} days',
        body: 'Contract {{contract_id}} is near expiry. Review renewal workflow.',
        active: false
    }
];

const MOCK_BROADCASTS = [
    {
        id: 'mock-bc-1',
        title: 'Quarter-End Compliance Window',
        message: 'Please close all pending RFQ and PO approvals before Friday 6 PM.',
        audience: 'All Users',
        sentAt: new Date(Date.now() - 86400000).toISOString(),
        sentBy: 'System Admin',
        type: 'warning',
        recipientCount: 18
    },
    {
        id: 'mock-bc-2',
        title: 'New Invoice Validation Rules Enabled',
        message: '3-way validation thresholds have been updated for high-value invoices.',
        audience: 'Procurement Officers',
        sentAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        sentBy: 'System Admin',
        type: 'info',
        recipientCount: 7
    }
];




export default function NotificationAdmin() {
    const [activeTab, setActiveTab] = useState('templates');
    const [templates, setTemplates] = useState([]);
    const [broadcasts, setBroadcasts] = useState([]);
    const [recentNotifs, setRecentNotifs] = useState([]);
    const [loadingData, setLoadingData] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [showBroadcastModal, setShowBroadcastModal] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const publishUnreadCount = (notifications) => {
        const unreadCount = notifications.filter(n => !(n.is_read ?? n.read ?? false)).length;
        window.dispatchEvent(new CustomEvent('admin-notifications-unread', { detail: { unreadCount } }));
    };

    const loadAdminNotifications = async () => {
        setLoadingData(true);
        try {
            const [templateRes, broadcastRes, notifRes] = await Promise.allSettled([
                apiClient.get('/admin/notifications/templates'),
                apiClient.get('/admin/notifications/broadcasts'),
                apiClient.get('/notifications?limit=50')
            ]);

            if (templateRes.status === 'fulfilled') {
                const rows = templateRes.value.data?.templates || [];
                const mappedTemplates = rows.map(row => ({
                    id: row.id,
                    name: row.name,
                    type: row.channel === 'email' ? 'email' : 'system',
                    trigger: row.trigger_key || 'manual',
                    subject: row.subject || row.name,
                    body: row.body || '',
                    active: row.is_active
                }));
                setTemplates(mappedTemplates.length ? mappedTemplates : MOCK_TEMPLATES);
            } else {
                setTemplates(MOCK_TEMPLATES);
            }

            if (broadcastRes.status === 'fulfilled') {
                const rows = broadcastRes.value.data?.broadcasts || [];
                const mappedBroadcasts = rows.map(row => ({
                    id: row.id,
                    title: row.title,
                    message: row.message,
                    audience: row.target_role === 'all' ? 'All Users' : row.target_role,
                    sentAt: row.created_at,
                    sentBy: `User #${row.created_by || 'Admin'}`,
                    type: 'info'
                }));
                setBroadcasts(mappedBroadcasts.length ? mappedBroadcasts : MOCK_BROADCASTS);
            } else {
                setBroadcasts(MOCK_BROADCASTS);
            }

            if (notifRes.status === 'fulfilled') {
                const data = notifRes.value.data;
                const notifs = data?.notifications || (Array.isArray(data) ? data : []);
                setRecentNotifs(notifs);
                publishUnreadCount(notifs);
            }
        } catch (err) {
            console.error('Failed to load admin notifications:', err);
        } finally {
            setLoadingData(false);
        }
    };

    useEffect(() => { loadAdminNotifications(); }, []);

    // New Broadcast Form
    const [broadcastForm, setBroadcastForm] = useState({
        title: '',
        message: '',
        audience: 'all',
        type: 'info',
        schedule: 'now'
    });

    // Template Form
    const [templateForm, setTemplateForm] = useState({
        name: '',
        type: 'email',
        trigger: '',
        subject: '',
        body: '',
        active: true
    });

    const stats = {
        totalNotifs: recentNotifs.length,
        broadcastsSent: broadcasts.length,
        unread: recentNotifs.filter(n => !(n.is_read ?? n.read ?? false)).length,
        activeTemplates: templates.filter(t => t.active).length
    };

    const markSingleAsRead = async (notificationId) => {
        try {
            await apiClient.patch(`/notifications/${notificationId}/read`);
            setRecentNotifs((prev) => {
                const updated = prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n));
                publishUnreadCount(updated);
                return updated;
            });
        } catch (err) {
            console.error('Failed to mark notification as read:', err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await apiClient.patch('/notifications/read-all');
            setRecentNotifs((prev) => {
                const updated = prev.map((n) => ({ ...n, is_read: true }));
                publishUnreadCount(updated);
                return updated;
            });
        } catch (err) {
            console.error('Failed to mark all notifications as read:', err);
        }
    };

    const handleSendBroadcast = async () => {
        try {
            const res = await apiClient.post('/admin/notifications/broadcast', {
                target_role: broadcastForm.audience === 'officers' ? 'procurement_officer' : broadcastForm.audience,
                title: broadcastForm.title,
                message: broadcastForm.message
            });

            const returned = res.data?.broadcast;
            const recipientCount = res.data?.recipients || 0;

            const newBroadcast = {
                id: returned?.id || Date.now(),
                title: broadcastForm.title,
                message: broadcastForm.message,
                audience: broadcastForm.audience === 'all' ? 'All Users' : broadcastForm.audience === 'vendors' ? 'Vendors' : 'Procurement Officers',
                sentAt: returned?.created_at || new Date().toISOString(),
                sentBy: 'Admin',
                type: broadcastForm.type,
                recipientCount
            };
            setBroadcasts([newBroadcast, ...broadcasts]);
            setShowBroadcastModal(false);
            setBroadcastForm({ title: '', message: '', audience: 'all', type: 'info', schedule: 'now' });
        } catch (err) {
            console.error('Broadcast failed:', err);
            alert(err.response?.data?.error || 'Failed to send broadcast');
        }
    };

    const handleSaveTemplate = async () => {
        try {
            const payload = {
                name: templateForm.name,
                channel: templateForm.type === 'email' ? 'email' : 'in_app',
                trigger_key: templateForm.trigger,
                subject: templateForm.subject,
                body: templateForm.body || templateForm.subject,
                is_active: templateForm.active
            };

            if (selectedTemplate) {
                await apiClient.put(`/admin/notifications/templates/${selectedTemplate.id}`, payload);
                setTemplates(templates.map(t => t.id === selectedTemplate.id ? { ...t, ...templateForm } : t));
            } else {
                const res = await apiClient.post('/admin/notifications/templates', payload);
                const createdId = res.data?.template?.id || templates.length + 1;
                const newTemplate = {
                    id: createdId,
                    ...templateForm
                };
                setTemplates([...templates, newTemplate]);
            }

            setShowTemplateModal(false);
            setSelectedTemplate(null);
            setTemplateForm({ name: '', type: 'email', trigger: '', subject: '', body: '', active: true });
        } catch (err) {
            console.error('Template save failed:', err);
            alert(err.response?.data?.error || 'Failed to save template');
        }
    };

    const handleEditTemplate = (template) => {
        setSelectedTemplate(template);
        setTemplateForm({
            name: template.name,
            type: template.type,
            trigger: template.trigger,
            subject: template.subject,
            body: template.body || '',
            active: template.active
        });
        setShowTemplateModal(true);
    };

    const toggleTemplateStatus = async (id) => {
        const tpl = templates.find(t => t.id === id);
        if (!tpl) return;
        const newActive = !tpl.active;
        setTemplates(templates.map(t => t.id === id ? { ...t, active: newActive } : t));
        try {
            await apiClient.put(`/admin/notifications/templates/${id}`, { is_active: newActive });
        } catch (err) {
            setTemplates(templates.map(t => t.id === id ? { ...t, active: !newActive } : t));
            console.error('Failed to toggle template:', err);
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            sent: 'bg-green-500/20 text-green-400 border-green-500/30',
            failed: 'bg-red-500/20 text-red-400 border-red-500/30'
        };
        return styles[status] || styles.pending;
    };

    const getBroadcastTypeIcon = (type) => {
        switch (type) {
            case 'warning': return <AlertTriangle size={16} className="text-yellow-400" />;
            case 'alert': return <AlertTriangle size={16} className="text-red-400" />;
            default: return <Info size={16} className="text-blue-400" />;
        }
    };

    const renderTemplatesTab = () => (
        <div className="space-y-6">
            {/* Template Actions */}
            <div className="flex items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search templates..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-white/30"
                    />
                </div>
                <button 
                    onClick={() => {
                        setSelectedTemplate(null);
                        setTemplateForm({ name: '', type: 'email', trigger: '', subject: '', body: '', active: true });
                        setShowTemplateModal(true);
                    }}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={16} /> Add Template
                </button>
            </div>

            {/* Templates Table */}
            <div className="glass-card overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/10">
                            <th className="text-left p-4 text-gray-400 font-medium text-sm">Template Name</th>
                            <th className="text-left p-4 text-gray-400 font-medium text-sm">Type</th>
                            <th className="text-left p-4 text-gray-400 font-medium text-sm">Trigger</th>
                            <th className="text-left p-4 text-gray-400 font-medium text-sm">Subject</th>
                            <th className="text-center p-4 text-gray-400 font-medium text-sm">Status</th>
                            <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {templates.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-gray-500">No templates found</td>
                            </tr>
                        ) : templates.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase())).map((template) => (
                            <tr key={template.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                                            {template.type === 'email' ? <Mail size={16} className="text-blue-400" /> : <Bell size={16} className="text-purple-400" />}
                                        </div>
                                        <span className="text-white font-medium">{template.name}</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-lg text-xs ${template.type === 'email' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                        {template.type}
                                    </span>
                                </td>
                                <td className="p-4 text-gray-400 text-sm font-mono">{template.trigger}</td>
                                <td className="p-4 text-gray-300 text-sm truncate max-w-[200px]">{template.subject}</td>
                                <td className="p-4 text-center">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={template.active}
                                            onChange={() => toggleTemplateStatus(template.id)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                                    </label>
                                </td>
                                <td className="p-4">
                                    <div className="flex items-center justify-center gap-2">
                                        <button 
                                            onClick={() => handleEditTemplate(template)}
                                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                            title="Edit"
                                        >
                                            <Edit2 size={16} className="text-gray-400" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderBroadcastsTab = () => (
        <div className="space-y-6">
            {/* Broadcast Actions */}
            <div className="flex justify-end">
                <button 
                    onClick={() => setShowBroadcastModal(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Megaphone size={16} /> New Broadcast
                </button>
            </div>

            {/* Broadcasts List */}
            <div className="space-y-4">
                {broadcasts.map((broadcast) => (
                    <div key={broadcast.id} className="glass-card p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                    broadcast.type === 'warning' ? 'bg-yellow-500/20' : 
                                    broadcast.type === 'alert' ? 'bg-red-500/20' : 'bg-blue-500/20'
                                }`}>
                                    {getBroadcastTypeIcon(broadcast.type)}
                                </div>
                                <div>
                                    <h3 className="text-white font-semibold">{broadcast.title}</h3>
                                    <p className="text-gray-400 text-sm mt-1">{broadcast.message}</p>
                                    <div className="flex items-center gap-4 mt-3">
                                        <span className="flex items-center gap-1 text-xs text-gray-500">
                                            <Users size={14} /> {broadcast.audience}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs text-gray-500">
                                            <Clock size={14} /> {broadcast.sentAt}
                                        </span>
                                        <span className="text-xs text-gray-500">by {broadcast.sentBy}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-gray-500">{broadcast.recipientCount != null ? `${broadcast.recipientCount} recipients` : ''}</div>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/10">
                            <div className="text-xs text-gray-500">Sent: {new Date(broadcast.sentAt).toLocaleString()}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderRecentTab = () => (
        <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Notifications</p>
                            <p className="text-2xl font-bold text-white">{stats.totalNotifs}</p>
                        </div>
                        <Bell size={24} className="text-blue-400" />
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Unread</p>
                            <p className="text-2xl font-bold text-yellow-400">{stats.unread}</p>
                        </div>
                        <Clock size={24} className="text-yellow-400" />
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Broadcasts Sent</p>
                            <p className="text-2xl font-bold text-green-400">{stats.broadcastsSent}</p>
                        </div>
                        <CheckCircle size={24} className="text-green-400" />
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={markAllAsRead}
                    className="btn-secondary flex items-center gap-2"
                    disabled={stats.unread === 0}
                >
                    <CheckCircle size={16} /> Mark All Read
                </button>
            </div>

            <div className="glass-card overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/10">
                            <th className="text-left p-4 text-gray-400 font-medium text-sm">Title</th>
                            <th className="text-left p-4 text-gray-400 font-medium text-sm">Type</th>
                            <th className="text-left p-4 text-gray-400 font-medium text-sm">Sent At</th>
                            <th className="text-center p-4 text-gray-400 font-medium text-sm">Read</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentNotifs.length === 0 ? (
                            <tr><td colSpan={4} className="p-8 text-center text-gray-500">No notifications yet</td></tr>
                        ) : recentNotifs.slice(0, 20).map((n) => (
                            <tr key={n.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                <td className="p-4 text-white text-sm">{n.title}</td>
                                <td className="p-4 text-gray-400 text-sm">{n.entity_type || n.type || 'info'}</td>
                                <td className="p-4 text-gray-400 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} />
                                        {new Date(n.created_at).toLocaleString()}
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    {n.is_read ? (
                                        <CheckCircle size={16} className="text-green-400 mx-auto" />
                                    ) : (
                                        <button
                                            onClick={() => markSingleAsRead(n.id)}
                                            className="inline-flex items-center justify-center p-1 rounded hover:bg-white/10 transition-colors"
                                            title="Mark as read"
                                        >
                                            <Clock size={16} className="text-yellow-400" />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Notification Management</h1>
                <p className="text-gray-400">Manage notification templates, broadcasts, and delivery</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Active Templates</p>
                            <p className="text-2xl font-bold text-white">{stats.activeTemplates}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <Mail size={20} className="text-white" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Broadcasts Sent</p>
                            <p className="text-2xl font-bold text-blue-400">{broadcasts.length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <Megaphone size={20} className="text-blue-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Unread</p>
                            <p className="text-2xl font-bold text-yellow-400">{stats.unread}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <Clock size={20} className="text-yellow-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Notifications</p>
                            <p className="text-2xl font-bold text-white">{stats.totalNotifs}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                            <XCircle size={20} className="text-red-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="glass-card p-2">
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('templates')}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                            activeTab === 'templates' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                    >
                        <Mail size={18} /> Templates
                    </button>
                    <button
                        onClick={() => setActiveTab('broadcasts')}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                            activeTab === 'broadcasts' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                    >
                        <Megaphone size={18} /> Broadcasts
                    </button>
                    <button
                        onClick={() => setActiveTab('queue')}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                            activeTab === 'queue' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                    >
                        <Bell size={18} /> Recent
                    </button>
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'templates' && renderTemplatesTab()}
            {activeTab === 'broadcasts' && renderBroadcastsTab()}
            {activeTab === 'queue' && renderRecentTab()}

            {/* Template Modal */}
            {showTemplateModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-2xl p-6 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-xl font-bold text-white mb-6">
                            {selectedTemplate ? 'Edit Template' : 'Add Template'}
                        </h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Template Name *</label>
                                    <input
                                        type="text"
                                        value={templateForm.name}
                                        onChange={(e) => setTemplateForm({...templateForm, name: e.target.value})}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                        placeholder="e.g., RFQ Created"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Type *</label>
                                    <select
                                        value={templateForm.type}
                                        onChange={(e) => setTemplateForm({...templateForm, type: e.target.value})}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    >
                                        <option value="email">Email</option>
                                        <option value="system">System</option>
                                        <option value="sms">SMS</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Trigger Event *</label>
                                <input
                                    type="text"
                                    value={templateForm.trigger}
                                    onChange={(e) => setTemplateForm({...templateForm, trigger: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    placeholder="e.g., rfq_created"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Subject *</label>
                                <input
                                    type="text"
                                    value={templateForm.subject}
                                    onChange={(e) => setTemplateForm({...templateForm, subject: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    placeholder="e.g., New RFQ #{rfq_id} Created"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Body</label>
                                <textarea
                                    value={templateForm.body}
                                    onChange={(e) => setTemplateForm({...templateForm, body: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30 h-32"
                                    placeholder="Template body with variables like {{user_name}}, {{rfq_id}}..."
                                />
                            </div>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={templateForm.active}
                                    onChange={(e) => setTemplateForm({...templateForm, active: e.target.checked})}
                                    className="w-5 h-5 rounded accent-white"
                                />
                                <span className="text-white">Active</span>
                            </label>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => { setShowTemplateModal(false); setSelectedTemplate(null); }} className="btn-secondary">
                                Cancel
                            </button>
                            <button onClick={handleSaveTemplate} className="btn-primary">
                                {selectedTemplate ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Broadcast Modal */}
            {showBroadcastModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-2xl p-6 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-xl font-bold text-white mb-6">New Broadcast Message</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Title *</label>
                                <input
                                    type="text"
                                    value={broadcastForm.title}
                                    onChange={(e) => setBroadcastForm({...broadcastForm, title: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    placeholder="Broadcast title"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Message *</label>
                                <textarea
                                    value={broadcastForm.message}
                                    onChange={(e) => setBroadcastForm({...broadcastForm, message: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30 h-32"
                                    placeholder="Broadcast message content..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Audience *</label>
                                    <select
                                        value={broadcastForm.audience}
                                        onChange={(e) => setBroadcastForm({...broadcastForm, audience: e.target.value})}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    >
                                        <option value="all">All Users</option>
                                        <option value="vendors">Vendors Only</option>
                                        <option value="officers">Procurement Officers Only</option>
                                        <option value="admins">Admins Only</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Type *</label>
                                    <select
                                        value={broadcastForm.type}
                                        onChange={(e) => setBroadcastForm({...broadcastForm, type: e.target.value})}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    >
                                        <option value="info">Information</option>
                                        <option value="warning">Warning</option>
                                        <option value="alert">Alert</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => setShowBroadcastModal(false)} className="btn-secondary">
                                Cancel
                            </button>
                            <button onClick={handleSendBroadcast} className="btn-primary flex items-center gap-2">
                                <Send size={16} /> Send Broadcast
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
