import React, { useState, useEffect } from 'react';
import {
    Search, Filter, Eye, FileSignature, Calendar, Clock, Building2,
    CheckCircle, XCircle, AlertTriangle, ChevronLeft, ChevronRight,
    DollarSign, FileText, RefreshCw, Download, AlertCircle, Check, X, Trash2
} from 'lucide-react';
import axios from 'axios';
import { useCurrency } from '../../../src/context/CurrencyContext';

// Status Colors
const statusColors = {
    'active': { bg: 'rgba(34,197,94,0.15)', text: '#22c55e', border: 'rgba(34,197,94,0.3)' },
    'expiring_soon': { bg: 'rgba(251,191,36,0.15)', text: '#fbbf24', border: 'rgba(251,191,36,0.3)' },
    'terminated': { bg: 'rgba(239,68,68,0.15)', text: '#ef4444', border: 'rgba(239,68,68,0.3)' },
};

const approvalStatusColors = {
    'pending': { bg: 'rgba(168,85,247,0.15)', text: '#a855f7', label: 'Pending Approval' },
    'approved': { bg: 'rgba(34,197,94,0.15)', text: '#22c55e', label: 'Approved' },
    'rejected': { bg: 'rgba(239,68,68,0.15)', text: '#ef4444', label: 'Rejected' }
};

// KPI Card
function KpiCard({ icon: Icon, label, value, color, subtext }) {
    return (
        <div className="glass-card p-5" style={{ borderLeft: `3px solid ${color || '#60a5fa'}` }}>
            <div className="flex items-start justify-between mb-2">
                <div className="p-2 rounded-lg" style={{ background: `${color || '#60a5fa'}20` }}>
                    <Icon size={18} style={{ color: color || '#60a5fa' }} />
                </div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{value}</div>
            <div className="text-xs text-gray-400">{label}</div>
            {subtext && <div className="text-xs text-gray-500 mt-1">{subtext}</div>}
        </div>
    );
}

