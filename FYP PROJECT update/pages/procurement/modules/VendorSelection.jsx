import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, CheckCircle, AlertTriangle, FileText,
    ShieldCheck, DollarSign, Truck, Sparkles,
    TrendingUp, Clock, Star, Package,
} from 'lucide-react';
import { useCurrency } from '../../../src/context/CurrencyContext';

export default function VendorSelection() {
    const { formatAmountFrom } = useCurrency();
    const { rfqId, vendorId } = useParams();
    const navigate = useNavigate();

    // ── Pull real data stored by VendorComparison ─────────────────────────────
    const [vendorData, setVendorData] = useState(null);
    useEffect(() => {
        const raw = sessionStorage.getItem('procure_selected_vendor');
        if (raw) { try { setVendorData(JSON.parse(raw)); } catch (_) {} }
    }, []);

    const vendorName = vendorData?.vendorName
        || (vendorId ? vendorId.replace(/-/g, ' ').toUpperCase() : 'Unknown Vendor');
    const m = vendorData?.metrics || {};

    const score    = vendorData?.aiScore ? Math.round(Math.min(100, vendorData.aiScore)) : (m.quality ?? 88);
    const price    = m.price    ?? 120;
    const delivery = m.delivery ?? 3;
    const onTime   = m.onTime   ?? 90;
    const risk     = m.risk     ?? 20;
    const compliance  = m.contractCompliance ?? 100;
    const totalSpend  = m.totalSpend ?? 0;

    const riskLabel = risk < 25 ? 'Low Risk' : risk < 55 ? 'Medium Risk' : 'High Risk';
    const riskColor = risk < 25 ? '#10b981'  : risk < 55 ? '#f59e0b'    : '#ef4444';

    const aiJustification = vendorData?.aiReasoning
        || `${vendorName} is recommended based on weighted scoring across price, delivery speed, quality, compliance, and risk for RFQ ${rfqId}.`;

    // ── Form state ─────────────────────────────────────────────────────────────
    const [justification, setJustification]   = useState('');
    const [risksAcknowledged, setRisksAcknowledged] = useState({
        price: false, delivery: false, compliance: false,
    });

    const isValid = justification.trim().length >= 20
        && Object.values(risksAcknowledged).every(Boolean);

    const handleConfirm = () => {
        sessionStorage.setItem('procure_po_context', JSON.stringify({
            vendorName, vendorId, rfqId, metrics: m, justification,
            aiReasoning: aiJustification, aiScore: score,
        }));
        navigate(`/procurement/po/create?rfqId=${rfqId}&vendor=${encodeURIComponent(vendorId)}`);
    };

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-3xl font-bold text-white">Vendor Selection Confirmation</h1>
                    <p className="text-gray-400">Confirm your vendor choice and provide business justification.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ── Left ────────────────────────────────────────────────── */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Vendor Summary */}
                    <div className="glass-card p-6 border border-emerald-500/30" style={{ background: 'rgba(16,185,129,0.04)' }}>
                        <div className="flex justify-between items-start mb-5">
                            <div>
                                <div className="text-xs text-emerald-400 font-bold uppercase tracking-widest mb-1">Selected Vendor</div>
                                <h2 className="text-2xl font-bold text-white">{vendorName}</h2>
                            </div>
                            <div className="flex gap-2 flex-wrap justify-end">
                                <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30">Score: {score}/100</span>
                                <span className="px-3 py-1 rounded-full text-xs font-bold border"
                                    style={{ background: `${riskColor}22`, color: riskColor, borderColor: `${riskColor}55` }}>{riskLabel}</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                                { icon: DollarSign, label: 'Price Index',  val: String(price),        color: '#3b82f6' },
                                { icon: Truck,      label: 'Delivery',     val: `${delivery} days`,   color: '#8b5cf6' },
                                { icon: Clock,      label: 'On-Time',      val: `${onTime}%`,         color: '#10b981' },
                                { icon: ShieldCheck,label: 'Compliance',   val: `${compliance}%`,     color: '#f59e0b' },
                            ].map(({ icon: Icon, label, val, color }) => (
                                <div key={label} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                                    <Icon size={18} style={{ color }} className="mx-auto mb-1" />
                                    <div className="text-xs text-gray-400 mb-1">{label}</div>
                                    <div className="text-lg font-bold text-white">{val}</div>
                                </div>
                            ))}
                        </div>
                        {totalSpend > 0 && (
                            <div className="mt-3 flex items-center justify-between text-sm px-1">
                                <span className="text-gray-400 flex items-center gap-1"><TrendingUp size={13}/> Historical Spend</span>
                                <span className="font-semibold text-white">{formatAmountFrom(totalSpend, 'USD', { compact: true })}</span>
                            </div>
                        )}
                    </div>

                    {/* AI Justification */}
                    <div className="glass-card p-5 border border-blue-500/30"
                        style={{ background: 'linear-gradient(135deg,rgba(37,99,235,0.12),rgba(99,102,241,0.12))' }}>
                        <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                            <Sparkles size={18} className="text-blue-400" /> AI Recommendation Logic
                        </h3>
                        <p className="text-sm text-blue-100 leading-relaxed">{aiJustification}</p>
                    </div>

                    {/* Justification textarea */}
                    <div className="glass-card p-6">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <FileText size={18} className="text-gray-400" /> Decision Justification
                            <span className="text-xs font-normal text-gray-500">(Audit Trail)</span>
                        </h3>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Reason for Selecting {vendorName} <span className="text-red-400">*</span>
                        </label>
                        <textarea
                            value={justification}
                            onChange={e => setJustification(e.target.value)}
                            rows={4}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none text-sm"
                            placeholder="Explain why this vendor was chosen (e.g., best delivery time, comprehensive warranty, past performance, lowest risk score)..."
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Stored for compliance & audit reviews</span>
                            <span className={justification.length >= 20 ? 'text-emerald-400' : ''}>{justification.length} chars (min 20)</span>
                        </div>
                    </div>
                </div>

                {/* ── Right ───────────────────────────────────────────────── */}
                <div className="space-y-5">
                    {/* Scorecard */}
                    <div className="glass-card p-5">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Star size={13} /> Vendor Scorecard
                        </h3>
                        <div className="space-y-3">
                            {[
                                { label: 'Quality Score',        val: m.quality ?? 88,          fmt: v => `${v}/100`,  color: '#10b981' },
                                { label: 'On-Time Delivery',     val: onTime,                   fmt: v => `${v}%`,     color: '#3b82f6' },
                                { label: 'Invoice Accuracy',     val: m.invoiceAccuracy ?? 95,  fmt: v => `${v}%`,     color: '#8b5cf6' },
                                { label: 'Contract Compliance',  val: compliance,               fmt: v => `${v}%`,     color: '#f59e0b' },
                                { label: 'Risk (lower=better)',  val: 100 - risk,               fmt: () => `${risk}/100`, color: riskColor },
                            ].map(({ label, val, fmt, color }) => (
                                <div key={label}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="text-gray-400">{label}</span>
                                        <span className="font-semibold" style={{ color }}>{fmt(val)}</span>
                                    </div>
                                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                                        <div className="h-full rounded-full" style={{ width: `${Math.min(100, ((val) / 100) * 100)}%`, background: color }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Risk Acknowledgement */}
                    <div className="glass-card p-5 border border-yellow-500/20" style={{ background: 'rgba(245,158,11,0.04)' }}>
                        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                            <AlertTriangle size={18} className="text-yellow-400" /> Risk Acknowledgement
                        </h3>
                        <div className="space-y-3">
                            {[
                                { key: 'price',      text: 'I confirm the price is within the approved budget variance.' },
                                { key: 'delivery',   text: 'I acknowledge the delivery timeline aligns with project milestones.' },
                                { key: 'compliance', text: "I have verified the vendor's compliance certificates." },
                            ].map(({ key, text }) => (
                                <label key={key} className="flex items-start gap-3 cursor-pointer group">
                                    <div className="mt-0.5 relative flex-shrink-0">
                                        <input type="checkbox" checked={risksAcknowledged[key]}
                                            onChange={e => setRisksAcknowledged(prev => ({ ...prev, [key]: e.target.checked }))}
                                            className="appearance-none w-5 h-5 rounded border border-gray-500 checked:bg-blue-500 checked:border-blue-500 transition-colors" />
                                        {risksAcknowledged[key] && <CheckCircle size={14} className="absolute top-[3px] left-[3px] text-white pointer-events-none" />}
                                    </div>
                                    <span className="text-sm text-gray-300 group-hover:text-white transition-colors leading-snug">{text}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* CTA */}
                    <button onClick={handleConfirm} disabled={!isValid}
                        className="w-full py-4 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                        style={{
                            background: isValid ? 'linear-gradient(90deg,#2563eb,#4f46e5)' : 'rgba(255,255,255,0.07)',
                            boxShadow: isValid ? '0 0 24px rgba(37,99,235,0.35)' : 'none',
                        }}>
                        <Package size={18} /> Confirm &amp; Generate PO
                    </button>
                    {!isValid && (
                        <p className="text-xs text-center text-gray-500">
                            {justification.trim().length < 20
                                ? `Add ${20 - justification.trim().length} more characters to the justification`
                                : 'Check all 3 risk acknowledgements to proceed'}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

