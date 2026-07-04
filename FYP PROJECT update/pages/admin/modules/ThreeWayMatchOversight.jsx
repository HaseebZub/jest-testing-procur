import React, { useState, useMemo } from 'react';
import {
    Search, Filter, Eye, FileCheck, Calendar, Clock, Building2,
    CheckCircle, XCircle, AlertTriangle, ChevronLeft, ChevronRight,
    DollarSign, FileText, Download, AlertCircle, Link2, Link2Off,
    Package, Receipt, ClipboardCheck, RefreshCw
} from 'lucide-react';
import { useCurrency } from '../../../src/context/CurrencyContext';

// Mock 3-Way Match Data
const initialMatches = [
    { 
        id: 'TWM-2024-0089', 
        poNumber: 'PO-2024-0234',
        grnNumber: 'GRN-2024-0456',
        invoiceNumber: 'INV-2024-3456',
        vendor: 'TechSupply Inc',
        vendorId: 'VND-001',
        poAmount: 450000,
        grnAmount: 450000,
        invoiceAmount: 450000,
        poQty: 100,
        grnQty: 100,
        invoiceQty: 100,
        status: 'Full Match',
        matchDate: '2024-12-01',
        discrepancyType: null,
        department: 'IT Department',
        category: 'IT Equipment'
    },
    { 
        id: 'TWM-2024-0088', 
        poNumber: 'PO-2024-0233',
        grnNumber: 'GRN-2024-0455',
        invoiceNumber: 'INV-2024-3455',
        vendor: 'GlobalParts Ltd',
        vendorId: 'VND-002',
        poAmount: 800000,
        grnAmount: 780000,
        invoiceAmount: 780000,
        poQty: 200,
        grnQty: 195,
        invoiceQty: 195,
        status: 'Quantity Variance',
        matchDate: '2024-11-28',
        discrepancyType: 'Quantity',
        department: 'Production',
        category: 'Raw Materials'
    },
    { 
        id: 'TWM-2024-0087', 
        poNumber: 'PO-2024-0232',
        grnNumber: 'GRN-2024-0454',
        invoiceNumber: 'INV-2024-3454',
        vendor: 'Prime Solutions',
        vendorId: 'VND-003',
        poAmount: 300000,
        grnAmount: 300000,
        invoiceAmount: 320000,
        poQty: 50,
        grnQty: 50,
        invoiceQty: 50,
        status: 'Price Variance',
        matchDate: '2024-11-25',
        discrepancyType: 'Price',
        department: 'Admin',
        category: 'Services'
    },
    { 
        id: 'TWM-2024-0086', 
        poNumber: 'PO-2024-0231',
        grnNumber: 'GRN-2024-0453',
        invoiceNumber: 'INV-2024-3453',
        vendor: 'Elite Services',
        vendorId: 'VND-004',
        poAmount: 150000,
        grnAmount: 150000,
        invoiceAmount: 150000,
        poQty: 25,
        grnQty: 25,
        invoiceQty: 25,
        status: 'Resolved',
        matchDate: '2024-11-20',
        discrepancyType: null,
        department: 'Admin',
        category: 'Maintenance'
    },
    { 
        id: 'TWM-2024-0085', 
        poNumber: 'PO-2024-0230',
        grnNumber: null,
        invoiceNumber: 'INV-2024-3452',
        vendor: 'QuickSupply Co',
        vendorId: 'VND-005',
        poAmount: 95000,
        grnAmount: null,
        invoiceAmount: 95000,
        poQty: 30,
        grnQty: null,
        invoiceQty: 30,
        status: 'Pending GRN',
        matchDate: '2024-11-15',
        discrepancyType: 'Missing Document',
        department: 'Admin',
        category: 'Office Supplies'
    },
    { 
        id: 'TWM-2024-0084', 
        poNumber: 'PO-2024-0229',
        grnNumber: 'GRN-2024-0452',
        invoiceNumber: null,
        vendor: 'BuildRight Corp',
        vendorId: 'VND-006',
        poAmount: 250000,
        grnAmount: 250000,
        invoiceAmount: null,
        poQty: 75,
        grnQty: 75,
        invoiceQty: null,
        status: 'Pending Invoice',
        matchDate: '2024-11-12',
        discrepancyType: 'Missing Document',
        department: 'Facilities',
        category: 'Construction'
    },
];

const statusOptions = ['All Status', 'Full Match', 'Price Variance', 'Quantity Variance', 'Pending GRN', 'Pending Invoice', 'Resolved', 'Disputed'];

