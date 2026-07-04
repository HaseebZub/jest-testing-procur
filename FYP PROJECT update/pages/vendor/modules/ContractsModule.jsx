import React, { useState, useEffect } from 'react';
import { FileCheck, Eye, X, Download, AlertTriangle, Search } from 'lucide-react';
import { StatusBadge } from '../../../src/components/vendor/shared/StatusBadge';
import { LoadingSpinner } from '../../../src/components/vendor/shared/LoadingSpinner';
import { EmptyState } from '../../../src/components/vendor/shared/EmptyState';
import { contractAPI } from '../../../src/services/vendorAPIService';
import { useCurrency } from '../../../src/context/CurrencyContext';

const MOCK_CONTRACTS = [];

function daysUntil(dateStr) {
    if (!dateStr) return Infinity;
    const diff = new Date(dateStr) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function ContractCard({ contract, onView, formatAmountFrom }) {
    const remaining = daysUntil(contract.endDate);
    const isExpiringSoon = remaining > 0 && remaining <= 30;
    const isExpired = remaining <= 0;

    return (
        <div className="glass-card" style={{ padding: '22px', position: 'relative', overflow: 'hidden' }}>
            {/* Expiry ribbon */}
            {isExpiringSoon && (
                <div style={{
                    position: 'absolute', top: '14px', right: '14px',
                    background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)',
                    borderRadius: '20px', padding: '3px 10px', fontSize: '11px', color: '#f59e0b', fontWeight: '700',
                    display: 'flex', alignItems: 'center', gap: '4px'
                }}>
                    <AlertTriangle size={11} /> Expires in {remaining}d
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                <div style={{ flex: 1, paddingRight: isExpiringSoon ? '120px' : '0' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#fff', margin: '0 0 4px' }}>{contract.title}</h3>
                    <p style={{ fontSize: '12px', color: '#6a6a6a', margin: 0, fontFamily: 'monospace' }}>{contract.contractNumber}</p>
                </div>
                <StatusBadge status={isExpired ? 'Expired' : contract.status} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                {[
                    ['Duration', `${new Date(contract.startDate).toLocaleDateString()} – ${new Date(contract.endDate).toLocaleDateString()}`],
                    ['Value', formatAmountFrom(contract.value, contract.currency)],
                    ['Payment Terms', contract.paymentTerms],
                    ['SLA Metrics', contract.slaMetrics]
                ].map(([l, v]) => (
                    <div key={l} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '10px 12px' }}>
                        <div style={{ fontSize: '10px', color: '#6a6a6a', textTransform: 'uppercase', marginBottom: '3px' }}>{l}</div>
                        <div style={{ fontSize: '13px', color: '#e0e0e0' }}>{v}</div>
                    </div>
                ))}
            </div>

            {contract.penaltyClause && (
                <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px', fontSize: '12px', color: '#fca5a5' }}>
                    ⚠ <b>Penalty Clause:</b> {contract.penaltyClause}
                </div>
            )}

            {contract.deliverables && (
                <div style={{ background: 'rgba(59,130,246,0.06)', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px', fontSize: '12px', color: '#93c5fd' }}>
                    📦 <b>Deliverables:</b> {contract.deliverables}
                </div>
            )}

            <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => onView(contract)} style={{
                    flex: 1, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)',
                    borderRadius: '8px', color: '#60a5fa', padding: '8px', cursor: 'pointer',
                    fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                }}><Eye size={14} /> View Details</button>
                <button onClick={async () => {
                    if (contract.pdfUrl) { window.open(contract.pdfUrl, '_blank'); return; }
                    try {
                        const res = await contractAPI.getContractPDF(contract.id);
                        if (!res.ok) throw new Error();
                        const blob = await res.blob();
                        const url = URL.createObjectURL(blob);
                        window.open(url, '_blank');
                    } catch { alert('Contract PDF not yet available.'); }
                }} style={{
                    background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
                    borderRadius: '8px', color: '#34d399', padding: '8px 14px', cursor: 'pointer',
                    fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px'
                }}><Download size={14} /> PDF</button>
            </div>
        </div>
    );
}

function ContractDetailModal({ contract, onClose, formatAmountFrom }) {
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: '#0f0f13', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', width: '100%', maxWidth: '660px', maxHeight: '85vh', overflowY: 'auto', padding: '28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                    <div>
                        <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: '700', margin: 0 }}>{contract.title}</h2>
                        <p style={{ color: '#6a6a6a', fontSize: '13px', margin: '4px 0 0', fontFamily: 'monospace' }}>{contract.contractNumber}</p>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}>
                        <X size={16} style={{ color: '#9a9a9a' }} />
                    </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                    {[
                        ['Status', <StatusBadge status={contract.status} />],
                        ['Contract Value', formatAmountFrom(contract.value, contract.currency)],
                        ['Start Date', new Date(contract.startDate).toLocaleDateString()],
                        ['End Date', new Date(contract.endDate).toLocaleDateString()],
                        ['Payment Terms', contract.paymentTerms],
                        ['SLA', contract.slaMetrics],
                        ['Renewal Terms', contract.renewalTerms]
                    ].map(([l, v]) => (
                        <div key={l} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '10px 12px' }}>
                            <div style={{ fontSize: '10px', color: '#6a6a6a', textTransform: 'uppercase', marginBottom: '4px' }}>{l}</div>
                            <div style={{ fontSize: '13px', color: '#e0e0e0' }}>{v}</div>
                        </div>
                    ))}
                </div>
                {contract.penaltyClause && <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '8px', padding: '12px 14px', marginBottom: '10px' }}>
                    <b style={{ color: '#ef4444', fontSize: '12px' }}>Penalty Clause</b>
                    <p style={{ color: '#fca5a5', fontSize: '13px', margin: '4px 0 0' }}>{contract.penaltyClause}</p>
                </div>}
                {contract.deliverables && <div style={{ background: 'rgba(59,130,246,0.06)', borderRadius: '8px', padding: '12px 14px' }}>
                    <b style={{ color: '#60a5fa', fontSize: '12px' }}>Deliverables</b>
                    <p style={{ color: '#93c5fd', fontSize: '13px', margin: '4px 0 0' }}>{contract.deliverables}</p>
                </div>}
            </div>
        </div>
    );
}

