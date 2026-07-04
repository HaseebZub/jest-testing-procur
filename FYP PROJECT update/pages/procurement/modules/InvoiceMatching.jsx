import React, { useState, useEffect } from 'react';
import {
    ArrowLeft, Upload, CheckCircle, XCircle, AlertTriangle,
    FileText, Loader, X
} from 'lucide-react';
import invoiceMatchingAPI from '../../../src/services/invoiceMatchingAPI';
import vendorInvoiceAPI from '../../../src/services/vendorInvoiceAPI';
import ResultsView, { StatCard, tableHeaderStyle, tableCellStyle } from '../../../src/components/invoice/ResultsView';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_HOST = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function InvoiceMatching() {
    const [view, setView] = useState('dashboard'); // dashboard, upload, results
    const [comparisons, setComparisons] = useState([]);
    const [pendingVendorInvoices, setPendingVendorInvoices] = useState([]);
    const [processedVendorInvoices, setProcessedVendorInvoices] = useState([]);
    const [currentComparison, setCurrentComparison] = useState(null);
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState(null);
    const [showFlagModal, setShowFlagModal] = useState(false);
    const [flagReason, setFlagReason] = useState('');

    // File upload states
    const [invoice1File, setInvoice1File] = useState(null);
    const [invoice2File, setInvoice2File] = useState(null);
    const [invoice1Preview, setInvoice1Preview] = useState(null);
    const [invoice2Preview, setInvoice2Preview] = useState(null);

    // Load comparisons on mount
    useEffect(() => {
        if (view === 'dashboard') {
            loadComparisons();
            loadPendingInvoices();
            loadProcessedInvoices();
        }
    }, [view]);

    const loadComparisons = async () => {
        try {
            const result = await invoiceMatchingAPI.getComparisons();
            setComparisons(result.comparisons || []);
        } catch (error) {
            console.error('Error loading comparisons:', error);
        }
    };

    const loadPendingInvoices = async () => {
        try {
            const result = await vendorInvoiceAPI.getPendingInvoices();
            setPendingVendorInvoices(result.invoices || []);
        } catch (error) {
            console.error('Error loading pending vendor invoices:', error);
            setPendingVendorInvoices([]);
        }
    };

    const loadProcessedInvoices = async () => {
        try {
            const result = await vendorInvoiceAPI.getProcessedInvoices();
            setProcessedVendorInvoices(result.invoices || []);
        } catch (error) {
            console.error('Error loading processed vendor invoices:', error);
            setProcessedVendorInvoices([]);
        }
    };

    const handleFileChange = (fileNumber, event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
            showNotification('error', '❌ Invalid file type. Please upload PNG, JPG, or PDF');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            showNotification('error', '❌ File too large. Maximum size is 10MB');
            return;
        }

        // Set file
        if (fileNumber === 1) {
            setInvoice1File(file);
            // Create preview for images
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => setInvoice1Preview(e.target.result);
                reader.readAsDataURL(file);
            }
        } else {
            setInvoice2File(file);
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => setInvoice2Preview(e.target.result);
                reader.readAsDataURL(file);
            }
        }
    };

    const handleCompare = async () => {
        if (!invoice1File || !invoice2File) {
            showNotification('error', '❌ Please upload both invoices');
            return;
        }

        setLoading(true);

        try {
            console.log('🚀 Starting comparison...');

            // Call backend API
            const result = await invoiceMatchingAPI.compareInvoices(invoice1File, invoice2File);

            console.log('✅ Comparison result:', result);

            // Save result - backend returns { success, comparison: {...} }
            setCurrentComparison(result.comparison);

            // Switch to results view
            setView('results');

            showNotification('success', '✅ Comparison completed successfully!');

        } catch (error) {
            console.error('❌ Comparison failed:', error);
            showNotification('error', `❌ Comparison failed: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        if (!currentComparison) return;

        try {
            await invoiceMatchingAPI.approveComparison(
                currentComparison.comparison_id,
                'Approved after review'
            );

            showNotification('success', '🎉 Comparison approved successfully!');

            // Reset and go back to dashboard
            setView('dashboard');
            setCurrentComparison(null);
            resetUpload();
            loadComparisons();

        } catch (error) {
            showNotification('error', `❌ Approval failed: ${error.message}`);
        }
    };

    const handleFlag = () => {
        setShowFlagModal(true);
    };

    const submitFlag = async () => {
        if (!currentComparison || !flagReason.trim()) {
            showNotification('error', '❌ Please enter a reason for flagging');
            return;
        }

        try {
            await invoiceMatchingAPI.flagComparison(
                currentComparison.comparison_id,
                flagReason
            );

            showNotification('warning', '⚠️ Comparison flagged for review');

            setView('dashboard');
            setCurrentComparison(null);
            setShowFlagModal(false);
            setFlagReason('');
            resetUpload();
            loadComparisons();

        } catch (error) {
            showNotification('error', `❌ Flag failed: ${error.message}`);
        }
    };

    const resetUpload = () => {
        setInvoice1File(null);
        setInvoice2File(null);
        setInvoice1Preview(null);
        setInvoice2Preview(null);
    };

    const showNotification = (type, message) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 4000);
    };

    const handleNewComparison = () => {
        resetUpload();
        setView('upload');
    };

    const handleBack = () => {
        setView('dashboard');
        setCurrentComparison(null);
        resetUpload();
    };

    const handleVendorInvoiceAction = async (invoice, action) => {
        try {
            if (action === 'view') {
                if (!invoice.invoice_file_path) {
                    showNotification('warning', '⚠️ No invoice file available for this recovered record');
                    return;
                }

                // Download file instead of opening in new tab
                const normalizedPath = invoice.invoice_file_path.replace(/\\/g, '/');
                const fileUrl = `${API_HOST}/${normalizedPath}`;

                // Create a temporary link element to trigger download
                const link = document.createElement('a');
                link.href = fileUrl;
                link.download = invoice.invoice_number + '_' + normalizedPath.split('/').pop();
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                return;
            }

            let status, match_status;
            if (action === 'approve') {
                status = 'approved';
                match_status = 'approved';
            } else if (action === 'reject') {
                status = 'rejected';
                match_status = 'rejected';
            }

            await vendorInvoiceAPI.updateInvoiceStatus(invoice.id, status, match_status);

            showNotification('success', `✅ Invoice ${action}ed successfully`);

            // Reload lists
            loadPendingInvoices();
            loadProcessedInvoices();

        } catch (error) {
            console.error(`Error ${action}ing invoice:`, error);
            showNotification('error', `❌ Failed to ${action} invoice`);
        }
    };

    return (
        <div style={{ padding: '24px', minHeight: '600px', color: '#ffffff' }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '32px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {view !== 'dashboard' && (
                        <button
                            onClick={handleBack}
                            style={{
                                padding: '8px',
                                borderRadius: '8px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                color: '#ffffff',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center'
                            }}
                        >
                            <ArrowLeft size={20} />
                        </button>
                    )}
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0 }}>
                            Invoice Matching
                        </h1>
                        <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '4px' }}>
                            AI-powered invoice comparison
                        </p>
                    </div>
                </div>

                {view === 'dashboard' && (
                    <button
                        onClick={handleNewComparison}
                        style={{
                            padding: '12px 24px',
                            borderRadius: '12px',
                            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                            border: 'none',
                            color: '#ffffff',
                            fontSize: '15px',
                            fontWeight: '600',
                            cursor: 'pointer'
                        }}
                    >
                        + New Comparison
                    </button>
                )}
            </div>

            {/* Dashboard View */}
            {view === 'dashboard' && (
                <DashboardView
                    comparisons={comparisons}
                    pendingInvoices={pendingVendorInvoices}
                    processedInvoices={processedVendorInvoices}
                    onInvoiceAction={handleVendorInvoiceAction}
                />
            )}

            {/* Upload View */}
            {view === 'upload' && (
                <UploadView
                    invoice1File={invoice1File}
                    invoice2File={invoice2File}
                    invoice1Preview={invoice1Preview}
                    invoice2Preview={invoice2Preview}
                    onFileChange={handleFileChange}
                    onCompare={handleCompare}
                    loading={loading}
                />
            )}

            {/* Results View */}
            {view === 'results' && currentComparison && (
                <ResultsView
                    comparison={currentComparison}
                    onApprove={handleApprove}
                    onFlag={handleFlag}
                />
            )}

            {/* Notification Toast */}
            {notification && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    backgroundColor: notification.type === 'success' ? '#10b981' :
                        notification.type === 'error' ? '#ef4444' : '#f59e0b',
                    color: '#ffffff',
                    padding: '16px 24px',
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                    fontSize: '15px',
                    fontWeight: '600',
                    zIndex: 10000
                }}>
                    {notification.message}
                </div>
            )}

            {/* Flag Modal */}
            {showFlagModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 10001
                }}>
                    <div style={{
                        background: '#1f2937',
                        borderRadius: '16px',
                        padding: '32px',
                        maxWidth: '500px',
                        width: '90%',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>
                                Flag for Review
                            </h3>
                            <button
                                onClick={() => { setShowFlagModal(false); setFlagReason(''); }}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: '#9ca3af',
                                    cursor: 'pointer',
                                    padding: '4px'
                                }}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <p style={{ color: '#9ca3af', marginBottom: '16px' }}>
                            Please provide a reason for flagging this comparison:
                        </p>

                        <textarea
                            value={flagReason}
                            onChange={(e) => setFlagReason(e.target.value)}
                            placeholder="Enter reason for flagging..."
                            style={{
                                width: '100%',
                                minHeight: '120px',
                                padding: '12px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px',
                                color: '#ffffff',
                                fontSize: '14px',
                                resize: 'vertical',
                                marginBottom: '24px',
                                fontFamily: 'inherit'
                            }}
                        />

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={() => { setShowFlagModal(false); setFlagReason(''); }}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '8px',
                                    color: '#ffffff',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitFlag}
                                disabled={!flagReason.trim()}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    background: flagReason.trim() ? 'linear-gradient(135deg, #ef4444, #dc2626)' : '#4b5563',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: '#ffffff',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: flagReason.trim() ? 'pointer' : 'not-allowed'
                                }}
                            >
                                Submit Flag
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Dashboard View Component
function DashboardView({ comparisons, pendingInvoices, processedInvoices, onInvoiceAction }) {
    const { formatAmountFrom } = useCurrency();

    const normalizeText = (value, fallback = 'N/A') => {
        if (value === null || value === undefined) return fallback;
        const text = String(value).trim();
        if (!text || text.toUpperCase() === 'UNKNOWN' || text.toUpperCase() === 'NULL') return fallback;
        return text;
    };

    const normalizeAmount = (value) => {
        const numeric = Number(value);
        return Number.isFinite(numeric) ? numeric : 0;
    };

    const getStatusBadge = (status) => {
        const configs = {
            'matched': { color: '#10b981', label: 'Matched', icon: CheckCircle },
            'partially_matched': { color: '#f59e0b', label: 'Partial Match', icon: AlertTriangle },
            'mismatched': { color: '#ef4444', label: 'Mismatch', icon: XCircle },
            'approved': { color: '#10b981', label: 'Approved', icon: CheckCircle },
            'flagged': { color: '#f59e0b', label: 'Flagged', icon: AlertTriangle },
            'rejected': { color: '#ef4444', label: 'Rejected', icon: XCircle },
            'pending': { color: '#3b82f6', label: 'Pending', icon: AlertTriangle }
        };
        return configs[status] || configs.matched;
    };

    return (
        <div>
            {/* Stats */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '32px'
            }}>
                <StatCard title="Total Comparisons" value={comparisons.length} color="#3b82f6" />
                <StatCard
                    title="Matched"
                    value={comparisons.filter(c => ['matched', 'approved'].includes(c.status)).length}
                    color="#10b981"
                />
                <StatCard
                    title="Discrepancies"
                    value={comparisons.filter(c => ['partially_matched', 'mismatched', 'flagged', 'rejected'].includes(c.status)).length}
                    color="#f59e0b"
                />
            </div>

            {/* Vendor Invoice Queue - NEW SECTION */}
            <div style={{
                background: 'rgba(139, 92, 246, 0.05)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '24px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                        <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0, marginBottom: '4px' }}>
                            📥 Vendor Invoice Queue
                        </h3>
                        <p style={{ color: '#9ca3af', fontSize: '13px', margin: 0 }}>
                            Invoices submitted by vendors awaiting comparison
                        </p>
                    </div>
                    <div style={{
                        padding: '6px 16px',
                        background: 'rgba(139, 92, 246, 0.2)',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#8b5cf6'
                    }}>
                        {pendingInvoices.length} Pending
                    </div>
                </div>

                {/* Vendor Invoices Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '16px'
                }}>
                    {pendingInvoices.length === 0 ? (
                        <div style={{
                            padding: '32px',
                            textAlign: 'center',
                            background: 'rgba(255, 255, 255, 0.02)',
                            borderRadius: '12px',
                            border: '1px dashed rgba(255, 255, 255, 0.1)',
                            gridColumn: '1 / -1'
                        }}>
                            <FileText size={48} style={{ color: '#6b7280', margin: '0 auto 12px' }} />
                            <p style={{ color: '#9ca3af', fontSize: '14px', margin: 0 }}>
                                No vendor invoices pending
                            </p>
                            <p style={{ color: '#6b7280', fontSize: '13px', marginTop: '4px' }}>
                                Invoices submitted by vendors will appear here
                            </p>
                        </div>
                    ) : (
                        pendingInvoices.map((invoice) => (
                            <div key={invoice.id} style={{
                                background: 'rgba(255, 255, 255, 0.03)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '12px',
                                padding: '16px',
                                transition: 'all 0.2s'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
                                            {normalizeText(invoice.invoice_number, 'Recovered Invoice')}
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                                            {normalizeText(invoice.vendor_name, 'Recovered Vendor')}
                                        </div>
                                    </div>
                                    <div style={{
                                        padding: '4px 8px',
                                        background: 'rgba(59, 130, 246, 0.2)',
                                        borderRadius: '6px',
                                        fontSize: '11px',
                                        fontWeight: '600',
                                        color: '#3b82f6'
                                    }}>
                                        NEW
                                    </div>
                                </div>
                                <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>
                                    Amount: {formatAmountFrom(normalizeAmount(invoice.amount), normalizeText(invoice.currency, 'USD'))}
                                </div>
                                {invoice.po_number && (
                                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
                                        PO: {invoice.po_number}
                                    </div>
                                )}
                                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>
                                    Submitted: {invoice.submission_date ? new Date(invoice.submission_date).toLocaleDateString() : 'N/A'}
                                </div>

                                {/* Action Buttons */}
                                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                                    <button
                                        onClick={() => onInvoiceAction(invoice, 'view')}
                                        title="View Invoice File"
                                        style={{
                                            flex: 1,
                                            padding: '8px',
                                            borderRadius: '6px',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            color: '#fff',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        <FileText size={16} />
                                    </button>
                                    <button
                                        onClick={() => onInvoiceAction(invoice, 'approve')}
                                        title="Approve Invoice"
                                        style={{
                                            flex: 1,
                                            padding: '8px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            background: 'rgba(16, 185, 129, 0.2)',
                                            color: '#10b981',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        <CheckCircle size={16} />
                                    </button>
                                    <button
                                        onClick={() => onInvoiceAction(invoice, 'reject')}
                                        title="Reject Invoice"
                                        style={{
                                            flex: 1,
                                            padding: '8px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            background: 'rgba(239, 68, 68, 0.2)',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        <XCircle size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Processed Invoices Section - Approved & Rejected */}
            <div style={{
                background: 'rgba(16, 185, 129, 0.05)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '24px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                        <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0, marginBottom: '4px' }}>
                            ✅ Processed Invoices
                        </h3>
                        <p style={{ color: '#9ca3af', fontSize: '13px', margin: 0 }}>
                            Approved and rejected vendor invoices
                        </p>
                    </div>
                    <div style={{
                        padding: '6px 16px',
                        background: 'rgba(16, 185, 129, 0.2)',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#10b981'
                    }}>
                        {processedInvoices?.length || 0} Total
                    </div>
                </div>

                {/* Processed Invoices Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '16px'
                }}>
                    {!processedInvoices || processedInvoices.length === 0 ? (
                        <div style={{
                            padding: '32px',
                            textAlign: 'center',
                            background: 'rgba(255, 255, 255, 0.02)',
                            borderRadius: '12px',
                            border: '1px dashed rgba(255, 255, 255, 0.1)',
                            gridColumn: '1 / -1'
                        }}>
                            <CheckCircle size={48} style={{ color: '#6b7280', margin: '0 auto 12px' }} />
                            <p style={{ color: '#9ca3af', fontSize: '14px', margin: 0 }}>
                                No processed invoices yet
                            </p>
                            <p style={{ color: '#6b7280', fontSize: '13px', marginTop: '4px' }}>
                                Approved and rejected invoices will appear here
                            </p>
                        </div>
                    ) : (
                        processedInvoices.map((invoice) => (
                            <div key={invoice.id} style={{
                                background: 'rgba(255, 255, 255, 0.03)',
                                border: `1px solid ${invoice.match_status === 'approved' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                                borderRadius: '12px',
                                padding: '16px',
                                transition: 'all 0.2s'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
                                            {normalizeText(invoice.invoice_number, 'Recovered Invoice')}
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                                            {normalizeText(invoice.vendor_name, 'Recovered Vendor')}
                                        </div>
                                    </div>
                                    <div style={{
                                        padding: '4px 8px',
                                        background: invoice.match_status === 'approved' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                        borderRadius: '6px',
                                        fontSize: '11px',
                                        fontWeight: '600',
                                        color: invoice.match_status === 'approved' ? '#10b981' : '#ef4444'
                                    }}>
                                        {invoice.match_status === 'approved' ? '✓ APPROVED' : '✗ REJECTED'}
                                    </div>
                                </div>
                                <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>
                                    Amount: {formatAmountFrom(normalizeAmount(invoice.amount), normalizeText(invoice.currency, 'USD'))}
                                </div>
                                {invoice.po_number && (
                                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
                                        PO: {invoice.po_number}
                                    </div>
                                )}
                                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>
                                    Processed: {invoice.submission_date ? new Date(invoice.submission_date).toLocaleDateString() : 'N/A'}
                                </div>

                                {/* View Button */}
                                <button
                                    onClick={() => onInvoiceAction(invoice, 'view')}
                                    title="View Invoice File"
                                    style={{
                                        width: '100%',
                                        padding: '8px',
                                        borderRadius: '6px',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        color: '#fff',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        fontSize: '13px',
                                        fontWeight: '500'
                                    }}
                                >
                                    <FileText size={16} />
                                    View Invoice
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Comparisons Table */}
            <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                overflow: 'hidden'
            }}>
                <div style={{ padding: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>
                        Recent Comparisons
                    </h3>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                            <th style={tableHeaderStyle}>ID</th>
                            <th style={tableHeaderStyle}>Invoice A</th>
                            <th style={tableHeaderStyle}>Invoice B</th>
                            <th style={tableHeaderStyle}>Match Score</th>
                            <th style={tableHeaderStyle}>Status</th>
                            <th style={tableHeaderStyle}>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {comparisons.map((comp) => {
                            const statusConfig = getStatusBadge(comp.status);
                            const StatusIcon = statusConfig.icon;
                            return (
                                <tr key={comp.comparison_id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                                    <td style={tableCellStyle}>#{comp.comparison_id}</td>
                                    <td style={tableCellStyle}>{normalizeText(comp.invoice_a, 'Recovered Invoice')}</td>
                                    <td style={tableCellStyle}>{normalizeText(comp.invoice_b, 'Recovered Invoice')}</td>
                                    <td style={tableCellStyle}>{comp.match_score || 0}%</td>
                                    <td style={tableCellStyle}>
                                        <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            backgroundColor: `${statusConfig.color}20`,
                                            color: statusConfig.color,
                                            fontSize: '13px',
                                            fontWeight: '600'
                                        }}>
                                            <StatusIcon size={14} />
                                            {statusConfig.label}
                                        </span>
                                    </td>
                                    <td style={tableCellStyle}>
                                        {comp.created_at ? new Date(comp.created_at).toLocaleDateString() : 'N/A'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// Upload View Component
function UploadView({ invoice1File, invoice2File, invoice1Preview, invoice2Preview, onFileChange, onCompare, loading }) {
    return (
        <div>
            <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                padding: '32px',
                marginBottom: '24px'
            }}>
                <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>
                    Upload Two Invoices for Comparison
                </h3>
                <p style={{ color: '#9ca3af', marginBottom: '32px' }}>
                    🤖 AI will automatically extract data from your invoices
                </p>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '24px'
                }}>
                    {/* Invoice 1 Upload */}
                    <FileUploadCard
                        title="Invoice 1"
                        file={invoice1File}
                        preview={invoice1Preview}
                        onChange={(e) => onFileChange(1, e)}
                    />

                    {/* Invoice 2 Upload */}
                    <FileUploadCard
                        title="Invoice 2"
                        file={invoice2File}
                        preview={invoice2Preview}
                        onChange={(e) => onFileChange(2, e)}
                    />
                </div>

                {/* Compare Button */}
                <button
                    onClick={onCompare}
                    disabled={!invoice1File || !invoice2File || loading}
                    style={{
                        width: '100%',
                        padding: '16px',
                        marginTop: '32px',
                        borderRadius: '12px',
                        background: (!invoice1File || !invoice2File || loading) ? '#4b5563' :
                            'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '16px',
                        fontWeight: '700',
                        cursor: (!invoice1File || !invoice2File || loading) ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px'
                    }}
                >
                    {loading ? (
                        <>
                            <Loader className="animate-spin" size={20} />
                            Processing with AI...
                        </>
                    ) : (
                        <>
                            <CheckCircle size={20} />
                            Compare Invoices
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

// File Upload Card Component
function FileUploadCard({ title, file, preview, onChange }) {
    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '2px dashed rgba(255, 255, 255, 0.2)',
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center'
        }}>
            <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>
                {title}
            </h4>

            {preview ? (
                <div style={{ marginBottom: '16px' }}>
                    <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
                </div>
            ) : (
                <div style={{
                    padding: '40px',
                    background: 'rgba(99, 102, 241, 0.1)',
                    borderRadius: '8px',
                    marginBottom: '16px'
                }}>
                    <Upload size={48} style={{ color: '#6366f1', margin: '0 auto' }} />
                </div>
            )}

            <label style={{
                display: 'block',
                padding: '12px 24px',
                background: 'rgba(99, 102, 241, 0.2)',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                color: '#6366f1'
            }}>
                {file ? file.name : 'Click to upload'}
                <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={onChange}
                    style={{ display: 'none' }}
                />
            </label>

            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>
                PDF, PNG, JPG up to 10MB
            </p>
        </div>
    );
}
