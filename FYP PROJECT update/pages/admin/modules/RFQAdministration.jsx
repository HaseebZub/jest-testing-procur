import React, { useState, useMemo, useEffect } from 'react';
import {
    Search, Filter, Eye, Edit2, Trash2, ClipboardList, Calendar, Clock,
    Building2, Users, CheckCircle, XCircle, AlertTriangle, ChevronLeft,
    ChevronRight, FileText, DollarSign, Package, Award, RefreshCw
} from 'lucide-react';

import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const statusOptions = ['All Status', 'Open', 'Awarded', 'Closed'];
const priorityOptions = ['All Priority', 'Critical'];

export default function RFQAdministration() {
    const { formatAmount } = useCurrency();
    const [rfqs, setRFQs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [priorityFilter, setPriorityFilter] = useState('All Priority');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [actionPanelType, setActionPanelType] = useState(null); // view | extend | cancel
    const [selectedRFQ, setSelectedRFQ] = useState(null);
    const [newDeadline, setNewDeadline] = useState('');
    const itemsPerPage = 10;

    const closeActionPanel = () => {
        setActionPanelType(null);
        setSelectedRFQ(null);
        setNewDeadline('');
    };

    const getAuthHeaders = () => {
        const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };
    };

    // Fetch RFQs from backend
    useEffect(() => {
        fetchRFQs();
    }, []);

    const fetchRFQs = async () => {
        try {
            setLoading(true);
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            
            if (!token) {
                console.warn('No token found');
                setLoading(false);
                return;
            }
            
            const response = await fetch(`${API_BASE}/rfqs`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch RFQs');
            }

            const data = await response.json();
            console.log('Admin - Fetched RFQs:', data);
            
            // Transform backend data to match admin view format
            const transformedRfqs = data.map(rfq => {
                // Parse items if string
                let items = rfq.items || [];
                if (typeof items === 'string') {
                    try {
                        items = JSON.parse(items);
                    } catch (e) {
                        items = [];
                    }
                }

                // Budget integration priority: explicit backend budget -> computed from items.
                const backendBudget = Number(rfq.total_budget ?? rfq.budget ?? 0);
                const computedBudget = Array.isArray(items)
                    ? items.reduce((sum, item) => {
                        const qty = Number(item.quantity || 0);
                        const unit = Number(item.unitPrice ?? item.unit_price ?? 0);
                        return sum + (qty * unit);
                    }, 0)
                    : 0;
                const budget = backendBudget > 0 ? backendBudget : computedBudget;

                const rawStatus = String(rfq.status || '').toLowerCase();
                let normalizedStatus = 'Open';
                if (rawStatus === 'awarded') normalizedStatus = 'Awarded';
                if (['closed', 'cancelled', 'rejected'].includes(rawStatus)) normalizedStatus = 'Closed';

                return {
                    id: rfq.id,
                    title: rfq.title,
                    category: rfq.category || 'General',
                    createdBy: rfq.created_by_name || 'Unknown',
                    createdDate: rfq.created_at?.split('T')[0] || '',
                    deadline: rfq.due_date?.split('T')[0] || '',
                    status: normalizedStatus,
                    budget: budget,
                    invitedVendors: rfq.invited_vendors || 0,
                    bidsReceived: rfq.bid_count || 0,
                    awardedTo: rfq.winner || null,
                    priority: String(rfq.priority || 'Normal').toLowerCase() === 'critical' ? 'Critical' : 'Normal',
                    department: rfq.department || 'General'
                };
            });
            
            setRFQs(transformedRfqs);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching RFQs:', error);
            setNotification({
                type: 'error',
                message: 'Failed to load RFQs from database'
            });
            setTimeout(() => setNotification(null), 3000);
            setLoading(false);
        }
    };

    // Stats
    const stats = {
        total: rfqs.length,
        open: rfqs.filter(r => r.status === 'Open').length,
        closed: rfqs.filter(r => r.status === 'Closed').length,
        awarded: rfqs.filter(r => r.status === 'Awarded').length,
        totalBudget: rfqs.reduce((sum, r) => sum + r.budget, 0)
    };

    // Filtered RFQs
    const filteredRFQs = useMemo(() => {
        return rfqs.filter(rfq => {
            const searchLower = searchTerm.toLowerCase();
            const matchesSearch = String(rfq.id).toLowerCase().includes(searchLower) ||
                                  (rfq.title || '').toLowerCase().includes(searchLower) ||
                                  (rfq.createdBy || '').toLowerCase().includes(searchLower);
            const matchesStatus = statusFilter === 'All Status' || rfq.status === statusFilter;
            const matchesPriority = priorityFilter === 'All Priority' || rfq.priority === priorityFilter;
            
            let matchesDate = true;
            if (dateFrom) matchesDate = matchesDate && rfq.createdDate >= dateFrom;
            if (dateTo) matchesDate = matchesDate && rfq.createdDate <= dateTo;
            
            return matchesSearch && matchesStatus && matchesPriority && matchesDate;
        });
    }, [rfqs, searchTerm, statusFilter, priorityFilter, dateFrom, dateTo]);

    // Pagination
    const totalPages = Math.ceil(filteredRFQs.length / itemsPerPage);
    const paginatedRFQs = filteredRFQs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleCancelRFQ = () => {
        if (!selectedRFQ) return;

        (async () => {
            try {
                const response = await fetch(`${API_BASE}/rfqs/${selectedRFQ.id}`, {
                    method: 'PUT',
                    headers: getAuthHeaders(),
                    body: JSON.stringify({ status: 'closed' })
                });

                if (!response.ok) {
                    const err = await response.json().catch(() => ({}));
                    throw new Error(err.error || 'Failed to close RFQ');
                }

                await fetchRFQs();
                setNotification({ type: 'success', message: `RFQ ${selectedRFQ.id} moved to Closed` });
                setTimeout(() => setNotification(null), 2500);
                closeActionPanel();
            } catch (error) {
                setNotification({ type: 'error', message: error.message || 'Failed to close RFQ' });
                setTimeout(() => setNotification(null), 3000);
            }
        })();
    };

    const handleExtendDeadline = () => {
        if (!selectedRFQ || !newDeadline) return;
        if (new Date(newDeadline) <= new Date(selectedRFQ.deadline)) {
            setNotification({ type: 'error', message: 'New deadline must be after current deadline' });
            setTimeout(() => setNotification(null), 2500);
            return;
        }

        (async () => {
            try {
                const response = await fetch(`${API_BASE}/rfqs/${selectedRFQ.id}`, {
                    method: 'PUT',
                    headers: getAuthHeaders(),
                    body: JSON.stringify({ dueDate: newDeadline })
                });

                if (!response.ok) {
                    const err = await response.json().catch(() => ({}));
                    throw new Error(err.error || 'Failed to update deadline');
                }

                await fetchRFQs();
                setNotification({ type: 'success', message: `Deadline updated for RFQ ${selectedRFQ.id}` });
                setTimeout(() => setNotification(null), 2500);
                closeActionPanel();
            } catch (error) {
                setNotification({ type: 'error', message: error.message || 'Failed to update deadline' });
                setTimeout(() => setNotification(null), 3000);
            }
        })();
    };

    const handleApproveRFQ = async (rfq) => {
        try {
            const response = await fetch(`${API_BASE}/rfqs/${rfq.id}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ status: 'awarded' })
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err.error || 'Failed to approve RFQ');
            }

            await fetchRFQs();
            setNotification({ type: 'success', message: `RFQ ${rfq.id} approved and marked as Awarded` });
            setTimeout(() => setNotification(null), 2500);
        } catch (error) {
            setNotification({ type: 'error', message: error.message || 'Failed to approve RFQ' });
            setTimeout(() => setNotification(null), 3000);
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            Open: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            Awarded: 'bg-green-500/20 text-green-400 border-green-500/30',
            Closed: 'bg-red-500/20 text-red-400 border-red-500/30'
        };
        return styles[status] || styles.Open;
    };

    const getPriorityBadge = (priority) => {
        const styles = {
            Critical: 'bg-red-500/20 text-red-400',
            Normal: 'bg-yellow-500/20 text-yellow-400'
        };
        return styles[priority] || styles.Normal;
    };

    const isDeadlineNear = (deadline) => {
        const daysLeft = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
        return daysLeft <= 3 && daysLeft >= 0;
    };

    const isDeadlinePassed = (deadline) => {
        return new Date(deadline) < new Date();
    };

    return (
        <div className="space-y-6">
            {/* Loading State */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
                    <div style={{ 
                        border: '4px solid rgba(59, 130, 246, 0.3)', 
                        borderTop: '4px solid #3b82f6',
                        borderRadius: '50%',
                        width: '48px',
                        height: '48px',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 16px'
                    }} />
                    <p>Loading RFQs from database...</p>
                </div>
            ) : (
                <>
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">RFQ Administration</h1>
                    <p className="text-gray-400">Monitor and manage all RFQs across the organization</p>
                </div>
                <button 
                    onClick={fetchRFQs}
                    className="btn-secondary flex items-center gap-2"
                    title="Refresh data"
                >
                    <RefreshCw size={18} /> Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-5 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total RFQs</p>
                            <p className="text-2xl font-bold text-white">{stats.total}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <ClipboardList size={20} className="text-white" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Open</p>
                            <p className="text-2xl font-bold text-blue-400">{stats.open}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <FileText size={20} className="text-blue-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Closed</p>
                            <p className="text-2xl font-bold text-yellow-400">{stats.closed}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <Clock size={20} className="text-yellow-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Awarded</p>
                            <p className="text-2xl font-bold text-green-400">{stats.awarded}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <Award size={20} className="text-green-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Budget</p>
                            <p className="text-2xl font-bold text-white">{formatAmount(stats.totalBudget, { compact: true })}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <DollarSign size={20} className="text-purple-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search RFQs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-white/30"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                    >
                        {statusOptions.map(status => (
                            <option 
                                key={status} 
                                value={status}
                                style={{ backgroundColor: '#1a1a2e', color: '#ffffff' }}
                            >
                                {status}
                            </option>
                        ))}
                    </select>
                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                    >
                        {priorityOptions.map(priority => (
                            <option 
                                key={priority} 
                                value={priority}
                                style={{ backgroundColor: '#1a1a2e', color: '#ffffff' }}
                            >
                                {priority}
                            </option>
                        ))}
                    </select>
                    <div className="flex items-center gap-2">
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                        />
                        <span className="text-gray-400">to</span>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                        />
                    </div>
                </div>
            </div>

            {/* Inline Action Panel (replaces blur modals for stability) */}
            {selectedRFQ && actionPanelType && (
                <div className="glass-card p-4 border border-white/10">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h3 className="text-white font-semibold">
                                {actionPanelType === 'view' && `RFQ Details - ${selectedRFQ.id}`}
                                {actionPanelType === 'extend' && `Extend Deadline - ${selectedRFQ.id}`}
                                {actionPanelType === 'cancel' && `Close RFQ - ${selectedRFQ.id}`}
                            </h3>
                            <p className="text-gray-400 text-sm">{selectedRFQ.title}</p>
                        </div>
                        <button onClick={closeActionPanel} className="btn-secondary">Close</button>
                    </div>

                    {actionPanelType === 'view' && (
                        <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                            <div className="p-3 rounded-lg bg-white/5 border border-white/10"><span className="text-gray-400">Status: </span><span className="text-white">{selectedRFQ.status}</span></div>
                            <div className="p-3 rounded-lg bg-white/5 border border-white/10"><span className="text-gray-400">Priority: </span><span className="text-white">{selectedRFQ.priority}</span></div>
                            <div className="p-3 rounded-lg bg-white/5 border border-white/10"><span className="text-gray-400">Deadline: </span><span className="text-white">{selectedRFQ.deadline}</span></div>
                            <div className="p-3 rounded-lg bg-white/5 border border-white/10"><span className="text-gray-400">Budget: </span><span className="text-white">{formatAmount(Number(selectedRFQ.budget || 0), { compact: true })}</span></div>
                        </div>
                    )}

                    {actionPanelType === 'extend' && (
                        <div className="mt-4 flex flex-wrap items-end gap-3">
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">Current Deadline</label>
                                <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm">{selectedRFQ.deadline}</div>
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">New Deadline</label>
                                <input
                                    type="date"
                                    value={newDeadline}
                                    onChange={(e) => setNewDeadline(e.target.value)}
                                    min={selectedRFQ.deadline}
                                    className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white outline-none focus:border-white/30"
                                />
                            </div>
                            <button onClick={handleExtendDeadline} className="btn-primary">Save Deadline</button>
                        </div>
                    )}

                    {actionPanelType === 'cancel' && (
                        <div className="mt-4 flex items-center justify-between gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                            <p className="text-red-300 text-sm">This will mark RFQ {selectedRFQ.id} as Closed.</p>
                            <button onClick={handleCancelRFQ} className="btn-primary bg-red-600 hover:bg-red-700">Confirm Close</button>
                        </div>
                    )}
                </div>
            )}

            {/* RFQs Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">RFQ</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Category</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Created By</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Deadline</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Bids</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Status</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Priority</th>
                                <th className="text-right p-4 text-gray-400 font-medium text-sm">Budget</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedRFQs.map((rfq) => (
                                <tr key={rfq.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div>
                                            <p className="text-white font-medium">{rfq.id}</p>
                                            <p className="text-gray-500 text-xs truncate max-w-[200px]">{rfq.title}</p>
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-300 text-sm">{rfq.category}</td>
                                    <td className="p-4">
                                        <p className="text-gray-300 text-sm">{rfq.createdBy}</p>
                                        <p className="text-gray-500 text-xs">{rfq.department}</p>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className={`flex items-center justify-center gap-1 text-sm ${
                                            isDeadlinePassed(rfq.deadline) ? 'text-red-400' :
                                            isDeadlineNear(rfq.deadline) ? 'text-yellow-400' : 'text-gray-300'
                                        }`}>
                                            {isDeadlineNear(rfq.deadline) && !isDeadlinePassed(rfq.deadline) && <AlertTriangle size={14} />}
                                            {rfq.deadline}
                                        </div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className="text-white">{rfq.bidsReceived}</span>
                                        <span className="text-gray-500">/{rfq.invitedVendors}</span>
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(rfq.status)}`}>
                                            {rfq.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getPriorityBadge(rfq.priority)}`}>
                                            {rfq.priority}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right text-white font-medium">
                                        {formatAmount(rfq.budget, { compact: true })}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={() => { setSelectedRFQ(rfq); setActionPanelType('view'); }}
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                title="View Details"
                                            >
                                                <Eye size={16} className="text-gray-400" />
                                            </button>
                                            {rfq.status === 'Open' && (
                                                <>
                                                    <button 
                                                        onClick={() => { setSelectedRFQ(rfq); setNewDeadline(rfq.deadline); setActionPanelType('extend'); }}
                                                        className="p-2 hover:bg-blue-500/20 rounded-lg transition-colors"
                                                        title="Extend Deadline"
                                                    >
                                                        <Calendar size={16} className="text-blue-400" />
                                                    </button>
                                                    <button 
                                                        onClick={() => { setSelectedRFQ(rfq); setActionPanelType('cancel'); }}
                                                        className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                                                        title="Cancel RFQ"
                                                    >
                                                        <XCircle size={16} className="text-red-400" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleApproveRFQ(rfq)}
                                                        className="p-2 hover:bg-green-500/20 rounded-lg transition-colors"
                                                        title="Approve RFQ"
                                                    >
                                                        <CheckCircle size={16} className="text-green-400" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between p-4 border-t border-white/10">
                    <p className="text-gray-400 text-sm">
                        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredRFQs.length)} of {filteredRFQs.length} RFQs
                    </p>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                        >
                            <ChevronLeft size={18} className="text-gray-400" />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                    currentPage === page ? 'bg-white text-black' : 'text-gray-400 hover:bg-white/10'
                                }`}
                            >
                                {page}
                            </button>
                        ))}
                        <button 
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                        >
                            <ChevronRight size={18} className="text-gray-400" />
                        </button>
                    </div>
                </div>

            </div>

            </>
            )}

            {/* Notification Toast */}
            {notification && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    backgroundColor: notification.type === 'success' ? '#10b981' : '#ef4444',
                    color: '#ffffff',
                    padding: '16px 24px',
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    zIndex: 10000,
                    fontSize: '15px',
                    fontWeight: '600',
                    maxWidth: '400px'
                }}>
                    {notification.type === 'success' ? <CheckCircle size={24} /> : <XCircle size={24} />}
                    <span>{notification.message}</span>
                </div>
            )}
        </div>
    );
}
