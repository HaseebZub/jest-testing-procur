import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Clock, CheckCircle, AlertCircle, TrendingUp, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { VendorFormInput } from '../../../src/components/vendor/shared/VendorFormInput';
import { VendorSelect } from '../../../src/components/vendor/shared/VendorSelect';
import { VendorFileUpload } from '../../../src/components/vendor/shared/VendorFileUpload';
import { StatusBadge } from '../../../src/components/vendor/shared/StatusBadge';
import { LoadingSpinner } from '../../../src/components/vendor/shared/LoadingSpinner';
import vendorInvoiceAPI from '../../../src/services/vendorInvoiceAPI';
import { poAPI } from '../../../src/services/vendorAPIService';
import { useCurrency } from '../../../src/context/CurrencyContext';

const MATCH_STATUS_COLORS = { matched: '#10b981', flagged: '#ef4444', pending: '#f59e0b', 'partial match': '#f97316' };
function MatchBadge({ status }) {
    const normalized = (status || '').toLowerCase();
    const color = MATCH_STATUS_COLORS[normalized] || '#9a9a9a';
    return <span style={{ display: 'inline-block', padding: '3px 9px', borderRadius: '20px', background: `${color}18`, color, fontSize: '11px', fontWeight: '700', textTransform: 'capitalize' }}>{status || '—'}</span>;
}

// Chart data is computed dynamically from loaded invoices (see computeChartData helper)