export default function ThreeWayMatchOversight() {
    const [matches, setMatches] = useState(initialMatches);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [currentPage, setCurrentPage] = useState(1);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showResolveModal, setShowResolveModal] = useState(false);
    const [selectedMatch, setSelectedMatch] = useState(null);
    const [resolution, setResolution] = useState({ action: 'accept', notes: '' });
    const itemsPerPage = 10;
    const { formatAmount } = useCurrency();

    // Stats
    const stats = {
        total: matches.length,
        fullMatch: matches.filter(m => m.status === 'Full Match').length,
        variances: matches.filter(m => m.status === 'Price Variance' || m.status === 'Quantity Variance').length,
        pending: matches.filter(m => m.status === 'Pending GRN' || m.status === 'Pending Invoice').length,
        resolved: matches.filter(m => m.status === 'Resolved').length,
        matchRate: Math.round((matches.filter(m => m.status === 'Full Match' || m.status === 'Resolved').length / matches.length) * 100)
    };

    // Filtered Matches
    const filteredMatches = useMemo(() => {
        return matches.filter(match => {
            const matchesSearch = match.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  match.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  match.poNumber.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'All Status' || match.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [matches, searchTerm, statusFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredMatches.length / itemsPerPage);
    const paginatedMatches = filteredMatches.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleResolveMatch = () => {
        if (resolution.action === 'accept') {
            setMatches(matches.map(m => m.id === selectedMatch.id ? { ...m, status: 'Resolved', discrepancyType: null } : m));
        }
        setShowResolveModal(false);
        setSelectedMatch(null);
        setResolution({ action: 'accept', notes: '' });
    };

    const getStatusBadge = (status) => {
        const styles = {
            'Full Match': 'bg-green-500/20 text-green-400 border-green-500/30',
            'Price Variance': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
            'Quantity Variance': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            'Pending GRN': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            'Pending Invoice': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
            Resolved: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
            Disputed: 'bg-red-500/20 text-red-400 border-red-500/30'
        };
        return styles[status] || styles['Full Match'];
    };

    const getMatchIcon = (status) => {
        switch(status) {
            case 'Full Match':
            case 'Resolved':
                return <Link2 size={16} className="text-green-400" />;
            case 'Pending GRN':
            case 'Pending Invoice':
                return <Clock size={16} className="text-blue-400" />;
            default:
                return <Link2Off size={16} className="text-orange-400" />;
        }
    };

    const calculateVariance = (expected, actual) => {
        if (!expected || !actual) return null;
        const variance = ((actual - expected) / expected) * 100;
        return variance.toFixed(1);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">3-Way Match Oversight</h1>
                    <p className="text-gray-400">Monitor PO, GRN, and Invoice matching status</p>
                </div>
                <div className="flex gap-3">
                    <button className="btn-secondary flex items-center gap-2">
                        <RefreshCw size={16} /> Refresh
                    </button>
                    <button className="btn-secondary flex items-center gap-2">
                        <Download size={16} /> Export
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-6 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Records</p>
                            <p className="text-2xl font-bold text-white">{stats.total}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <ClipboardCheck size={20} className="text-white" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Full Match</p>
                            <p className="text-2xl font-bold text-green-400">{stats.fullMatch}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <Link2 size={20} className="text-green-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Variances</p>
                            <p className="text-2xl font-bold text-orange-400">{stats.variances}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
                            <AlertTriangle size={20} className="text-orange-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Pending</p>
                            <p className="text-2xl font-bold text-blue-400">{stats.pending}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <Clock size={20} className="text-blue-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Resolved</p>
                            <p className="text-2xl font-bold text-gray-300">{stats.resolved}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-gray-500/20 flex items-center justify-center">
                            <CheckCircle size={20} className="text-gray-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Match Rate</p>
                            <p className="text-2xl font-bold text-white">{stats.matchRate}%</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <FileCheck size={20} className="text-purple-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Alerts */}
            {stats.variances > 0 && (
                <div className="glass-card p-4 border-l-4 border-orange-500">
                    <div className="flex items-center gap-3">
                        <AlertCircle size={24} className="text-orange-400" />
                        <div>
                            <p className="text-white font-medium">Variance Alert</p>
                            <p className="text-gray-400 text-sm">{stats.variances} record(s) have price or quantity variances requiring review.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search matches..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-white/30"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        {statusOptions.map(status => <option key={status} value={status}>{status}</option>)}
                    </select>
                </div>
            </div>

            {/* Matches Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Match ID</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Vendor</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">PO</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">GRN</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Invoice</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Status</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Variance</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedMatches.map((match) => (
                                <tr key={match.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            {getMatchIcon(match.status)}
                                            <div>
                                                <p className="text-white font-medium">{match.id}</p>
                                                <p className="text-gray-500 text-xs">{match.matchDate}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white text-xs font-medium">
                                                {match.vendor.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-gray-300 text-sm">{match.vendor}</p>
                                                <p className="text-gray-500 text-xs">{match.category}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div>
                                            <p className="text-gray-300 text-sm">{match.poNumber}</p>
                                            <p className="text-gray-500 text-xs">{formatAmount(match.poAmount) || 'N/A'}</p>
                                        </div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div>
                                            <p className={`text-sm ${match.grnNumber ? 'text-gray-300' : 'text-yellow-400'}`}>
                                                {match.grnNumber || 'Pending'}
                                            </p>
                                            <p className="text-gray-500 text-xs">
                                                {match.grnAmount ? formatAmount(match.grnAmount) : '-'}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div>
                                            <p className={`text-sm ${match.invoiceNumber ? 'text-gray-300' : 'text-yellow-400'}`}>
                                                {match.invoiceNumber || 'Pending'}
                                            </p>
                                            <p className="text-gray-500 text-xs">
                                                {match.invoiceAmount ? formatAmount(match.invoiceAmount) : '-'}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(match.status)}`}>
                                            {match.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center">
                                        {match.status === 'Price Variance' ? (
                                            <span className={`text-sm ${
                                                parseFloat(calculateVariance(match.poAmount, match.invoiceAmount)) > 0 
                                                    ? 'text-red-400' 
                                                    : 'text-green-400'
                                            }`}>
                                                {calculateVariance(match.poAmount, match.invoiceAmount) > 0 ? '+' : ''}
                                                {calculateVariance(match.poAmount, match.invoiceAmount)}%
                                            </span>
                                        ) : match.status === 'Quantity Variance' ? (
                                            <span className="text-yellow-400 text-sm">
                                                {match.grnQty - match.poQty} units
                                            </span>
                                        ) : (
                                            <span className="text-gray-500 text-sm">-</span>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={() => { setSelectedMatch(match); setShowDetailsModal(true); }}
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                title="View Details"
                                            >
                                                <Eye size={16} className="text-gray-400" />
                                            </button>
                                            {(match.status === 'Price Variance' || match.status === 'Quantity Variance') && (
                                                <button 
                                                    onClick={() => { setSelectedMatch(match); setShowResolveModal(true); }}
                                                    className="p-2 hover:bg-green-500/20 rounded-lg transition-colors"
                                                    title="Resolve"
                                                >
                                                    <CheckCircle size={16} className="text-green-400" />
                                                </button>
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
                        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredMatches.length)} of {filteredMatches.length} records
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

            {/* Match Details Modal */}
            {showDetailsModal && selectedMatch && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-3xl p-6 animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-start justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-white">{selectedMatch.id}</h2>
                                <p className="text-gray-400">3-Way Match Details</p>
                            </div>
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getStatusBadge(selectedMatch.status)}`}>
                                {selectedMatch.status}
                            </span>
                        </div>

                        {/* Vendor Info */}
                        <div className="glass-card p-4 mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white text-lg font-medium">
                                    {selectedMatch.vendor.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-white font-medium">{selectedMatch.vendor}</p>
                                    <p className="text-gray-400 text-sm">{selectedMatch.vendorId} • {selectedMatch.department}</p>
                                </div>
                            </div>
                        </div>

                        {/* 3-Way Comparison */}
                        <h3 className="text-lg font-semibold text-white mb-4">Document Comparison</h3>
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            {/* PO Card */}
                            <div className="glass-card p-4">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                        <FileText size={16} className="text-blue-400" />
                                    </div>
                                    <span className="text-white font-medium">Purchase Order</span>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-400 text-sm">Number</span>
                                        <span className="text-white text-sm">{selectedMatch.poNumber}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400 text-sm">Amount</span>
                                        <span className="text-white text-sm">{formatAmount(selectedMatch.poAmount)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400 text-sm">Quantity</span>
                                        <span className="text-white text-sm">{selectedMatch.poQty} units</span>
                                    </div>
                                </div>
                            </div>

                            {/* GRN Card */}
                            <div className={`glass-card p-4 ${!selectedMatch.grnNumber ? 'border border-yellow-500/30' : ''}`}>
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                        <Package size={16} className="text-purple-400" />
                                    </div>
                                    <span className="text-white font-medium">Goods Receipt</span>
                                </div>
                                {selectedMatch.grnNumber ? (
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">Number</span>
                                            <span className="text-white text-sm">{selectedMatch.grnNumber}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">Amount</span>
                                            <span className={`text-sm ${selectedMatch.grnAmount !== selectedMatch.poAmount ? 'text-yellow-400' : 'text-white'}`}>
                                                {formatAmount(selectedMatch.grnAmount)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">Quantity</span>
                                            <span className={`text-sm ${selectedMatch.grnQty !== selectedMatch.poQty ? 'text-yellow-400' : 'text-white'}`}>
                                                {selectedMatch.grnQty} units
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center h-20">
                                        <span className="text-yellow-400 text-sm">Pending</span>
                                    </div>
                                )}
                            </div>

                            {/* Invoice Card */}
                            <div className={`glass-card p-4 ${!selectedMatch.invoiceNumber ? 'border border-yellow-500/30' : ''}`}>
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                                        <Receipt size={16} className="text-green-400" />
                                    </div>
                                    <span className="text-white font-medium">Invoice</span>
                                </div>
                                {selectedMatch.invoiceNumber ? (
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">Number</span>
                                            <span className="text-white text-sm">{selectedMatch.invoiceNumber}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">Amount</span>
                                            <span className={`text-sm ${selectedMatch.invoiceAmount !== selectedMatch.poAmount ? 'text-red-400' : 'text-white'}`}>
                                                {formatAmount(selectedMatch.invoiceAmount)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">Quantity</span>
                                            <span className="text-white text-sm">{selectedMatch.invoiceQty} units</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center h-20">
                                        <span className="text-yellow-400 text-sm">Pending</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Discrepancy Info */}
                        {selectedMatch.discrepancyType && selectedMatch.status !== 'Resolved' && (
                            <div className="glass-card p-4 border-l-4 border-orange-500 mb-6">
                                <div className="flex items-start gap-3">
                                    <AlertTriangle size={20} className="text-orange-400 mt-0.5" />
                                    <div>
                                        <p className="text-white font-medium">Discrepancy Detected</p>
                                        <p className="text-gray-400 text-sm">
                                            {selectedMatch.discrepancyType === 'Price' && (
                                                `Invoice amount (${formatAmount(selectedMatch.invoiceAmount)}) differs from PO amount (${formatAmount(selectedMatch.poAmount)}) by ${calculateVariance(selectedMatch.poAmount, selectedMatch.invoiceAmount)}%`
                                            )}
                                            {selectedMatch.discrepancyType === 'Quantity' && (
                                                `GRN quantity (${selectedMatch.grnQty}) differs from PO quantity (${selectedMatch.poQty}) by ${selectedMatch.grnQty - selectedMatch.poQty} units`
                                            )}
                                            {selectedMatch.discrepancyType === 'Missing Document' && (
                                                `${!selectedMatch.grnNumber ? 'Goods Receipt Note' : 'Invoice'} is pending submission`
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-3">
                            {(selectedMatch.status === 'Price Variance' || selectedMatch.status === 'Quantity Variance') && (
                                <button 
                                    onClick={() => { setShowDetailsModal(false); setShowResolveModal(true); }}
                                    className="btn-primary bg-green-500 hover:bg-green-600 flex items-center gap-2"
                                >
                                    <CheckCircle size={16} /> Resolve
                                </button>
                            )}
                            <button onClick={() => setShowDetailsModal(false)} className="btn-secondary">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Resolve Modal */}
            {showResolveModal && selectedMatch && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-xl font-bold text-white mb-2">Resolve Variance</h2>
                        <p className="text-gray-400 mb-6">
                            Resolve {selectedMatch.status.toLowerCase()} for <span className="text-white font-medium">{selectedMatch.id}</span>
                        </p>
                        
                        <div className="mb-4">
                            <label className="block text-sm text-gray-400 mb-2">Resolution Action</label>
                            <div className="space-y-2">
                                <label className="flex items-center gap-3 p-3 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 transition-colors">
                                    <input
                                        type="radio"
                                        name="resolution"
                                        checked={resolution.action === 'accept'}
                                        onChange={() => setResolution({ ...resolution, action: 'accept' })}
                                        className="accent-white"
                                    />
                                    <div>
                                        <p className="text-white text-sm">Accept Variance</p>
                                        <p className="text-gray-500 text-xs">Approve the variance and proceed with payment</p>
                                    </div>
                                </label>
                                <label className="flex items-center gap-3 p-3 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 transition-colors">
                                    <input
                                        type="radio"
                                        name="resolution"
                                        checked={resolution.action === 'reject'}
                                        onChange={() => setResolution({ ...resolution, action: 'reject' })}
                                        className="accent-white"
                                    />
                                    <div>
                                        <p className="text-white text-sm">Reject & Return</p>
                                        <p className="text-gray-500 text-xs">Return to vendor for correction</p>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm text-gray-400 mb-2">Notes</label>
                            <textarea
                                value={resolution.notes}
                                onChange={(e) => setResolution({ ...resolution, notes: e.target.value })}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30 h-24"
                                placeholder="Add resolution notes..."
                            />
                        </div>
                        
                        <div className="flex justify-end gap-3">
                            <button onClick={() => { setShowResolveModal(false); setSelectedMatch(null); setResolution({ action: 'accept', notes: '' }); }} className="btn-secondary">
                                Cancel
                            </button>
                            <button onClick={handleResolveMatch} className="btn-primary">
                                Submit Resolution
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