// Contract Detail Modal
function ContractDetailModal({ contract, onClose, onApprove, onReject }) {
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectForm, setShowRejectForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { formatAmount } = useCurrency();
    const displayStatus = (contract.display_status || contract.status || '').toLowerCase();
    const isTerminated = displayStatus === 'terminated';
    const headerBadge = isTerminated
        ? {
            bg: statusColors.terminated.bg,
            text: statusColors.terminated.text,
            label: 'Terminated'
        }
        : {
            bg: approvalStatusColors[contract.approval_status]?.bg,
            text: approvalStatusColors[contract.approval_status]?.text,
            label: approvalStatusColors[contract.approval_status]?.label || 'Unknown'
        };

    const handleApprove = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const response = await axios.post(`/api/contracts/${contract.id}/approve`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onApprove(response.data.contract);
            onClose();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to approve contract');
            setLoading(false);
        }
    };

    const handleReject = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const response = await axios.post(`/api/contracts/${contract.id}/reject`, 
                { reason: rejectReason },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            onReject(response.data.contract);
            onClose();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to reject contract');
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)' }}>
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10" style={{ background: '#0d1117' }}>
                {/* Header */}
                <div className="flex items-start justify-between p-6 border-b border-white/10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="font-mono text-blue-400 font-bold text-lg">#{contract.id}</span>
                            <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ 
                                background: headerBadge.bg,
                                color: headerBadge.text
                            }}>
                                {headerBadge.label}
                            </span>
                        </div>
                        <h2 className="text-2xl font-bold text-white">{contract.title}</h2>
                        <p className="text-gray-400 text-sm">{contract.vendor_name}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {error && (
                        <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Contract Details */}
                    <div className="space-y-4">
                        <h3 className="text-white font-semibold">Contract Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: 'Vendor', value: contract.vendor_name },
                                { label: 'Created By', value: contract.created_by_name },
                                { label: 'Start Date', value: new Date(contract.start_date).toLocaleDateString() },
                                { label: 'End Date', value: new Date(contract.end_date).toLocaleDateString() },
                                { label: 'Value', value: formatAmount(contract.value) },
                                { label: 'Status', value: contract.status || 'Pending' },
                            ].map(item => (
                                <div key={item.label} className="p-3 rounded-lg bg-white/5 border border-white/10">
                                    <div className="text-xs text-gray-400">{item.label}</div>
                                    <div className="text-white font-medium mt-1">{item.value}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Description */}
                    {contract.description && (
                        <div className="p-4 rounded-xl border border-white/10 bg-white/3">
                            <h4 className="text-blue-400 font-semibold mb-2 text-sm">Description</h4>
                            <p className="text-gray-300 text-sm">{contract.description}</p>
                        </div>
                    )}

                    {/* Terms */}
                    {contract.terms && (
                        <div className="p-4 rounded-xl border border-white/10 bg-white/3">
                            <h4 className="text-blue-400 font-semibold mb-2 text-sm">Terms & Conditions</h4>
                            <p className="text-gray-300 text-sm whitespace-pre-wrap">{contract.terms}</p>
                        </div>
                    )}

                    {/* Actions - Only show if pending approval */}
                    {contract.approval_status === 'pending' && (
                        <div className="space-y-4 pt-4 border-t border-white/10">
                            {showRejectForm ? (
                                <form onSubmit={handleReject} className="space-y-3">
                                    <div>
                                        <label className="text-xs text-gray-400 mb-1 block font-semibold">Rejection Reason</label>
                                        <textarea 
                                            value={rejectReason}
                                            onChange={(e) => setRejectReason(e.target.value)}
                                            placeholder="Please provide a reason for rejection..."
                                            required
                                            rows="3"
                                            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-red-500 resize-none"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button 
                                            type="button"
                                            onClick={() => setShowRejectForm(false)}
                                            className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm"
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            type="submit"
                                            disabled={loading}
                                            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 rounded-lg text-white text-sm font-semibold flex items-center justify-center gap-2"
                                        >
                                            {loading ? 'Processing...' : <><XCircle size={14} /> Confirm Rejection</>}
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="flex gap-3">
                                    <button 
                                        onClick={handleApprove}
                                        disabled={loading}
                                        className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 rounded-lg text-white text-sm font-semibold flex items-center justify-center gap-2"
                                    >
                                        {loading ? 'Processing...' : <><CheckCircle size={14} /> Approve Contract</>}
                                    </button>
                                    <button 
                                        onClick={() => setShowRejectForm(true)}
                                        disabled={loading}
                                        className="flex-1 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 rounded-lg text-red-400 text-sm font-semibold flex items-center justify-center gap-2"
                                    >
                                        <XCircle size={14} /> Reject Contract
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Terminate Contract Modal
function TerminateContractModal({ contract, onClose, onTerminate }) {
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleTerminate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const response = await axios.post(`/api/contracts/${contract.id}/terminate`, 
                { reason },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            onTerminate(response.data.contract);
            onClose();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to terminate contract');
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)' }}>
            <div className="glass-card p-6 w-full max-w-xl">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white">Terminate Contract</h3>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-gray-400"><X size={18} /></button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleTerminate} className="space-y-4">
                    <div className="p-4 rounded-lg border border-white/10 bg-white/5">
                        <h4 className="text-sm font-semibold text-white mb-2">{contract.title}</h4>
                        <p className="text-xs text-gray-400">{contract.vendor_name}</p>
                    </div>

                    <div>
                        <label className="text-xs text-gray-400 mb-1 block font-semibold">Termination Reason *</label>
                        <textarea 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Provide reason for termination..."
                            required
                            rows="4"
                            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-red-500 resize-none"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button 
                            type="button"
                            onClick={onClose} 
                            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 rounded-lg text-white text-sm font-semibold flex items-center gap-2"
                        >
                            {loading ? 'Processing...' : <><Trash2 size={14} /> Terminate Contract</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Main Component
export default function ContractOversight() {
    const { formatAmount } = useCurrency();
    const [pendingContracts, setPendingContracts] = useState([]);
    const [activeContracts, setActiveContracts] = useState([]);
    const [terminatedContracts, setTerminatedContracts] = useState([]);
    const [stats, setStats] = useState({
        active_count: 0,
        expiring_soon_count: 0,
        terminated_count: 0,
        pending_approval_count: 0,
        total_active_value: 0,
        total_approved_value: 0
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [currentTab, setCurrentTab] = useState('pending'); // pending, approved, terminated
    const [selectedContract, setSelectedContract] = useState(null);
    const [showTerminateModal, setShowTerminateModal] = useState(null);
    const [loading, setLoading] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

    const toNumber = (value) => Number(value || 0);

    // Fetch contracts with auto-polling
    useEffect(() => {
        fetchContracts();
        fetchStats();

        // Set up auto-refresh every 5 seconds
        const pollingInterval = setInterval(() => {
            fetchContracts();
            fetchStats();
        }, 5000);

        return () => clearInterval(pollingInterval);
    }, []);

    const fetchContracts = async () => {
        try {
            setLoading(true);
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');

            // Fetch pending contracts
            const pendingRes = await axios.get('/api/contracts?approvalStatus=pending', {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Fetch approved active contracts (includes expiring soon in display_status)
            const approvedRes = await axios.get('/api/contracts?approvalStatus=approved&status=active', {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Fetch terminated contracts separately
            const terminatedRes = await axios.get('/api/contracts?status=terminated', {
                headers: { Authorization: `Bearer ${token}` }
            });

            setPendingContracts(pendingRes.data.contracts || []);
            setActiveContracts(approvedRes.data.contracts || []);
            setTerminatedContracts(terminatedRes.data.contracts || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching contracts:', error);
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const response = await axios.get('/api/contracts/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const rawStats = response.data.stats || {};
            setStats({
                active_count: toNumber(rawStats.active_count),
                expiring_soon_count: toNumber(rawStats.expiring_soon_count),
                terminated_count: toNumber(rawStats.terminated_count),
                pending_approval_count: toNumber(rawStats.pending_approval_count),
                total_active_value: toNumber(rawStats.total_active_value),
                total_approved_value: toNumber(rawStats.total_approved_value)
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleApprove = (contract) => {
        setPendingContracts(pendingContracts.filter(c => c.id !== contract.id));
        setActiveContracts([...activeContracts, contract]);
        fetchStats();
    };

    const handleReject = (contract) => {
        setPendingContracts(pendingContracts.filter(c => c.id !== contract.id));
        fetchStats();
    };

    const handleTerminate = (contract) => {
        setActiveContracts(prev => prev.filter(c => c.id !== contract.id));
        setTerminatedContracts(prev => [contract, ...prev]);
        fetchStats();
    };

    const handleDelete = async (contractId) => {
        try {
            setDeletingId(contractId);
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            await axios.delete(`/api/contracts/${contractId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setActiveContracts(prev => prev.filter(c => c.id !== contractId));
            setPendingContracts(prev => prev.filter(c => c.id !== contractId));
            setTerminatedContracts(prev => prev.filter(c => c.id !== contractId));
            if (selectedContract?.id === contractId) {
                setSelectedContract(null);
            }
            fetchStats();
        } catch (error) {
            console.error('Error deleting contract:', error);
        } finally {
            setDeletingId(null);
        }
    };

    // Get current tab data
    const currentData = currentTab === 'pending'
        ? pendingContracts
        : currentTab === 'approved'
            ? activeContracts
            : terminatedContracts;
    const filteredData = currentData.filter(c => {
        const matchSearch = String(c.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.vendor_name || '').toLowerCase().includes(searchTerm.toLowerCase());
        return matchSearch;
    });

    // Pagination
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const kpis = [
        {
            icon: FileSignature,
            label: 'Total Contracts',
            value: pendingContracts.length + activeContracts.length + terminatedContracts.length,
            color: '#60a5fa'
        },
        {
            icon: AlertTriangle,
            label: 'Pending Approval',
            value: stats.pending_approval_count,
            color: '#a855f7'
        },
        {
            icon: CheckCircle,
            label: 'Active Contracts',
            value: stats.active_count,
            color: '#22c55e'
        },
        {
            icon: AlertTriangle,
            label: 'Expiring Soon',
            value: stats.expiring_soon_count,
            color: '#f59e0b'
        },
        {
            icon: Trash2,
            label: 'Terminated',
            value: terminatedContracts.length,
            color: '#ef4444'
        }
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-1">📋 Contract Oversight</h1>
                <p className="text-gray-400 text-sm">Approve, manage, and track all contracts</p>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-5 gap-4">
                {kpis.map((kpi, i) => (
                    <KpiCard key={i} {...kpi} />
                ))}
            </div>

            {/* Contracts Section */}
            <div className="glass-card overflow-hidden">
                {/* Tabs */}
                <div className="flex border-b border-white/10">
                    <button
                        onClick={() => {
                            setCurrentTab('pending');
                            setCurrentPage(1);
                        }}
                        className={`flex-1 px-6 py-4 font-medium text-sm transition-colors border-b-2 ${
                            currentTab === 'pending'
                                ? 'text-blue-400 border-blue-400'
                                : 'text-gray-400 border-transparent hover:text-white'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <AlertTriangle size={16} />
                            Pending Approval ({pendingContracts.length})
                        </div>
                    </button>
                    <button
                        onClick={() => {
                            setCurrentTab('approved');
                            setCurrentPage(1);
                        }}
                        className={`flex-1 px-6 py-4 font-medium text-sm transition-colors border-b-2 ${
                            currentTab === 'approved'
                                ? 'text-blue-400 border-blue-400'
                                : 'text-gray-400 border-transparent hover:text-white'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <CheckCircle size={16} />
                            Approved ({activeContracts.length})
                        </div>
                    </button>
                    <button
                        onClick={() => {
                            setCurrentTab('terminated');
                            setCurrentPage(1);
                        }}
                        className={`flex-1 px-6 py-4 font-medium text-sm transition-colors border-b-2 ${
                            currentTab === 'terminated'
                                ? 'text-blue-400 border-blue-400'
                                : 'text-gray-400 border-transparent hover:text-white'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Trash2 size={16} />
                            Terminated ({terminatedContracts.length})
                        </div>
                    </button>
                </div>

                {/* Search Bar */}
                <div className="p-4 border-b border-white/10">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            value={searchTerm}
                            onChange={e => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder="Search contracts..."
                            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-white/30"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs text-gray-400 border-b border-white/10">
                                {['Contract ID', 'Title', 'Vendor', 'Value', 'Dates', currentTab === 'pending' ? 'Created By' : 'Status', 'Actions'].map(h => (
                                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {paginatedData.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-4 py-6 text-center text-gray-400">
                                        No contracts found
                                    </td>
                                </tr>
                            ) : paginatedData.map(contract => {
                                const displayStatus = contract.display_status || contract.status;
                                const sc = statusColors[displayStatus?.toLowerCase()] || statusColors['active'];
                                return (
                                    <tr key={contract.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-4 py-3 font-mono text-blue-400 text-sm font-bold">{contract.id}</td>
                                        <td className="px-4 py-3 text-white font-medium text-sm">{contract.title}</td>
                                        <td className="px-4 py-3 text-gray-300 text-sm">{contract.display_vendor_name || contract.vendor_name || 'N/A'}</td>
                                        <td className="px-4 py-3 text-white font-semibold text-sm">{formatAmount(contract.value)}</td>
                                        <td className="px-4 py-3 text-gray-400 text-sm">
                                            <div className="text-xs">{new Date(contract.start_date).toLocaleDateString()}</div>
                                            <div className="text-xs">→ {new Date(contract.end_date).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            {currentTab === 'pending' ? (
                                                <div className="text-gray-300 text-sm">{contract.created_by_name}</div>
                                            ) : (
                                                <span className="px-2.5 py-1 rounded-full text-xs font-medium border" style={{ background: sc.bg, color: sc.text, borderColor: sc.border }}>
                                                    {displayStatus?.replace('_', ' ').toUpperCase()}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setSelectedContract(contract)}
                                                    className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white"
                                                    title="View"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                                {currentTab === 'approved' && contract.status === 'active' && (
                                                    <button
                                                        onClick={() => setShowTerminateModal(contract)}
                                                        className="p-1.5 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400"
                                                        title="Terminate"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                                {currentTab === 'terminated' && (
                                                    <button
                                                        onClick={() => handleDelete(contract.id)}
                                                        disabled={deletingId === contract.id}
                                                        className="p-1.5 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400 disabled:opacity-50"
                                                        title="Delete Permanently"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between p-4 border-t border-white/10">
                        <div className="text-xs text-gray-400">
                            Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredData.length)} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length}
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <div className="text-xs text-gray-400">
                                Page {currentPage} of {totalPages}
                            </div>
                            <button
                                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                disabled={currentPage === totalPages}
                                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modals */}
            {selectedContract && (
                <ContractDetailModal
                    contract={selectedContract}
                    onClose={() => setSelectedContract(null)}
                    onApprove={handleApprove}
                    onReject={handleReject}
                />
            )}

            {showTerminateModal && (
                <TerminateContractModal
                    contract={showTerminateModal}
                    onClose={() => setShowTerminateModal(null)}
                    onTerminate={handleTerminate}
                />
            )}
        </div>
    );
}
