import React, { useState, useMemo, useEffect } from 'react';
import {
    Search, Filter, Eye, FileCheck, Calendar, Clock, Building2,
    CheckCircle, XCircle, AlertTriangle, ChevronLeft, ChevronRight,
    DollarSign, FileText, AlertCircle, Receipt
} from 'lucide-react';
import vendorInvoiceAPI from '../../../src/services/vendorInvoiceAPI';
import { useCurrency } from '../../../src/context/CurrencyContext';

const statusOptions = ['All Status', 'pending', 'approved', 'rejected'];
const paymentOptions = ['All Payment', 'Unpaid', 'Processing'];

export default function InvoiceOversight() {
    const { formatAmount } = useCurrency();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [paymentFilter, setPaymentFilter] = useState('All Payment');
    const [currentPage, setCurrentPage] = useState(1);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const itemsPerPage = 10;

    // Load invoices from API
    useEffect(() => {
        loadInvoices();
    }, []);

    const loadInvoices = async () => {
        try {
            setLoading(true);
            const result = await vendorInvoiceAPI.getAllInvoicesForAdmin();

            const safeVendorId = (value) => {
                if (value === null || value === undefined || value === '' || String(value).toLowerCase() === 'null') {
                    return 'VND-N/A';
                }
                return `VND-${String(value).padStart(3, '0')}`;
            };

            const formatLocalDate = (value) => {
                if (!value) return 'N/A';

                if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
                    return value;
                }

                const d = new Date(value);
                if (Number.isNaN(d.getTime())) return 'N/A';

                const yyyy = d.getFullYear();
                const mm = String(d.getMonth() + 1).padStart(2, '0');
                const dd = String(d.getDate()).padStart(2, '0');
                return `${yyyy}-${mm}-${dd}`;
            };

            const addDaysLocal = (value, days) => {
                const d = new Date(value);
                if (Number.isNaN(d.getTime())) return 'N/A';
                d.setDate(d.getDate() + days);
                const yyyy = d.getFullYear();
                const mm = String(d.getMonth() + 1).padStart(2, '0');
                const dd = String(d.getDate()).padStart(2, '0');
                return `${yyyy}-${mm}-${dd}`;
            };

            // Map backend data to component format
            const mappedInvoices = (result.invoices || []).map(inv => ({
                id: inv.invoice_number,
                vendor: inv.vendor_name,
                vendorId: safeVendorId(inv.vendor_id),
                poNumber: inv.po_number || 'N/A',
                invoiceDate: inv.invoice_date ? formatLocalDate(inv.invoice_date) : formatLocalDate(inv.submission_date),
                dueDate: inv.due_date
                    ? formatLocalDate(inv.due_date)
                    : inv.invoice_date
                        ? addDaysLocal(inv.invoice_date, 30)
                        : addDaysLocal(inv.submission_date, 30),
                amount: parseFloat(inv.amount),
                status: inv.status || 'pending',
                matchStatus: inv.match_status || 'pending',
                department: 'N/A',
                submittedBy: 'vendor',
                paymentStatus: String(inv.payment_status || '').toLowerCase() === 'paid'
                    ? 'Paid'
                    : inv.match_status === 'approved'
                        ? 'Processing'
                        : 'Unpaid',
                category: 'General',
                dbId: inv.id // Keep original DB ID for updates
            }));

            setInvoices(mappedInvoices);
        } catch (error) {
            console.error('Error loading invoices:', error);
            setInvoices([]);
        } finally {
            setLoading(false);
        }
    };

    // Stats
    const stats = {
        total: invoices.length,
        pending: invoices.filter(i => i.status === 'pending').length,
        approved: invoices.filter(i => i.status === 'approved').length,
        rejected: invoices.filter(i => i.status === 'rejected').length,
        totalAmount: invoices.reduce((sum, i) => sum + Number(i.amount || 0), 0)
    };

    // Filtered Invoices
    const filteredInvoices = useMemo(() => {
        return invoices.filter(invoice => {
            const matchesSearch = invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                invoice.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                invoice.poNumber.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'All Status' || invoice.status === statusFilter;
            const matchesPayment = paymentFilter === 'All Payment' || invoice.paymentStatus === paymentFilter;
            return matchesSearch && matchesStatus && matchesPayment;
        });
    }, [invoices, searchTerm, statusFilter, paymentFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
    const paginatedInvoices = filteredInvoices.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleApproveInvoice = async () => {
        try {
            await vendorInvoiceAPI.updateInvoiceStatus(selectedInvoice.dbId, 'approved', 'approved');
            setShowApproveModal(false);
            setSelectedInvoice(null);
            // Reload invoices
            loadInvoices();
        } catch (error) {
            console.error('Error approving invoice:', error);
            alert('Failed to approve invoice');
        }
    };

    const handleRejectInvoice = async () => {
        if (!rejectReason.trim()) return;
        try {
            await vendorInvoiceAPI.updateInvoiceStatus(selectedInvoice.dbId, 'rejected', 'rejected');
            setShowRejectModal(false);
            setSelectedInvoice(null);
            setRejectReason('');
            // Reload invoices
            loadInvoices();
        } catch (error) {
            console.error('Error rejecting invoice:', error);
            alert('Failed to reject invoice');
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            approved: 'bg-green-500/20 text-green-400 border-green-500/30',
            rejected: 'bg-red-500/20 text-red-400 border-red-500/30'
        };
        return styles[status] || styles.pending;
    };

    const getMatchBadge = (matchStatus) => {
        const styles = {
            Matched: 'bg-green-500/20 text-green-400',
            'Partial Match': 'bg-yellow-500/20 text-yellow-400',
            Mismatch: 'bg-red-500/20 text-red-400'
        };
        return styles[matchStatus] || styles['Partial Match'];
    };

    const getPaymentBadge = (paymentStatus) => {
        const styles = {
            Unpaid: 'bg-red-500/20 text-red-400',
            Processing: 'bg-yellow-500/20 text-yellow-400',
            Paid: 'bg-green-500/20 text-green-400'
        };
        return styles[paymentStatus] || styles.Unpaid;
    };

    const isOverdue = (dueDate) => {
        return new Date(dueDate) < new Date();
    };

    return (
        <div className="space-y-6">
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                        <p className="text-gray-400">Loading invoices...</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* Header */}
                    <div className="flex justify-between items-end">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-2">Invoice Oversight</h1>
                            <p className="text-gray-400">Review and approve vendor invoices</p>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-5 gap-4">
                        <div className="glass-card p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm">Total Invoices</p>
                                    <p className="text-2xl font-bold text-white">{stats.total}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                    <Receipt size={20} className="text-white" />
                                </div>
                            </div>
                        </div>
                        <div className="glass-card p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm">Pending</p>
                                    <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                                    <Clock size={20} className="text-yellow-400" />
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
                                    <p className="text-gray-400 text-sm">Rejected</p>
                                    <p className="text-2xl font-bold text-red-400">{stats.rejected}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                                    <XCircle size={20} className="text-red-400" />
                                </div>
                            </div>
                        </div>
                        <div className="glass-card p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm">Total Amount</p>
                                    <p className="text-2xl font-bold text-white">{formatAmount(stats.totalAmount)}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                    <DollarSign size={20} className="text-purple-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Alerts */}
                    {stats.rejected > 0 && (
                        <div className="glass-card p-4 border-l-4 border-red-500">
                            <div className="flex items-center gap-3">
                                <AlertCircle size={24} className="text-red-400" />
                                <div>
                                    <p className="text-white font-medium">Rejected Invoices Alert</p>
                                    <p className="text-gray-400 text-sm">{stats.rejected} invoice(s) have been rejected and require attention.</p>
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
                                    placeholder="Search invoices..."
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
                            <select
                                value={paymentFilter}
                                onChange={(e) => setPaymentFilter(e.target.value)}
                                className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                            >
                                {paymentOptions.map(payment => <option key={payment} value={payment}>{payment}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Invoices Table */}
                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">Invoice</th>
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">Vendor</th>
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">PO Number</th>
                                        <th className="text-center p-4 text-gray-400 font-medium text-sm">Due Date</th>
                                        <th className="text-center p-4 text-gray-400 font-medium text-sm">Status</th>
                                        <th className="text-center p-4 text-gray-400 font-medium text-sm">Payment</th>
                                        <th className="text-right p-4 text-gray-400 font-medium text-sm">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedInvoices.map((invoice) => (
                                        <tr key={invoice.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="p-4">
                                                <div>
                                                    <p className="text-white font-medium">{invoice.id}</p>
                                                    <p className="text-gray-500 text-xs">{invoice.invoiceDate}</p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white text-xs font-medium">
                                                        {invoice.vendor.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-300 text-sm">{invoice.vendor}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-gray-300 text-sm">{invoice.poNumber}</td>
                                            <td className="p-4 text-center">
                                                <span className={`text-sm ${isOverdue(invoice.dueDate) && invoice.paymentStatus === 'Unpaid' ? 'text-red-400' : 'text-gray-300'}`}>
                                                    {invoice.dueDate}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(invoice.status)}`}>
                                                    {invoice.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getPaymentBadge(invoice.paymentStatus)}`}>
                                                    {invoice.paymentStatus}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right text-white font-medium">
                                                {formatAmount(invoice.amount)}
                                            </td>
                                        </tr>
                                    ))
                                    }
                                </tbody >
                            </table >
                        </div >

                        {/* Pagination */}
                        < div className="flex items-center justify-between p-4 border-t border-white/10" >
                            <p className="text-gray-400 text-sm">
                                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredInvoices.length)} of {filteredInvoices.length} invoices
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
                                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${currentPage === page ? 'bg-white text-black' : 'text-gray-400 hover:bg-white/10'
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
                        </div >
                    </div >

                    {/* Invoice Details Modal */}
                    {
                        showDetailsModal && selectedInvoice && (
                            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                                <div className="glass-card w-full max-w-2xl p-6 animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
                                    <div className="flex items-start justify-between mb-6">
                                        <div>
                                            <h2 className="text-xl font-bold text-white">{selectedInvoice.id}</h2>
                                            <p className="text-gray-400">Invoice from {selectedInvoice.vendor}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getStatusBadge(selectedInvoice.status)}`}>
                                                {selectedInvoice.status}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4 mb-6">
                                        <div className="glass-card p-4">
                                            <p className="text-gray-400 text-sm">Amount</p>
                                            <p className="text-xl font-bold text-white">{formatAmount(selectedInvoice.amount)}</p>
                                        </div>
                                        <div className="glass-card p-4">
                                            <p className="text-gray-400 text-sm">Match Status</p>
                                            <span className={`inline-flex items-center px-2 py-1 rounded-lg text-sm font-medium ${getMatchBadge(selectedInvoice.matchStatus)}`}>
                                                {selectedInvoice.matchStatus}
                                            </span>
                                        </div>
                                        <div className="glass-card p-4">
                                            <p className="text-gray-400 text-sm">Payment Status</p>
                                            <span className={`inline-flex items-center px-2 py-1 rounded-lg text-sm font-medium ${getPaymentBadge(selectedInvoice.paymentStatus)}`}>
                                                {selectedInvoice.paymentStatus}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6 mb-6">
                                        <div className="space-y-3">
                                            <h3 className="text-lg font-semibold text-white">Invoice Details</h3>
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Invoice Date</span>
                                                    <span className="text-white">{selectedInvoice.invoiceDate}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Due Date</span>
                                                    <span className={`${isOverdue(selectedInvoice.dueDate) ? 'text-red-400' : 'text-white'}`}>
                                                        {selectedInvoice.dueDate}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Category</span>
                                                    <span className="text-white">{selectedInvoice.category}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Department</span>
                                                    <span className="text-white">{selectedInvoice.department}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <h3 className="text-lg font-semibold text-white">Reference</h3>
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Vendor</span>
                                                    <span className="text-white">{selectedInvoice.vendor}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Vendor ID</span>
                                                    <span className="text-white">{selectedInvoice.vendorId}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">PO Number</span>
                                                    <span className="text-white">{selectedInvoice.poNumber}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        {(selectedInvoice.status === 'Pending Approval' || selectedInvoice.status === 'Under Review') && (
                                            <>
                                                <button
                                                    onClick={() => { setShowDetailsModal(false); setShowRejectModal(true); }}
                                                    className="btn-secondary border-red-500/30 text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                                                >
                                                    <XCircle size={16} /> Reject
                                                </button>
                                                <button
                                                    onClick={() => { setShowDetailsModal(false); setShowApproveModal(true); }}
                                                    className="btn-primary bg-green-500 hover:bg-green-600 flex items-center gap-2"
                                                >
                                                    <CheckCircle size={16} /> Approve
                                                </button>
                                            </>
                                        )}
                                        <button onClick={() => setShowDetailsModal(false)} className="btn-secondary">
                                            Close
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    }

                    {/* Approve Modal */}
                    {
                        showApproveModal && selectedInvoice && (
                            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                                <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                                    <div className="text-center">
                                        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle size={32} className="text-green-400" />
                                        </div>
                                        <h2 className="text-xl font-bold text-white mb-2">Approve Invoice</h2>
                                        <p className="text-gray-400 mb-4">
                                            Approve invoice <span className="text-white font-medium">{selectedInvoice.id}</span> for {formatAmount(selectedInvoice.amount)}?
                                        </p>
                                        <p className="text-gray-500 text-sm mb-6">
                                            This will mark the invoice for payment processing.
                                        </p>
                                        <div className="flex justify-center gap-3">
                                            <button onClick={() => { setShowApproveModal(false); setSelectedInvoice(null); }} className="btn-secondary">
                                                Cancel
                                            </button>
                                            <button onClick={handleApproveInvoice} className="btn-primary bg-green-500 hover:bg-green-600">
                                                Approve
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    }

                    {/* Reject Modal */}
                    {
                        showRejectModal && selectedInvoice && (
                            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                                <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                                    <h2 className="text-xl font-bold text-white mb-2">Reject Invoice</h2>
                                    <p className="text-gray-400 mb-6">
                                        Reject invoice <span className="text-white font-medium">{selectedInvoice.id}</span>
                                    </p>

                                    <div className="mb-6">
                                        <label className="block text-sm text-gray-400 mb-2">Reason for Rejection *</label>
                                        <textarea
                                            value={rejectReason}
                                            onChange={(e) => setRejectReason(e.target.value)}
                                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30 h-24"
                                            placeholder="Provide reason for rejection..."
                                        />
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <button onClick={() => { setShowRejectModal(false); setSelectedInvoice(null); setRejectReason(''); }} className="btn-secondary">
                                            Cancel
                                        </button>
                                        <button onClick={handleRejectInvoice} disabled={!rejectReason.trim()} className="btn-primary bg-red-500 hover:bg-red-600 disabled:opacity-50">
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    }
                </>
            )}
        </div>
    );
}