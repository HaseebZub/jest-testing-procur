import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    ArrowLeft, Package, Calendar, DollarSign, FileText, Send,
    Loader, AlertTriangle, CheckCircle, X, Shield,
    TrendingUp, Plus, Trash2, Download, Sparkles, Clock,
} from 'lucide-react';
import { useAuthStore } from '../../../src/context/authStore';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

// ── Departments + budgets ─────────────────────────────────────────────────────
const deptBudgets = {
    IT:          { allocated: 500000, used: 420000 },
    Operations:  { allocated: 350000, used: 280000 },
    Procurement: { allocated: 200000, used: 185000 },
    Marketing:   { allocated: 180000, used: 195000 },
};

// Approval steps are built dynamically in the component using the real user name

let _itemCounter = 3;
function newItem() {
    return { id: _itemCounter++, name: '', qty: 1, price: 0 };
}

// ── PDF print styles injected once ───────────────────────────────────────────
const PRINT_STYLE = `
@page { margin: 20mm; }
@media print {
    body * { visibility: hidden !important; }
    #po-printable, #po-printable * { visibility: visible !important; }
    #po-printable {
        position: absolute !important; top: 0; left: 0;
        width: 100% !important; padding: 0 !important;
        background: #fff !important; color: #111 !important;
        font-family: Arial, sans-serif !important; font-size: 13px !important;
        box-shadow: none !important; border: none !important;
    }
    /* Show print-only AI tag, hide screen-only elements */
    .print-only { display: block !important; }
    .screen-only { display: none !important; }
    #po-printable .print-logo { font-size: 22px; font-weight: 800; color: #1d4ed8; display: block !important; }
    #po-printable .print-logo-icon { display: none !important; }
    #po-printable table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    #po-printable th { background: #f1f5f9; padding: 8px 10px; text-align: left; font-size: 11px; text-transform: uppercase; color: #374151; }
    #po-printable td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
    #po-printable .total-row td { border-top: 2px solid #1d4ed8; font-weight: 800; }
    #po-printable .section-title { font-weight: 700; font-size: 12px; margin: 18px 0 6px; color: #374151; }
    #po-printable .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    #po-printable .chip { display:inline-block; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:700; }
    #po-printable .chip-blue { background:#dbeafe; color:#1d4ed8; }
    #po-printable .chip-green { background:#d1fae5; color:#065f46; }
    /* AI-Verified pill — always visible in print */
    #po-printable .ai-verified-badge {
        display: inline-flex !important; visibility: visible !important;
        align-items: center; gap: 4px; padding: 3px 9px;
        background: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd;
        border-radius: 9999px; font-size: 10px; font-weight: 700;
        margin-top: 4px;
    }
    /* Remove glass-card dark backgrounds for print */
    #po-printable > * { background: #fff !important; border-color: #e2e8f0 !important; color: #111 !important; }
    input, select, textarea { border: none !important; background: transparent !important; color: #111 !important; }
}
`;