export function ContractsModule() {
    const { formatAmountFrom } = useCurrency();
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedContract, setSelectedContract] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => { fetchContracts(); }, []);

    const fetchContracts = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await contractAPI.getMyContracts();
            const rows = Array.isArray(data) ? data : data.contracts || [];
            const mapped = rows.map(c => ({
                id: c.id || c._id,
                title: c.title || c.name || `Contract #${c.id}`,
                contractNumber: c.contract_number || c.contractNumber || `CON-${c.id}`,
                startDate: c.start_date || c.startDate || c.created_at,
                endDate: c.end_date || c.endDate,
                status: c.status || 'Active',
                value: parseFloat(c.value || c.total_value || c.amount || 0),
                currency: c.currency || 'PKR',
                renewalTerms: c.renewal_terms || c.renewalTerms || 'Contact procurement for renewal details',
                slaMetrics: c.sla_metrics || c.slaMetrics || '—',
                penaltyClause: c.penalty_clause || c.penaltyClause || '',
                deliverables: c.deliverables || c.description || '',
                paymentTerms: c.payment_terms || c.paymentTerms || 'Net 30 days',
                pdfUrl: c.pdf_url || c.pdfUrl || null,
                vendorName: c.vendor_name || c.vendorName || ''
            }));
            setContracts(mapped);
        } catch (e) {
            console.error('Failed to load contracts:', e);
            setError('Could not load contracts.');
            setContracts([]);
        } finally {
            setLoading(false);
        }
    };

    const filtered = contracts.filter(c =>
        !search || c.title?.toLowerCase().includes(search.toLowerCase()) || c.contractNumber?.toLowerCase().includes(search.toLowerCase())
    );

    const expiringSoon = contracts.filter(c => { const d = daysUntil(c.endDate); return d > 0 && d <= 30; }).length;

    return (
        <div className="vendor-module">
            {selectedContract && <ContractDetailModal contract={selectedContract} formatAmountFrom={formatAmountFrom} onClose={() => setSelectedContract(null)} />}

            <div className="vendor-module-header">
                <div className="vendor-module-title-section">
                    <FileCheck size={28} />
                    <div>
                        <h1 className="vendor-module-title">Contracts</h1>
                        <p className="vendor-module-description">Active contracts, SLAs, penalty clauses, and deliverables</p>
                    </div>
                </div>
                <div style={{ position: 'relative' }}>
                    <Search size={13} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: '#6a6a6a' }} />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search contracts…"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px', padding: '7px 10px 7px 28px', outline: 'none', width: '200px' }} />
                </div>
            </div>

            {expiringSoon > 0 && (
                <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <AlertTriangle size={16} style={{ color: '#f59e0b' }} />
                    <span style={{ color: '#fde68a', fontSize: '13px' }}>
                        <b>{expiringSoon}</b> contract{expiringSoon > 1 ? 's' : ''} expiring within 30 days. Contact procurement to initiate renewal.
                    </span>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                {[
                    ['Total', contracts.length, '#3b82f6'],
                    ['Active', contracts.filter(c => c.status === 'Active').length, '#10b981'],
                    ['Expiring Soon', expiringSoon, '#f59e0b'],
                    ['Expired', contracts.filter(c => daysUntil(c.endDate) <= 0).length, '#ef4444'],
                ].map(([l, v, c]) => (
                    <div key={l} className="glass-card" style={{ padding: '14px', textAlign: 'center' }}>
                        <div style={{ fontSize: '22px', fontWeight: '800', color: c }}>{v}</div>
                        <div style={{ fontSize: '11px', color: '#9a9a9a', textTransform: 'uppercase', marginTop: '4px' }}>{l}</div>
                    </div>
                ))}
            </div>

            <div className="vendor-module-content">
                {loading ? <LoadingSpinner /> :
                    filtered.length === 0 ? <EmptyState icon={FileCheck} title="No Contracts" description="No contracts found" /> :
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '16px' }}>
                            {filtered.map(c => <ContractCard key={c.id} contract={c} formatAmountFrom={formatAmountFrom} onView={setSelectedContract} />)}
                        </div>
                }
            </div>
        </div>
    );
}

export default ContractsModule;
