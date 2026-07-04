import React, { useEffect, useMemo, useState } from 'react';
import {
    Search,
    Plus,
    Building2,
    CheckCircle,
    Clock,
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    XCircle,
    Trash2,
    RefreshCw,
    BarChart3
} from 'lucide-react';
import { vendorService } from '../../../src/services/vendorService';
import apiClient from '../../../src/services/apiClient';
import { useCurrency } from '../../../src/context/CurrencyContext';

const statusOptions = ['All Status', 'Approved', 'Under Review', 'Suspended', 'Pending'];
const riskOptions = ['All Risk', 'Low', 'Medium', 'High'];

const emptyForm = {
    name: '',
    code: '',
    email: '',
    phone: '',
    address: ''
};

const normalizeStatus = (status, isActive) => {
    const raw = String(status || '').trim().toLowerCase();
    if (raw === 'approved' || raw === 'active') return 'Approved';
    if (raw === 'under review' || raw === 'under_review' || raw === 'review') return 'Under Review';
    if (raw === 'suspended' || raw === 'inactive' || raw === 'blocked') return 'Suspended';
    if (raw === 'pending') return 'Pending';
    return isActive === false ? 'Suspended' : 'Approved';
};

const getSafeErrorMessage = (err, fallback) => {
    const raw = String(err?.response?.data?.error || err?.message || '').toLowerCase();
    if (!raw) return fallback;

    if (raw.includes('violates check constraint') || raw.includes('vendors_status_check')) {
        return 'Vendor status update was rejected by validation rules.';
    }
    if (raw.includes('network error') || raw.includes('localhost') || raw.includes('econnrefused')) {
        return 'Backend service is unavailable right now. Please try again in a moment.';
    }
    if (raw.includes('invoice history')) {
        return 'Vendor cannot be deleted because invoice history exists. Use suspend instead.';
    }

    return fallback;
};