const KPISummaryCard = ({ title, value, icon: Icon, trend, color }) => (
    <div className="glass-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: `${color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Icon size={22} style={{ color }} />
            </div>
            {trend && (
                <div style={{
                    padding: '4px 10px',
                    borderRadius: '12px',
                    background: 'rgba(76, 175, 80, 0.15)',
                    color: '#4caf50',
                    fontSize: '12px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                }}>
                    <TrendingUp size={12} />
                    {trend}
                </div>
            )}
        </div>
        <div style={{ fontSize: '32px', fontWeight: '800', color: '#fff', marginBottom: '4px' }}>
            {value}
        </div>
        <div style={{ fontSize: '13px', color: '#9a9a9a', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {title}
        </div>
    </div>
);

/**
 * Invoices Module - Submit and track invoices
 */
const EMPTY_ITEM = () => ({ id: Date.now(), description: '', quantity: 1, unitPrice: '', total: 0 });

// Build chart data from real invoices array
function computeChartData(invoices) {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const statusCounts = { approved: 0, pending: 0, rejected: 0 };
    const agingBuckets = { '0-30 days': 0, '31-60 days': 0, '61-90 days': 0, '90+ days': 0 };
    let paidThisMonth = 0;

    invoices.forEach(inv => {
        const s = (inv.status || '').toLowerCase();
        if (s === 'approved' || s === 'paid') statusCounts.approved++;
        else if (s === 'pending' || s === 'pending review') statusCounts.pending++;
        else if (s === 'rejected' || s === 'flagged') statusCounts.rejected++;
        else statusCounts.pending++;

        const subDate = new Date(inv.submission_date || inv.created_at);
        const ageDays = Math.floor((now - subDate) / (1000 * 60 * 60 * 24));
        if (ageDays <= 30) agingBuckets['0-30 days']++;
        else if (ageDays <= 60) agingBuckets['31-60 days']++;
        else if (ageDays <= 90) agingBuckets['61-90 days']++;
        else agingBuckets['90+ days']++;

        if ((s === 'approved' || s === 'paid') && subDate.getMonth() === thisMonth && subDate.getFullYear() === thisYear) {
            paidThisMonth += parseFloat(inv.amount || 0);
        }
    });

    const total = invoices.length || 1;
    const paymentStatusData = [
        { name: 'Approved', value: Math.round((statusCounts.approved / total) * 100), color: '#4caf50' },
        { name: 'Pending', value: Math.round((statusCounts.pending / total) * 100), color: '#ffc107' },
        { name: 'Rejected', value: Math.round((statusCounts.rejected / total) * 100), color: '#f44336' },
    ];
    const invoiceAgingData = Object.entries(agingBuckets).map(([range, count]) => ({ range, count }));
    return { paymentStatusData, invoiceAgingData, paidThisMonth };
}

export function InvoicesModule() {
    const { formatAmount, formatAmountFrom } = useCurrency();
    const [invoices, setInvoices] = useState([]);
    const [showSubmitForm, setShowSubmitForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [notification, setNotification] = useState(null);
    const [poList, setPoList] = useState([]);
    const [formData, setFormData] = useState({
        invoiceNumber: '',
        poNumber: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        currency: 'PKR',
        notes: '',
        attachment: null
    });
    const [items, setItems] = useState([EMPTY_ITEM()]);
    const [validationErrors, setValidationErrors] = useState({
        invoiceNumber: '',
        attachment: ''
    });

    const computedTotal = items.reduce((sum, it) => sum + (parseFloat(it.unitPrice || 0) * parseFloat(it.quantity || 0)), 0);

    const addItem = () => setItems(prev => [...prev, EMPTY_ITEM()]);
    const removeItem = (id) => setItems(prev => prev.filter(it => it.id !== id));
    const updateItem = (id, field, value) => setItems(prev => prev.map(it => it.id === id ? { ...it, [field]: value } : it));

    // Show notification
    const showNotification = (type, message) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 4000);
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            invoiceNumber: '',
            poNumber: '',
            invoiceDate: new Date().toISOString().split('T')[0],
            currency: 'PKR',
            notes: '',
            attachment: null
        });
        setItems([EMPTY_ITEM()]);
        setValidationErrors({ invoiceNumber: '', attachment: '' });
    };

    // Fetch PO list on mount
    useEffect(() => {
        poAPI.getMyPOs().then(data => {
            const rows = Array.isArray(data) ? data : data.purchaseOrders || [];
            setPoList(rows.map(po => ({ value: po.po_number || po.poNumber, label: `${po.po_number || po.poNumber}` })));
        }).catch(() => {
            setPoList([
                { value: 'PO-2025-001', label: 'PO-2025-001' },
                { value: 'PO-2025-002', label: 'PO-2025-002' }
            ]);
        });
    }, []);

    // Validate invoice number format: INV-YYYY-XXX
    const validateInvoiceNumber = (value) => {
        const pattern = /^INV-\d{4}-\d{2,6}$/;
        if (!value) {
            return 'Invoice number is required';
        }
        if (!pattern.test(value)) {
            return 'Invalid Invoice Number. Required format: INV-YYYY-XXX (e.g. INV-2026-001)';
        }
        return '';
    };

    // Validate invoice amount
    const validateAmount = (value) => {
        if (!value) {
            return 'Amount is required';
        }
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
            return 'Invalid amount. Please enter a valid positive number.';
        }
        if (numValue <= 0) {
            return 'Invalid amount. Please enter a valid positive number.';
        }
        return '';
    };

    // Validate file upload
    const validateFile = (file) => {
        if (!file) {
            return 'Invoice file is required';
        }
        const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!allowedTypes.includes(file.type)) {
            return 'Invalid file. Please upload a PDF or image (max 10MB).';
        }
        if (file.size > maxSize) {
            return 'Invalid file. Please upload a PDF or image (max 10MB).';
        }
        return '';
    };

    // Handle invoice number change with validation
    const handleInvoiceNumberChange = (e) => {
        const value = e.target.value;
        setFormData({ ...formData, invoiceNumber: value });
        const error = validateInvoiceNumber(value);
        setValidationErrors(prev => ({ ...prev, invoiceNumber: error }));
    };

    // Handle amount change with validation
    const handleAmountChange = (e) => {
        const value = e.target.value;
        setFormData({ ...formData, amount: value });
        const error = validateAmount(value);
        setValidationErrors(prev => ({ ...prev, amount: error }));
    };

    // Handle file change with validation
    const handleFileChange = (file) => {
        setFormData(prev => ({ ...prev, attachment: file }));
        const error = validateFile(file);
        setValidationErrors(prev => ({ ...prev, attachment: error }));
    };

    // Close modal and reset form
    const closeModal = () => {
        setShowSubmitForm(false);
        resetForm();
    };

    // Load invoices on mount
    useEffect(() => {
        loadInvoices();
    }, []);

    const loadInvoices = async () => {
        try {
            setLoading(true);
            const result = await vendorInvoiceAPI.getMyInvoices();
            setInvoices(result.invoices || []);
        } catch (error) {
            console.error('Error loading invoices:', error);
            setInvoices([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const invoiceNumberError = validateInvoiceNumber(formData.invoiceNumber);
        const fileError = validateFile(formData.attachment);
        setValidationErrors({ invoiceNumber: invoiceNumberError, attachment: fileError });
        if (invoiceNumberError || fileError) {
            showNotification('error', '❌ Please fix all validation errors before submitting');
            return;
        }
        if (computedTotal <= 0) {
            showNotification('error', '❌ Please add at least one line item with valid price.');
            return;
        }
        setSubmitting(true);
        try {
            const submitData = new FormData();
            submitData.append('invoice_file', formData.attachment);
            submitData.append('invoice_number', formData.invoiceNumber);
            submitData.append('po_number', formData.poNumber);
            submitData.append('invoice_date', formData.invoiceDate);
            submitData.append('amount', computedTotal);
            submitData.append('currency', formData.currency);
            submitData.append('notes', formData.notes);
            submitData.append('items', JSON.stringify(items));
            await vendorInvoiceAPI.submitInvoice(submitData);
            showNotification('success', '✅ Invoice submitted successfully!');
            closeModal();
            loadInvoices();
        } catch (error) {
            showNotification('error', '❌ Failed to submit invoice: ' + (error.message || 'Unknown error'));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <LoadingSpinner text="Loading Invoices..." />;

    const totalAmount = invoices.reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0);
    const pendingCount = invoices.filter(inv => {
        const s = (inv.status || '').toLowerCase();
        return s === 'pending' || s === 'pending review';
    }).length;

    const { paymentStatusData, invoiceAgingData, paidThisMonth } = computeChartData(invoices);

    return (
        <div className="space-y-6">
            {/* KPI Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
                <KPISummaryCard
                    title="Total Invoices"
                    value={invoices.length}
                    icon={DollarSign}
                    color="#3b82f6"
                />
                <KPISummaryCard
                    title="Pending Payment"
                    value={pendingCount}
                    icon={Clock}
                    color="#ffc107"
                />
                <KPISummaryCard
                    title="Total Amount"
                    value={formatAmount(totalAmount, { compact: true })}
                    icon={DollarSign}
                    color="#4caf50"
                />
                <KPISummaryCard
                    title="Paid This Month"
                    value={formatAmount(paidThisMonth, { compact: true })}
                    icon={CheckCircle}
                    color="#10b981"
                />
            </div>

            {/* Analytics Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                {/* Payment Status Pie Chart */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', marginBottom: '20px' }}>
                        Payment Status
                    </h3>
                    <div style={{ height: '180px', width: '100%', position: 'relative' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={paymentStatusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={70}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {paymentStatusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0.5)" />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {paymentStatusData.map((item) => (
                            <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: item.color }} />
                                    <span style={{ color: '#9a9a9a' }}>{item.name}</span>
                                </div>
                                <span style={{ fontWeight: 'bold', color: '#fff' }}>{item.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Invoice Aging Bar Chart */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', marginBottom: '20px' }}>
                        Invoice Aging
                    </h3>
                    <div style={{ height: '200px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={invoiceAgingData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis
                                    dataKey="range"
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b', fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip />
                                <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Action Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setShowSubmitForm(true)} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={18} /> Submit New Invoice
                </button>
            </div>

            {/* Invoices Table */}
            <div className="vendor-table-container">
                <table className="vendor-table">
                    <thead>
                        <tr>
                            <th>Invoice #</th>
                            <th>PO Number</th>
                            <th>Invoice Date</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Match Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map((invoice) => (
                            <tr key={invoice.id}>
                                <td><strong style={{ color: '#60a5fa' }}>{invoice.invoice_number}</strong></td>
                                <td>{invoice.po_number || '—'}</td>
                                <td>{invoice.submission_date ? new Date(invoice.submission_date).toLocaleDateString() : '—'}</td>
                                <td style={{ fontWeight: '700' }}>{formatAmount(invoice.amount)}</td>
                                <td><StatusBadge status={invoice.status} /></td>
                                <td><MatchBadge status={invoice.match_status} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Submit Invoice Form Modal */}
            {showSubmitForm && (
                <div className="vendor-modal-overlay" onClick={closeModal}>
                    <div className="vendor-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="vendor-modal-header">
                            <h2 className="vendor-modal-title">Submit Invoice</h2>
                            <button onClick={closeModal} className="vendor-modal-close">×</button>
                        </div>

                        <form onSubmit={handleSubmit} className="vendor-modal-body">
                            {/* Row 1: Invoice # + PO */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                                <div>
                                    <VendorFormInput label="Invoice Number" name="invoiceNumber" value={formData.invoiceNumber} onChange={handleInvoiceNumberChange} required placeholder="INV-2025-XXX" />
                                    {validationErrors.invoiceNumber && <div style={{ color: '#f44336', fontSize: '12px', marginTop: '4px' }}>{validationErrors.invoiceNumber}</div>}
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#9a9a9a' }}>Purchase Order</label>
                                    <select value={formData.poNumber} onChange={e => setFormData(p => ({ ...p, poNumber: e.target.value }))} style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '13px', cursor: 'pointer' }}>
                                        <option value="" style={{ background: '#1a1a1a' }}>-- Select PO --</option>
                                        {poList.map(p => <option key={p.value} value={p.value} style={{ background: '#1a1a1a' }}>{p.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Row 2: Invoice Date + Currency */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#9a9a9a' }}>Invoice Date *</label>
                                    <input type="date" value={formData.invoiceDate} onChange={e => setFormData(p => ({ ...p, invoiceDate: e.target.value }))} required style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '13px', boxSizing: 'border-box', colorScheme: 'dark' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#9a9a9a' }}>Currency *</label>
                                    <select value={formData.currency} onChange={e => setFormData(p => ({ ...p, currency: e.target.value }))} required style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '13px', cursor: 'pointer' }}>
                                        <option value="PKR" style={{ background: '#1a1a1a' }}>PKR – Pakistani Rupee</option>
                                        <option value="USD" style={{ background: '#1a1a1a' }}>USD – US Dollar</option>
                                        <option value="EUR" style={{ background: '#1a1a1a' }}>EUR – Euro</option>
                                    </select>
                                </div>
                            </div>

                            {/* Line Items */}
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                    <label style={{ fontSize: '13px', fontWeight: '700', color: '#9a9a9a' }}>Line Items *</label>
                                    <button type="button" onClick={addItem} style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '6px', color: '#60a5fa', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>+ Add Item</button>
                                </div>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', minWidth: '440px' }}>
                                        <thead><tr>
                                            {['Description', 'Qty', 'Unit Price', 'Total', ''].map(h => <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: '#6a6a6a', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>{h}</th>)}
                                        </tr></thead>
                                        <tbody>
                                            {items.map(it => (
                                                <tr key={it.id}>
                                                    <td style={{ padding: '5px 5px' }}><input value={it.description} onChange={e => updateItem(it.id, 'description', e.target.value)} placeholder="Item description" style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '12px', padding: '6px 8px', outline: 'none', boxSizing: 'border-box' }} /></td>
                                                    <td style={{ padding: '5px 5px' }}><input type="number" min="1" value={it.quantity} onChange={e => updateItem(it.id, 'quantity', e.target.value)} style={{ width: '60px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '12px', padding: '6px 8px', outline: 'none' }} /></td>
                                                    <td style={{ padding: '5px 5px' }}><input type="number" min="0" step="0.01" value={it.unitPrice} onChange={e => updateItem(it.id, 'unitPrice', e.target.value)} placeholder="0.00" style={{ width: '90px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '12px', padding: '6px 8px', outline: 'none' }} /></td>
                                                    <td style={{ padding: '5px 8px', fontWeight: '700', color: '#10b981' }}>{formatAmountFrom((parseFloat(it.unitPrice || 0) * parseFloat(it.quantity || 0)), formData.currency)}</td>
                                                    <td style={{ padding: '5px 5px' }}>
                                                        {items.length > 1 && <button type="button" onClick={() => removeItem(it.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex' }}><Trash2 size={13} /></button>}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot><tr>
                                            <td colSpan={3} style={{ padding: '8px 8px 4px', textAlign: 'right', color: '#9a9a9a', fontWeight: '600', fontSize: '13px' }}>Grand Total</td>
                                            <td style={{ padding: '8px 8px 4px', fontWeight: '800', color: '#fff', fontSize: '15px' }}>{formatAmountFrom(computedTotal, formData.currency)}</td>
                                            <td />
                                        </tr></tfoot>
                                    </table>
                                </div>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <VendorFileUpload
                                    key={formData.attachment ? formData.attachment.name : 'no-file'}
                                    label="Invoice File (PDF/Image)"
                                    name="attachment"
                                    onFileSelect={handleFileChange}
                                    currentFile={formData.attachment}
                                    onRemove={() => {
                                        setFormData(prev => ({ ...prev, attachment: null }));
                                        setValidationErrors(prev => ({ ...prev, attachment: '' }));
                                    }}
                                    accept=".pdf,.png,.jpg,.jpeg"
                                    required
                                />
                                {validationErrors.attachment && (
                                    <div style={{
                                        color: '#f44336',
                                        fontSize: '12px',
                                        marginTop: '4px',
                                        fontWeight: '500'
                                    }}>
                                        {validationErrors.attachment}
                                    </div>
                                )}
                            </div>

                            <div style={{ marginTop: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#9a9a9a' }}>
                                    Notes (Optional)
                                </label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder="Add any additional notes..."
                                    style={{
                                        width: '100%',
                                        minHeight: '80px',
                                        padding: '12px',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '8px',
                                        color: '#fff',
                                        fontSize: '14px',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div className="vendor-modal-footer">
                                <button type="button" onClick={closeModal} className="btn-secondary">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary" disabled={submitting}>
                                    {submitting ? 'Submitting...' : 'Submit Invoice'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Notification Toast */}
            {notification && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    padding: '16px 24px',
                    background: notification.type === 'success' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                    color: '#fff',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                    zIndex: 10000,
                    fontSize: '14px',
                    fontWeight: '600',
                    animation: 'slideIn 0.3s ease-out'
                }}>
                    {notification.message}
                </div>
            )}
        </div>
    );
}

export default InvoicesModule;
