import React, { useState } from 'react';
import {
    Clock, Search, Filter, User, Calendar, ChevronDown,
    FileText, Package, FileSignature, Building2, AlertTriangle
} from 'lucide-react';

const auditEvents = [
    { time: '2024-11-28 16:32', action: 'PO Approved by Finance', entity: 'PO-2024-1042', user: 'Kevin Tan', role: 'Finance Manager', type: 'Approval', color: '#22c55e' },
    { time: '2024-11-28 14:05', action: 'PO Generated from RFQ-2024-089', entity: 'PO-2024-1042', user: 'Ahmad Raza', role: 'Procurement Officer', type: 'Creation', color: '#60a5fa' },
    { time: '2024-11-28 13:12', action: 'Bid Approved — TechSupply Inc selected', entity: 'RFQ-2024-089', user: 'Ahmad Raza', role: 'Procurement Officer', type: 'Decision', color: '#a78bfa' },
    { time: '2024-11-28 12:45', action: 'RFQ-2024-089 Created', entity: 'RFQ-2024-089', user: 'Ahmad Raza', role: 'Procurement Officer', type: 'Creation', color: '#60a5fa' },
    { time: '2024-11-27 16:00', action: 'SLA Breach Detected — GlobalParts Ltd (5 days late)', entity: 'CTR-2024-003', user: 'System', role: 'Automated', type: 'SLA', color: '#ef4444' },
    { time: '2024-11-27 14:35', action: 'Contract Modified — penalty clause updated', entity: 'CTR-2024-001', user: 'Ahmad Raza', role: 'Procurement Officer', type: 'Modification', color: '#fbbf24' },
    { time: '2024-11-27 11:00', action: 'Invoice INV-2024-0551 submitted for approval', entity: 'INV-2024-0551', user: 'Lina Park', role: 'AP Clerk', type: 'Creation', color: '#60a5fa' },
    { time: '2024-11-26 09:30', action: 'Vendor Risk Score Updated — QuickShip Co (65 → 72)', entity: 'V-2024-004', user: 'System', role: 'Automated', type: 'Risk', color: '#f97316' },
    { time: '2024-11-25 15:20', action: 'Contract Renewal initiated — CTR-2024-003', entity: 'CTR-2024-003', user: 'Ahmad Raza', role: 'Procurement Officer', type: 'Renewal', color: '#38bdf8' },
    { time: '2024-11-25 10:00', action: 'Budget exceeded warning — IT Dept (98% utilized)', entity: 'BUDGET-IT', user: 'System', role: 'Automated', type: 'Budget', color: '#ef4444' },
    { time: '2024-11-24 14:00', action: 'New Vendor registered — SafeNet Solutions', entity: 'V-2024-012', user: 'Procurement Team', role: 'Procurement Officer', type: 'Vendor', color: '#22c55e' },
    { time: '2024-11-24 09:45', action: 'PO-2024-1039 Delivery confirmed', entity: 'PO-2024-1039', user: 'System', role: 'Automated', type: 'Delivery', color: '#22c55e' },
];

const actionTypes = ['All', 'Creation', 'Approval', 'Decision', 'Modification', 'SLA', 'Risk', 'Budget', 'Vendor', 'Delivery', 'Renewal'];

const typeIcons = {
    Creation: FileText, Approval: FileSignature, Decision: AlertTriangle,
    Modification: FileText, SLA: Clock, Risk: AlertTriangle,
    Budget: Package, Vendor: Building2, Delivery: Package, Renewal: FileSignature, All: FileText
};

export default function AuditTrail() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState('All');
    const [dateFrom, setDateFrom] = useState('');
    const [selectedUser, setSelectedUser] = useState('All');

    const users = ['All', ...Array.from(new Set(auditEvents.map(e => e.user)))];

    const filtered = auditEvents.filter(e => {
        const matchSearch = e.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.entity.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.user.toLowerCase().includes(searchTerm.toLowerCase());
        const matchType = selectedType === 'All' || e.type === selectedType;
        const matchUser = selectedUser === 'All' || e.user === selectedUser;
        return matchSearch && matchType && matchUser;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-1">🕵️ Audit Trail System</h1>
                <p className="text-gray-400 text-sm">Complete chronological log of all procurement activities</p>
            </div>

            {/* Filters */}
            <div className="glass-card p-4">
                <div className="grid grid-cols-4 gap-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                        <input
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search audit log..."
                            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-white/30"
                        />
                    </div>
                    {/* Action Type */}
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                        <select
                            value={selectedType}
                            onChange={e => setSelectedType(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-white/30 appearance-none"
                        >
                            {actionTypes.map(t => <option key={t} value={t} style={{ background: '#13171f' }}>{t}</option>)}
                        </select>
                    </div>
                    {/* User filter */}
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                        <select
                            value={selectedUser}
                            onChange={e => setSelectedUser(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-white/30 appearance-none"
                        >
                            {users.map(u => <option key={u} value={u} style={{ background: '#13171f' }}>{u}</option>)}
                        </select>
                    </div>
                    {/* Date */}
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={e => setDateFrom(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-white/30"
                        />
                    </div>
                </div>
            </div>

            {/* Timeline */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-white font-semibold">Activity Log ({filtered.length} events)</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Clock size={12} /> Real-time • All systems
                    </div>
                </div>

                <div className="space-y-0">
                    {filtered.map((event, i) => {
                        const Icon = typeIcons[event.type] || FileText;
                        const isLast = i === filtered.length - 1;
                        return (
                            <div key={i} className="flex items-start gap-4 group">
                                {/* Timeline Column */}
                                <div className="flex flex-col items-center flex-shrink-0" style={{ width: 32 }}>
                                    <div className="p-1.5 rounded-full mt-1" style={{ background: `${event.color}20`, border: `2px solid ${event.color}` }}>
                                        <Icon size={12} style={{ color: event.color }} />
                                    </div>
                                    {!isLast && <div className="w-0.5 flex-1 mt-1 mb-1" style={{ minHeight: 24, background: 'rgba(255,255,255,0.08)' }} />}
                                </div>

                                {/* Content */}
                                <div className={`flex-1 py-2 ${!isLast ? 'pb-4' : ''}`}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-white text-sm font-medium">{event.action}</span>
                                                <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: `${event.color}20`, color: event.color }}>
                                                    {event.type}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 mt-1">
                                                <span className="font-mono text-blue-400 text-xs">{event.entity}</span>
                                                <span className="flex items-center gap-1 text-xs text-gray-400">
                                                    <User size={10} /> {event.user} ({event.role})
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-xs text-gray-500 flex-shrink-0">{event.time.split(' ').reverse().join(' • ')}</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {filtered.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            <FileText size={32} className="mx-auto mb-3 opacity-40" />
                            <p>No audit events matching your filters</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