export default function POCreation() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const printRef = useRef(null);
    const { user } = useAuthStore();
    const { formatAmount, symbol } = useCurrency();
    const today = new Date().toISOString().slice(0, 10);

    // ── Load context from sessionStorage (set by VendorSelection) ────────────
    const [ctx, setCtx]   = useState(null);
    useEffect(() => {
        const raw = sessionStorage.getItem('procure_po_context');
        if (raw) { try { setCtx(JSON.parse(raw)); } catch (_) {} }
    }, []);

    const rawVendorId = searchParams.get('vendor') || '';
    // rfqId is an integer FK — only use it if it's actually a numeric ID, never a display string
    const rfqIdRaw = searchParams.get('rfqId') || ctx?.rfqId || null;
    const rfqId    = rfqIdRaw && /^\d+$/.test(String(rfqIdRaw)) ? parseInt(rfqIdRaw) : null;
    const dept   = searchParams.get('dept')   || 'IT';
    const vendorName = ctx?.vendorName
        || (rawVendorId ? rawVendorId.replace(/-/g, ' ').toUpperCase() : 'Selected Vendor');
    const m = ctx?.metrics || {};

    // ── AI Reference Tag (from Groq via VendorComparison) ─────────────────────
    const aiScore = ctx?.aiScore ? Math.round(Math.min(100, ctx.aiScore)) : null;
    const aiReference = aiScore
        ? `[AI-VERIFIED] Selection based on Llama-3.3 Analysis | Confidence: ${aiScore}%`
        : null;

    // ── PO state ──────────────────────────────────────────────────────────────
    const [poNumber, setPoNumber]     = useState('');
    const [poDate]                    = useState(new Date().toISOString().slice(0, 10));
    const [deliveryDate, setDeliveryDate] = useState(() => {
        const computed = new Date(Date.now() + (m.delivery ?? 7) * 86400000).toISOString().slice(0, 10);
        const todayStr = new Date().toISOString().slice(0, 10);
        return computed >= todayStr ? computed : todayStr;
    });
    const [paymentTerms, setPaymentTerms] = useState('Net 30');
    const [notes, setNotes]           = useState(
        ctx?.justification
            ? `${ctx.justification}${aiReference ? `\n\n${aiReference}` : ''}`
            : (aiReference || '')
    );
    const [lineItems, setLineItems]   = useState([
        { id: 1, name: 'Supply Item A', qty: 10, price: m.price ? Math.round(m.price * 10) : 500 },
        { id: 2, name: 'Supply Item B', qty: 5,  price: 200 },
    ]);

    const [isSubmitting, setIsSubmitting]           = useState(false);
    const [showSuccess, setShowSuccess]             = useState(false);
    const [showBudgetModal, setShowBudgetModal]     = useState(false);
    const [budgetOverrideApproved, setBudgetOverrideApproved] = useState(false);
    const [dateError, setDateError] = useState('');

    // ── Dynamic Approval Workflow (2 steps, real user name) ───────────────
    const rawName = user?.name || user?.email || 'Procurement Officer';
    // Ensure title-case so "muneeb doe" displays as "Muneeb Doe"
    const officerName = rawName.replace(/\b\w/g, c => c.toUpperCase());
    const approvalSteps = [
        { level: 'Procurement Officer', name: officerName, status: 'approved', time: 'Just now' },
        { level: 'Admin / Manager',     name: 'Awaiting Admin Review', status: 'pending', time: null },
    ];

    useEffect(() => {
        setPoNumber(`PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
        // inject print styles once
        if (!document.getElementById('po-print-style')) {
            const s = document.createElement('style');
            s.id = 'po-print-style';
            s.innerHTML = PRINT_STYLE;
            document.head.appendChild(s);
        }
    }, []);

    // ── Line item helpers ─────────────────────────────────────────────────────
    const updateItem = (id, field, raw) => {
        setLineItems(prev => prev.map(it =>
            it.id === id
                ? { ...it, [field]: field === 'name' ? raw : (parseFloat(raw) || 0) }
                : it
        ));
    };
    const addItem    = () => setLineItems(prev => [...prev, newItem()]);
    const removeItem = id => setLineItems(prev => prev.filter(it => it.id !== id));

    // ── Financials ────────────────────────────────────────────────────────────
    const subtotal = lineItems.reduce((s, it) => s + it.qty * it.price, 0);
    const tax      = subtotal * 0.08;
    const total    = subtotal + tax;

    const budget           = deptBudgets[dept] || deptBudgets.IT;
    const remaining        = budget.allocated - budget.used;
    const remainingAfterPO = remaining - total;
    const isBudgetExceeded = remainingAfterPO < 0;
    const afterPct         = (((budget.used + total) / budget.allocated) * 100).toFixed(1);

    // ── PDF download ──────────────────────────────────────────────────────────
    const handleDownloadPDF = () => { window.print(); };

    // ── Submit ────────────────────────────────────────────────────────────────
    const [submittedPO, setSubmittedPO] = useState(null);

    const handleSendPO = async () => {
        // ── Delivery date validation ──────────────────────────────────────
        if (!deliveryDate) {
            setDateError('Delivery date is required');
            return;
        }
        if (deliveryDate < today) {
            setDateError('Delivery date cannot be in the past');
            return;
        }
        setDateError('');
        if (isBudgetExceeded && !budgetOverrideApproved) { setShowBudgetModal(true); return; }
        await submitPO(budgetOverrideApproved);
    };

    // Called after override approval — bypasses budget check with override=true
    const handleSendPO_override = async () => {
        if (!deliveryDate || deliveryDate < today) return;
        await submitPO(true);
    };

    const submitPO = async (override = false) => {
        setIsSubmitting(true);
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const payload = {
                poNumber,
                vendorName,
                rfqId,
                department: dept,
                subtotal: parseFloat(subtotal.toFixed(2)),
                tax: parseFloat(tax.toFixed(2)),
                totalAmount: parseFloat(total.toFixed(2)),
                currency: 'USD',
                paymentTerms,
                deliveryDate,
                items: lineItems,
                justification: notes,
                aiReference: aiReference || null,
                aiScore: aiScore || null,
                budgetOverride: override,
            };
            const response = await axios.post(`${API_BASE}/api/pos`, payload, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setSubmittedPO(response.data.po);
            setIsSubmitting(false);
            setShowSuccess(true);
            setTimeout(() => navigate('/procurement'), 3500);
        } catch (err) {
            setIsSubmitting(false);
            const msg = err.response?.data?.error || err.message || 'Failed to submit PO';
            alert(`Submission failed: ${msg}`);
        }
    };

    // ── Success screen ────────────────────────────────────────────────────────
    if (showSuccess) {
        return (
            <div className="h-screen flex flex-col items-center justify-center space-y-6 px-4">
                <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                    <Send size={48} className="text-white ml-2" />
                </div>
                <h2 className="text-3xl font-bold text-white">Purchase Order Submitted!</h2>
                <p className="text-gray-400 text-center">
                    PO <span className="text-white font-mono font-bold">{submittedPO?.po_number || poNumber}</span> submitted to <span className="text-white">{vendorName}</span> and saved to database.
                </p>
                {aiReference && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold" style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}>
                        <Sparkles size={14} /> {aiReference}
                    </div>
                )}
                <div className="flex gap-4">
                    <button onClick={() => navigate('/procurement')} className="px-6 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">
                        Return to Dashboard
                    </button>
                    <button onClick={handleDownloadPDF} className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center gap-2">
                        <Download size={16} /> Download PDF
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-white">Purchase Order</h1>
                        <p className="text-gray-400">Review, edit, and submit — or download as PDF</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={handleDownloadPDF}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white text-sm font-medium transition-all">
                        <Download size={16} /> Download PDF
                    </button>
                    <div className="flex items-center gap-2">
                        {aiReference && (
                            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}>
                                <Sparkles size={11} /> AI-Recommended
                            </span>
                        )}
                        <div className="px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-400 font-mono font-bold text-sm">
                            {poNumber}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ── Main PO (printable) ──────────────────────────────────── */}
                <div className="lg:col-span-2 space-y-5">

                    {/* ── Printable section ── */}
                    <div id="po-printable" ref={printRef} className="glass-card p-0 overflow-hidden border border-white/10">
                        {/* PO Header */}
                        <div className="p-6 border-b border-white/10 bg-white/5 flex justify-between items-start">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center print-logo-icon">
                                    <Package className="text-white" />
                                </div>
                                <div>
                                    <div className="print-logo hidden">ProcureSense AI</div>
                                    <h2 className="text-xl font-bold text-white">Purchase Order</h2>
                                    <div className="text-sm text-gray-400 font-mono">{poNumber}</div>
                                    {/* AI-Verified badge — always inside printable area */}
                                    <span className="ai-verified-badge" style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '4px',
                                        padding: '2px 8px', background: 'rgba(59,130,246,0.15)',
                                        border: '1px solid rgba(59,130,246,0.4)', borderRadius: '9999px',
                                        fontSize: '10px', fontWeight: '700', color: '#60a5fa', marginTop: '4px',
                                    }}>
                                        ✦ AI-Verified Recommendation
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Vendor</div>
                                <div className="font-bold text-white text-lg">{vendorName}</div>
                                <div className="text-sm text-gray-400">RFQ: {rfqId} · Dept: {dept}</div>
                                <div className="text-sm text-gray-400">Date: {new Date(poDate).toLocaleDateString()}</div>
                            </div>
                        </div>

                        {/* PO Meta (editable) */}
                        <div className="px-6 pt-4 pb-2 grid grid-cols-2 sm:grid-cols-3 gap-4 border-b border-white/10">
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Delivery Date</label>
                                <input type="date" value={deliveryDate} min={today}
                                    onChange={e => {
                                        const val = e.target.value;
                                        if (val && val < today) {
                                            setDateError('Delivery date cannot be in the past. Reset to today.');
                                            setDeliveryDate(today);
                                            setTimeout(() => setDateError(''), 3000);
                                        } else {
                                            setDeliveryDate(val);
                                            setDateError('');
                                        }
                                    }}
                                    className={`bg-white/5 border rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none w-full ${
                                        dateError ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-blue-500'
                                    }`} />
                                {dateError && (
                                    <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                                        <AlertTriangle size={11} /> {dateError}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Payment Terms</label>
                                <select value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)}
                                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500 w-full">
                                    {['Net 15','Net 30','Net 45','Net 60','Immediate'].map(t => (
                                        <option key={t} value={t} style={{ background: '#0f172a' }}>{t}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Department</label>
                                <div className="text-sm font-semibold text-white py-1.5">{dept}</div>
                            </div>
                        </div>

                        {/* Line Items */}
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Line Items</h3>
                                <button onClick={addItem}
                                    className="flex items-center gap-1 text-xs text-blue-400 border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded-lg transition-all font-semibold">
                                    <Plus size={13} /> Add Item
                                </button>
                            </div>
                            <table className="w-full">
                                <thead>
                                    <tr className="text-left text-xs text-gray-500 border-b border-white/10">
                                        <th className="pb-2 pl-1 w-[45%]">Description</th>
                                        <th className="pb-2 text-center w-20">Qty</th>
                                        <th className="pb-2 text-right w-28">Unit Price ($)</th>
                                        <th className="pb-2 text-right w-24">Total</th>
                                        <th className="pb-2 w-8" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {lineItems.map(item => (
                                        <tr key={item.id}>
                                            <td className="py-2 pl-1">
                                                <input value={item.name} onChange={e => updateItem(item.id, 'name', e.target.value)}
                                                    placeholder="Item description…"
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:border-blue-500" />
                                            </td>
                                            <td className="py-2 text-center">
                                                <input type="number" min={1} value={item.qty} onChange={e => updateItem(item.id, 'qty', e.target.value)}
                                                    className="w-16 text-center bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:border-blue-500" />
                                            </td>
                                            <td className="py-2 text-right">
                                                <input type="number" min={0} step={0.01} value={item.price} onChange={e => updateItem(item.id, 'price', e.target.value)}
                                                    className="w-28 text-right bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:border-blue-500" />
                                            </td>
                                            <td className="py-2 text-right text-white font-bold text-sm pr-2">
                                                {formatAmount(item.qty * item.price)}
                                            </td>
                                            <td className="py-2">
                                                <button onClick={() => removeItem(item.id)} disabled={lineItems.length === 1}
                                                    className="p-1 text-gray-600 hover:text-red-400 transition-colors disabled:opacity-20">
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Totals */}
                        <div className="p-6 bg-white/5 border-t border-white/10 flex justify-end">
                            <div className="w-64 space-y-2 text-sm">
                                <div className="flex justify-between text-gray-400">
                                    <span>Subtotal:</span><span>{formatAmount(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-gray-400">
                                    <span>Tax (8%):</span><span>{formatAmount(tax)}</span>
                                </div>
                                <div className="flex justify-between text-white font-bold text-base pt-3 border-t border-white/10">
                                    <span>Total Value:</span><span>{formatAmount(total)}</span>
                                </div>
                                <div className="text-xs text-gray-500">{paymentTerms} · FOB Destination</div>
                            </div>
                        </div>

                        {/* Notes (prints too) */}
                        {notes && (
                            <div className="px-6 pb-6">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Notes / Justification</div>
                                    <p className="text-sm text-gray-300 leading-relaxed">{notes}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Notes editor (screen-only) */}
                    <div className="glass-card p-5">
                        <label className="text-sm font-bold text-gray-300 block mb-2">
                            <FileText size={14} className="inline mr-1" /> Notes / Justification
                        </label>
                        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                            placeholder="Optional notes for the supplier or internal reference…" />
                    </div>

                    {/* Approval Timeline */}
                    <div className="glass-card p-6">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Shield size={14} /> Approval Workflow
                        </h3>
                        <div className="space-y-0">
                            {approvalSteps.map((step, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <div className="flex flex-col items-center">
                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${step.status === 'approved' ? 'border-green-500 bg-green-500/20' : 'border-gray-600 bg-gray-600/20'}`}>
                                            {step.status === 'approved'
                                                ? <CheckCircle size={14} className="text-green-400" />
                                                : <div className="w-2 h-2 rounded-full bg-gray-500" />}
                                        </div>
                                        {i < approvalSteps.length - 1 && <div className="w-0.5 h-7 bg-white/10 mt-0.5" />}
                                    </div>
                                    <div className={`pb-5 pt-0.5 ${step.status === 'approved' ? 'text-white' : 'text-gray-500'}`}>
                                        <div className="text-sm font-medium">{step.level}</div>
                                        <div className="text-xs opacity-70">{step.name} · {step.time ?? 'Awaiting'}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Right sidebar ────────────────────────────────────────── */}
                <div className="space-y-5">
                    {/* Budget Panel */}
                    <div className={`rounded-xl p-5 border-2 sticky top-6 ${isBudgetExceeded && !budgetOverrideApproved ? 'border-red-500/50' : 'border-green-500/30'}`}
                        style={{ background: isBudgetExceeded && !budgetOverrideApproved ? 'rgba(239,68,68,0.08)' : 'rgba(34,197,94,0.06)' }}>
                        <div className="flex items-center gap-2 mb-4">
                            <DollarSign size={16} className={isBudgetExceeded && !budgetOverrideApproved ? 'text-red-400' : 'text-green-400'} />
                            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Budget Validation</h3>
                        </div>
                        <div className="space-y-2 text-sm mb-4">
                            {[
                                ['Department',       dept],
                                ['Allocated',        formatAmount(budget.allocated)],
                                ['Already Used',     formatAmount(budget.used)],
                                ['Remaining',        formatAmount(remaining)],
                                ['This PO',          formatAmount(Math.round(total))],
                            ].map(([l, v]) => (
                                <div key={l} className="flex justify-between">
                                    <span className="text-gray-400">{l}:</span>
                                    <span className="text-white font-semibold">{v}</span>
                                </div>
                            ))}
                            <div className="flex justify-between border-t border-white/10 pt-2 font-bold">
                                <span className="text-gray-300">After PO:</span>
                                <span style={{ color: isBudgetExceeded ? '#ef4444' : '#22c55e' }}>
                                    {isBudgetExceeded ? '-' : ''}{formatAmount(Math.abs(Math.round(remainingAfterPO)))}
                                </span>
                            </div>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-1">
                            <div className="h-full rounded-full" style={{
                                width: `${Math.min(100, parseFloat(afterPct))}%`,
                                background: isBudgetExceeded ? '#ef4444' : parseFloat(afterPct) > 80 ? '#f59e0b' : '#22c55e',
                            }} />
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 mb-3">
                            <span>0%</span>
                            <span style={{ color: isBudgetExceeded ? '#ef4444' : '#9ca3af' }}>{afterPct}%</span>
                            <span>100%</span>
                        </div>
                        {isBudgetExceeded && !budgetOverrideApproved && (
                            <div className="p-3 rounded-lg flex items-start gap-2 text-xs" style={{ background: 'rgba(239,68,68,0.15)' }}>
                                <AlertTriangle size={12} className="text-red-400 mt-0.5 flex-shrink-0" />
                                <span className="text-red-300">Exceeds budget by<strong> {formatAmount(Math.abs(Math.round(remainingAfterPO)))}</strong></span>
                            </div>
                        )}
                        {budgetOverrideApproved && (
                            <div className="p-3 rounded-lg flex items-center gap-2 text-xs" style={{ background: 'rgba(34,197,94,0.15)' }}>
                                <CheckCircle size={12} className="text-green-400" />
                                <span className="text-green-300">Budget override approved</span>
                            </div>
                        )}
                    </div>

                    {/* Terms summary */}
                    <div className="glass-card p-5">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Terms</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-gray-400 flex items-center gap-2"><Calendar size={13}/> Payment</span>
                                <span className="text-white font-medium">{paymentTerms}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-400 flex items-center gap-2"><Package size={13}/> Delivery</span>
                                <span className="text-white font-medium">{new Date(deliveryDate).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-400 flex items-center gap-2"><FileText size={13}/> Status</span>
                                <span className="text-blue-400 font-semibold">Draft – Pending</span>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <button onClick={handleSendPO} disabled={isSubmitting}
                        className="w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all"
                        style={{
                            background: isBudgetExceeded && !budgetOverrideApproved
                                ? 'linear-gradient(90deg,#f97316,#ef4444)'
                                : 'linear-gradient(90deg,#22c55e,#16a34a)',
                            boxShadow: isBudgetExceeded && !budgetOverrideApproved
                                ? '0 0 20px rgba(239,68,68,0.3)'
                                : '0 0 20px rgba(34,197,94,0.3)',
                        }}>
                        {isSubmitting
                            ? <><Loader size={20} className="animate-spin"/> Submitting…</>
                            : isBudgetExceeded && !budgetOverrideApproved
                                ? <><AlertTriangle size={20}/> Budget Exceeded – Review</>
                                : <><Send size={20}/> Submit for Approval</>}
                    </button>

                    <button onClick={handleDownloadPDF}
                        className="w-full py-3 rounded-xl border border-white/10 text-gray-300 font-medium hover:bg-white/5 flex items-center justify-center gap-2 transition-colors">
                        <Download size={16}/> Download / Print PDF
                    </button>
                </div>
            </div>

            {/* Budget Exceeded Modal */}
            {showBudgetModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.85)' }}>
                    <div className="glass-card p-8 w-full max-w-md border-2 border-red-500/40">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-red-500/20 rounded-xl"><AlertTriangle size={24} className="text-red-400"/></div>
                            <div>
                                <h3 className="text-xl font-bold text-white">⚠ Budget Exceeded</h3>
                                <p className="text-gray-400 text-sm">{dept} department budget overrun</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl mb-6 text-sm space-y-2" style={{ background: 'rgba(239,68,68,0.1)' }}>
                            <div className="flex justify-between text-gray-300"><span>PO Amount:</span><span className="font-bold text-white">{formatAmount(Math.round(total))}</span></div>
                            <div className="flex justify-between text-gray-300"><span>Available:</span><span className="font-bold text-green-400">{formatAmount(remaining)}</span></div>
                            <div className="flex justify-between border-t border-white/10 pt-2 font-bold"><span className="text-gray-300">Overrun:</span><span className="text-red-400">{formatAmount(Math.abs(Math.round(remainingAfterPO)))}</span></div>
                        </div>
                        <div className="space-y-3">
                            <button onClick={async () => {
                                    setBudgetOverrideApproved(true);
                                    setShowBudgetModal(false);
                                    // Brief tick so state flushes, then submit automatically
                                    setTimeout(() => handleSendPO_override(), 50);
                                }}
                                className="w-full py-3 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 rounded-xl text-orange-400 font-bold flex items-center justify-center gap-2 transition-colors">
                                <TrendingUp size={16}/> Request Budget Override & Submit
                            </button>
                            <button onClick={() => setShowBudgetModal(false)}
                                className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-400 font-medium flex items-center justify-center gap-2">
                                <X size={14}/> Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