export default function VendorMasterManagement() {
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', text: '' });
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All Categories');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [riskFilter, setRiskFilter] = useState('All Risk');
    const [currentPage, setCurrentPage] = useState(1);

    const [showAddPanel, setShowAddPanel] = useState(false);
    const [formData, setFormData] = useState(emptyForm);
    const [formErrors, setFormErrors] = useState({});

    const [deleteCandidate, setDeleteCandidate] = useState(null);
    const [showAnalytics, setShowAnalytics] = useState(false);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);
    const [analyticsData, setAnalyticsData] = useState(null);

    const { formatAmount } = useCurrency();

    const itemsPerPage = 10;

    const loadVendors = async () => {
        try {
            setLoading(true);
            const res = await vendorService.getAdminVendorMaster();
            const rows = res?.data?.vendors || [];

            const normalized = rows.map((v) => ({
                id: v.id,
                name: v.name || 'Unnamed Vendor',
                code: `VND-${String(v.id).padStart(3, '0')}`,
                category: v.category || 'General',
                status: normalizeStatus(v.status_display || v.status, v.is_active),
                isActive: !!v.is_active,
                riskScore: v.risk_label || null,
                riskValue: v.risk_value != null ? Number(v.risk_value) : null,
                rating: v.rating != null ? Number(v.rating) : null,
                // spend sources — mapped from actual backend field names
                poSpend: Number(v.po_spend || 0),           // approved PO amounts
                bidWinAmount: Number(v.bid_win_amount || 0), // accepted bid amounts
                contractValue: Number(v.contract_value || 0),// contract values
                totalSpend: Number(v.total_spend || 0),      // sum of all three
                // activity counts
                totalPos: Number(v.total_pos || 0),
                approvedPos: Number(v.approved_pos || 0),
                totalBids: Number(v.total_bids || 0),
                acceptedBids: Number(v.accepted_bids || 0),
                activeContracts: Number(v.active_contracts || 0),
                totalContracts: Number(v.total_contracts || 0),
                performanceIndex: v.performance_index != null ? Number(v.performance_index) : null,
                reliability: v.reliability != null ? Number(v.reliability) : null,
                email: v.email || ''
            }));

            setVendors(normalized);
            setFeedback({ type: '', text: '' });
        } catch (err) {
            console.error('Failed to load admin vendor master:', err);
            setVendors([]);
            setFeedback({ type: 'error', text: getSafeErrorMessage(err, 'Failed to load vendor data') });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVendors();
    }, []);

    const openDetailedAnalytics = async () => {
        try {
            setShowAnalytics(true);
            setAnalyticsLoading(true);
            const res = await apiClient.get('/analytics/unified');
            setAnalyticsData(res?.data || null);
        } catch (err) {
            setAnalyticsData(null);
            setFeedback({ type: 'error', text: getSafeErrorMessage(err, 'Failed to load detailed analytics') });
        } finally {
            setAnalyticsLoading(false);
        }
    };

    const stats = {
        total: vendors.length,
        approved: vendors.filter(v => v.status === 'Approved').length,
        underReview: vendors.filter(v => v.status === 'Under Review').length,
        highRisk: vendors.filter(v => v.riskScore === 'High').length,
        totalSpend: vendors.reduce((sum, v) => sum + (v.totalSpend || 0), 0)
    };

    const categories = useMemo(() => {
        const set = new Set(['All Categories']);
        vendors.forEach(v => set.add(v.category || 'General'));
        return Array.from(set);
    }, [vendors]);

    const duplicateHintsById = useMemo(() => {
        const normalize = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const out = {};

        for (const current of vendors) {
            const a = normalize(current.name);
            if (!a) continue;

            const matches = vendors.filter((v) => {
                if (v.id === current.id) return false;
                const b = normalize(v.name);
                if (!b) return false;
                return a.startsWith(b) || b.startsWith(a) || (a.includes(b) && b.length >= 5) || (b.includes(a) && a.length >= 5);
            });

            if (matches.length > 0) {
                out[current.id] = matches.map((m) => m.name).slice(0, 3);
            }
        }

        return out;
    }, [vendors]);

    const filteredVendors = useMemo(() => {
        return vendors.filter((vendor) => {
            const q = searchTerm.toLowerCase();
            const matchesSearch =
                vendor.name.toLowerCase().includes(q) ||
                vendor.code.toLowerCase().includes(q) ||
                vendor.email.toLowerCase().includes(q);
            const matchesCategory = categoryFilter === 'All Categories' || vendor.category === categoryFilter;
            const matchesStatus = statusFilter === 'All Status' || vendor.status === statusFilter;
            const matchesRisk = riskFilter === 'All Risk' || vendor.riskScore === riskFilter;
            return matchesSearch && matchesCategory && matchesStatus && matchesRisk;
        });
    }, [vendors, searchTerm, categoryFilter, statusFilter, riskFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredVendors.length / itemsPerPage));
    const paginatedVendors = filteredVendors.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    useEffect(() => {
        if (currentPage > totalPages) setCurrentPage(totalPages);
    }, [totalPages, currentPage]);

    const getStatusBadge = (status) => {
        const styles = {
            Approved: 'bg-green-500/20 text-green-400 border-green-500/30',
            'Under Review': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            Suspended: 'bg-red-500/20 text-red-400 border-red-500/30',
            Pending: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
        };
        return styles[status] || styles.Pending;
    };

    const getRiskBadge = (risk) => {
        const styles = {
            Low: 'bg-green-500/20 text-green-400',
            Medium: 'bg-yellow-500/20 text-yellow-400',
            High: 'bg-red-500/20 text-red-400'
        };
        return styles[risk] || styles.Medium;
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.name.trim()) errors.name = 'Vendor name is required';
        if (!formData.code.trim()) errors.code = 'Vendor code is required';
        if (!formData.email.trim()) errors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Invalid email format';
        if (!formData.phone.trim()) errors.phone = 'Phone is required';
        if (!formData.address.trim()) errors.address = 'Address is required';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAddVendor = async () => {
        if (!validateForm()) return;

        try {
            await vendorService.createVendor({
                companyName: formData.name,
                contactPerson: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                taxId: formData.code
            });

            setFormData(emptyForm);
            setFormErrors({});
            setShowAddPanel(false);
            setFeedback({ type: 'success', text: 'Vendor created successfully.' });
            await loadVendors();
        } catch (err) {
            console.error('Failed to create vendor:', err);
            setFeedback({ type: 'error', text: getSafeErrorMessage(err, 'Failed to create vendor') });
        }
    };

    const handleToggleStatus = async (vendor) => {
        try {
            await vendorService.updateVendorStatus(vendor.id, !vendor.isActive);
            setFeedback({ type: 'success', text: `Vendor ${vendor.isActive ? 'suspended' : 'activated'} successfully.` });
            await loadVendors();
        } catch (err) {
            console.error('Failed to update vendor status:', err);
            setFeedback({ type: 'error', text: getSafeErrorMessage(err, 'Failed to update vendor status') });
        }
    };

    const confirmDelete = async () => {
        if (!deleteCandidate) return;

        try {
            await vendorService.deleteVendor(deleteCandidate.id);
            setFeedback({ type: 'success', text: 'Vendor deleted successfully.' });
            setDeleteCandidate(null);
            await loadVendors();
        } catch (err) {
            console.error('Failed to delete vendor:', err);
            setFeedback({ type: 'error', text: getSafeErrorMessage(err, 'Failed to delete vendor') });
            setDeleteCandidate(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end gap-3 flex-wrap">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Vendor Master Management</h1>
                    <p className="text-gray-400">Oversight layer for Procurement vendor performance data</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={openDetailedAnalytics} className="btn-secondary flex items-center gap-2">
                        <BarChart3 size={16} /> View Detailed Analytics
                    </button>
                    <button onClick={loadVendors} className="btn-secondary flex items-center gap-2">
                        <RefreshCw size={16} /> Refresh
                    </button>
                    <button onClick={() => setShowAddPanel(v => !v)} className="btn-primary flex items-center gap-2">
                        <Plus size={16} /> {showAddPanel ? 'Close' : 'Add New Vendor'}
                    </button>
                </div>
            </div>

            {feedback.text && (
                <div className={`rounded-xl border px-4 py-3 text-sm ${feedback.type === 'error'
                    ? 'bg-red-500/10 border-red-500/30 text-red-300'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'}`}>
                    {feedback.text}
                </div>
            )}

            {showAddPanel && (
                <div className="glass-card p-5">
                    <h3 className="text-lg font-semibold text-white mb-4">Add Vendor</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Vendor Name *</label>
                            <input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.name ? 'border-red-500' : 'border-white/10'}`}
                                placeholder="Enter vendor name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Vendor Code / Tax ID *</label>
                            <input
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.code ? 'border-red-500' : 'border-white/10'}`}
                                placeholder="VND-XXX"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Email *</label>
                            <input
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.email ? 'border-red-500' : 'border-white/10'}`}
                                placeholder="vendor@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Phone *</label>
                            <input
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.phone ? 'border-red-500' : 'border-white/10'}`}
                                placeholder="+92-XX-XXXXXXXX"
                            />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm text-gray-400 mb-2">Address *</label>
                            <input
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.address ? 'border-red-500' : 'border-white/10'}`}
                                placeholder="Full address"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-5">
                        <button
                            onClick={() => {
                                setShowAddPanel(false);
                                setFormData(emptyForm);
                                setFormErrors({});
                            }}
                            className="btn-secondary"
                        >
                            Cancel
                        </button>
                        <button onClick={handleAddVendor} className="btn-primary">Save Vendor</button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Vendors</p>
                            <p className="text-2xl font-bold text-white">{loading ? '...' : stats.total}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <Building2 size={20} className="text-white" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Approved</p>
                            <p className="text-2xl font-bold text-green-400">{stats.approved}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <CheckCircle size={20} className="text-green-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Under Review</p>
                            <p className="text-2xl font-bold text-yellow-400">{stats.underReview}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <Clock size={20} className="text-yellow-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Committed</p>
                            <p className="text-2xl font-bold text-emerald-400">
                                {formatAmount(stats.totalSpend, { compact: true })}
                            </p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                            <AlertTriangle size={20} className="text-emerald-400" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="glass-card p-4">
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search vendors..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-white/30"
                        />
                    </div>
                    <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)} className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30">
                        {riskOptions.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                </div>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Vendor</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Category</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Status</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Risk</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Performance</th>
                                <th className="text-right p-4 text-gray-400 font-medium text-sm" title="Sum of approved Purchase Orders">PO Spend</th>
                                <th className="text-right p-4 text-gray-400 font-medium text-sm" title="Accepted RFQ bid amounts">Bid Wins</th>
                                <th className="text-right p-4 text-gray-400 font-medium text-sm" title="PO spend + bid wins + contracts">Total Committed</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedVendors.map((vendor) => (
                                <tr key={vendor.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white font-bold">
                                                {vendor.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-white font-medium">{vendor.name}</p>
                                                <p className="text-gray-500 text-xs">{vendor.code}</p>
                                                {vendor.totalPipeline === 0 && duplicateHintsById[vendor.id] && (
                                                    <p className="text-amber-300 text-xs mt-1 inline-flex items-center gap-1" title={`Possible duplicate identity found: ${duplicateHintsById[vendor.id].join(', ')}`}>
                                                        <AlertTriangle size={12} /> Possible Duplicate Identity Found
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-300 text-sm">{vendor.category}</td>
                                    <td className="p-4 text-center">
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(vendor.status)}`}>
                                            {vendor.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center">
                                        {vendor.riskScore != null ? (
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRiskBadge(vendor.riskScore)}`}>
                                                {vendor.riskScore} ({vendor.riskValue}%)
                                            </span>
                                        ) : (
                                            <span className="text-gray-500 text-xs" title="No activity history">N/A</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex flex-col items-center">
                                            {vendor.performanceIndex != null ? (
                                                <>
                                                    <span className="text-white font-medium">{vendor.performanceIndex}%</span>
                                                    <span className="text-gray-500 text-xs">{vendor.acceptedBids}/{vendor.totalBids} bids won</span>
                                                </>
                                            ) : (
                                                <span className="text-gray-500 text-xs" title="No bid/PO history">N/A</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex flex-col items-end">
                                            <span className="text-emerald-300 font-medium">{formatAmount(vendor.poSpend)}</span>
                                            <span className="text-gray-500 text-xs">{vendor.approvedPos}/{vendor.totalPos} POs</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex flex-col items-end">
                                            <span className={vendor.bidWinAmount > 0 ? 'text-blue-300 font-medium' : 'text-gray-600'}>
                                                {formatAmount(vendor.bidWinAmount)}
                                            </span>
                                            <span className="text-gray-500 text-xs">{vendor.acceptedBids} RFQ wins</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <span className={vendor.totalSpend > 0 ? 'text-white font-semibold' : 'text-gray-600'}>
                                            {formatAmount(vendor.totalSpend)}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                onClick={() => handleToggleStatus(vendor)}
                                                className={`p-2 rounded-lg transition-colors ${vendor.isActive ? 'hover:bg-yellow-500/20' : 'hover:bg-green-500/20'}`}
                                                title={vendor.isActive ? 'Suspend' : 'Activate'}
                                            >
                                                {vendor.isActive ? <XCircle size={16} className="text-yellow-400" /> : <CheckCircle size={16} className="text-green-400" />}
                                            </button>
                                            <button
                                                onClick={() => setDeleteCandidate(vendor)}
                                                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} className="text-red-400" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!loading && paginatedVendors.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="p-8 text-center text-gray-400">No vendors found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between p-4 border-t border-white/10">
                    <p className="text-gray-400 text-sm">
                        Showing {filteredVendors.length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredVendors.length)} of {filteredVendors.length} vendors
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
                                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${currentPage === page ? 'bg-white text-black' : 'text-gray-400 hover:bg-white/10'}`}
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

            {deleteCandidate && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="glass-card max-w-md w-full p-6">
                        <h3 className="text-white text-lg font-semibold mb-2">Delete Vendor</h3>
                        <p className="text-gray-300 mb-6">
                            Are you sure you want to delete <span className="text-white font-medium">{deleteCandidate.name}</span>?
                            This action cannot be undone.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button className="btn-secondary" onClick={() => setDeleteCandidate(null)}>Cancel</button>
                            <button className="btn-primary bg-red-600 hover:bg-red-700" onClick={confirmDelete}>Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {showAnalytics && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="glass-card max-w-3xl w-full p-6 max-h-[85vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-white text-lg font-semibold">Detailed Analytics</h3>
                            <button className="btn-secondary" onClick={() => setShowAnalytics(false)}>Close</button>
                        </div>

                        {analyticsLoading && <p className="text-gray-300">Loading analytics...</p>}

                        {!analyticsLoading && analyticsData && (
                            <div className="space-y-4 text-sm">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white/5 rounded-xl p-4">
                                        <p className="text-gray-400">Global Risk Score</p>
                                        <p className="text-white text-2xl font-semibold">{analyticsData.global_risk_score ?? 0}</p>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-4">
                                        <p className="text-gray-400">Savings Potential</p>
                                        <p className="text-white text-2xl font-semibold">{formatAmount(Number(analyticsData.savings_potential || 0))}</p>
                                    </div>
                                </div>

                                <div className="bg-white/5 rounded-xl p-4">
                                    <p className="text-gray-400 mb-2">Strategic Recommendations</p>
                                    {(analyticsData.strategic_recommendations || []).length === 0 && (
                                        <p className="text-gray-300">No recommendations available.</p>
                                    )}
                                    {(analyticsData.strategic_recommendations || []).map((rec, idx) => (
                                        <p key={idx} className="text-white">{idx + 1}. {rec}</p>
                                    ))}
                                </div>
                            </div>
                        )}

                        {!analyticsLoading && !analyticsData && (
                            <p className="text-gray-300">No analytics data available.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
