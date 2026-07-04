import React, { useState, useEffect } from 'react';
import { ShoppingCart, Eye, Download, Search, CheckCircle, Clock } from 'lucide-react';
import { StatusBadge } from '../../../src/components/vendor/shared/StatusBadge';
import { LoadingSpinner } from '../../../src/components/vendor/shared/LoadingSpinner';
import { EmptyState } from '../../../src/components/vendor/shared/EmptyState';
import { poAPI } from '../../../src/services/vendorAPIService';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function PODetailModal({ po, onClose, formatAmountFrom }) {
    const total = po.items?.reduce((s, i) => s + (i.total || 0), 0) || po.totalAmount;

    const downloadPDF = () => {
        window.print();
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 9999,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
            <div style={{
                background: '#0f0f13', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px',
                width: '100%', maxWidth: '680px', maxHeight: '85vh', overflowY: 'auto', padding: '28px'
            }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <div>
                        <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: '700', margin: 0 }}>{po.poNumber}</h2>
                        <p style={{ color: '#6a6a6a', fontSize: '13px', margin: '4px 0 0' }}>Issue Date: {new Date(po.date).toLocaleDateString()}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <StatusBadge status={po.status} />
                        <button onClick={downloadPDF} style={{
                            background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)',
                            borderRadius: '8px', color: '#60a5fa', padding: '6px 12px', cursor: 'pointer',
                            fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px'
                        }}><Download size={13} /> PDF</button>
                        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}>
                            <X size={16} style={{ color: '#9a9a9a' }} />
                        </button>
                    </div>
                </div>

                {/* Info Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                    {[
                        ['Delivery Date', new Date(po.deliveryDate).toLocaleDateString()],
                        ['Delivery Status', po.deliveryStatus || '—'],
                        ['Payment Terms', po.terms || '—'],
                        ['Contract Ref', po.contractRef || '—'],
                    ].map(([l, v]) => (
                        <div key={l} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '12px 14px' }}>
                            <div style={{ fontSize: '11px', color: '#6a6a6a', textTransform: 'uppercase', marginBottom: '4px' }}>{l}</div>
                            <div style={{ fontSize: '14px', color: '#e0e0e0', fontWeight: '600' }}>{v}</div>
                        </div>
                    ))}
                </div>

                {/* Items table */}
                <div style={{ marginBottom: '16px' }}>
                    <h3 style={{ color: '#9a9a9a', fontSize: '12px', textTransform: 'uppercase', marginBottom: '10px' }}>Line Items</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                            <tr>
                                {['Item / Description', 'Qty', 'Unit Price', 'Total'].map(h => (
                                    <th key={h} style={{ textAlign: 'left', padding: '7px 10px', color: '#6a6a6a', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {(po.items || []).map((item, i) => (
                                <tr key={i}>
                                    <td style={{ padding: '8px 10px', color: '#e0e0e0' }}>{item.description}</td>
                                    <td style={{ padding: '8px 10px', color: '#ccc' }}>{item.quantity}</td>
                                    <td style={{ padding: '8px 10px', color: '#ccc' }}>{formatAmountFrom(item.unitPrice, po.currency)}</td>
                                    <td style={{ padding: '8px 10px', fontWeight: '700', color: '#10b981' }}>{formatAmountFrom(item.total, po.currency)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                                <td colSpan={3} style={{ padding: '10px 10px', textAlign: 'right', color: '#9a9a9a', fontWeight: '600' }}>Grand Total</td>
                                <td style={{ padding: '10px 10px', fontWeight: '800', color: '#fff', fontSize: '15px' }}>{formatAmountFrom(total, po.currency)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {po.notes && (
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '12px 14px' }}>
                        <span style={{ fontSize: '12px', color: '#9a9a9a' }}>Notes: </span>
                        <span style={{ fontSize: '13px', color: '#c0c0c0' }}>{po.notes}</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export function PurchaseOrdersModule() {
    const { formatAmountFrom } = useCurrency();
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPO, setSelectedPO] = useState(null);
    const [search, setSearch] = useState('');
    const [respondingPO, setRespondingPO] = useState(null);
    const [actionMessage, setActionMessage] = useState('');

    useEffect(() => { fetchPOs(); }, []);

    const fetchPOs = async () => {
        try {
            // Use the real API — backend returns ONLY approved POs for vendor role
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const res = await fetch(`${API_BASE}/pos`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('API error');
            const data = await res.json();
            const rows = data.pos || [];
            const mapped = rows.map(po => ({
                id: po.id,
                poNumber: po.po_number,
                date: po.created_at,
                status: po.status || 'Approved',
                totalAmount: parseFloat(po.total_amount || 0),
                currency: po.currency || 'USD',
                deliveryDate: po.delivery_date,
                deliveryStatus: po.delivery_status || 'Pending',
                items: (Array.isArray(po.items) ? po.items : []).map(i => ({
                    description: i.name,
                    quantity: i.qty,
                    unitPrice: i.price,
                    total: i.qty * i.price,
                })),
                terms: po.payment_terms,
                contractRef: po.contract_reference,
                notes: po.notes || '',
                vendorName: po.vendor_name,
                vendorResponse: po.vendor_response || null,
                vendorResponseNote: po.vendor_response_note || '',
            }));
            setPurchaseOrders(mapped);
        } catch {
            setPurchaseOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const filtered = purchaseOrders.filter(po =>
        !search || po.poNumber?.toLowerCase().includes(search.toLowerCase())
    );

    const handleVendorResponse = async (po, response) => {
        try {
            setRespondingPO(po.id);
            await poAPI.respondToPO(po.id, { response, note: '' });
            await fetchPOs();
            setActionMessage(`PO ${po.poNumber} marked as ${response.replace('_', ' ')}.`);
        } catch (error) {
            setActionMessage(error.message || 'Failed to update PO response');
        } finally {
            setRespondingPO(null);
            setTimeout(() => setActionMessage(''), 2500);
        }
    };

    return (
        <div className="vendor-module">
            {selectedPO && <PODetailModal po={selectedPO} formatAmountFrom={formatAmountFrom} onClose={() => setSelectedPO(null)} />}

            {actionMessage && (
                <div style={{
                    marginBottom: '12px',
                    background: 'rgba(59,130,246,0.12)',
                    border: '1px solid rgba(59,130,246,0.25)',
                    color: '#93c5fd',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    fontSize: '12px',
                    fontWeight: '600'
                }}>
                    {actionMessage}
                </div>
            )}

            <div className="vendor-module-header">
                <div className="vendor-module-title-section">
                    <ShoppingCart size={28} />
                    <div>
                        <h1 className="vendor-module-title">Purchase Orders</h1>
                        <p className="vendor-module-description">Approved orders issued to your company — ready to fulfill</p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={13} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: '#6a6a6a' }} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search PO…"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px', padding: '7px 10px 7px 28px', outline: 'none', width: '180px' }} />
                    </div>
                </div>
            </div>

            {/* KPI Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                <div className="glass-card" style={{ padding: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: '22px', fontWeight: '800', color: '#22c55e' }}>{purchaseOrders.length}</div>
                    <div style={{ fontSize: '11px', color: '#9a9a9a', textTransform: 'uppercase', marginTop: '4px' }}>Approved Orders</div>
                </div>
                <div className="glass-card" style={{ padding: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: '22px', fontWeight: '800', color: '#60a5fa' }}>
                        {formatAmountFrom(purchaseOrders.reduce((s, p) => s + (p.totalAmount || 0), 0), purchaseOrders[0]?.currency || 'USD', { compact: true })}
                    </div>
                    <div style={{ fontSize: '11px', color: '#9a9a9a', textTransform: 'uppercase', marginTop: '4px' }}>Total Value</div>
                </div>
                <div className="glass-card" style={{ padding: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: '22px', fontWeight: '800', color: '#f59e0b' }}>
                        {purchaseOrders.filter(p => (p.deliveryStatus || 'Pending').toLowerCase() !== 'delivered').length}
                    </div>
                    <div style={{ fontSize: '11px', color: '#9a9a9a', textTransform: 'uppercase', marginTop: '4px' }}>Pending Delivery</div>
                </div>
            </div>

            <div className="vendor-module-content">
                {loading ? <LoadingSpinner /> :
                    filtered.length === 0 ? (
                        <EmptyState icon={ShoppingCart}
                            title="No Approved Orders"
                            description="Approved purchase orders issued to your company will appear here" />
                    ) : (
                        <table className="vendor-table">
                            <thead><tr>
                                <th>PO Number</th><th>Issue Date</th><th>Total Amount</th>
                                <th>Delivery Date</th><th>Delivery Status</th><th>Vendor Response</th><th>Actions</th>
                            </tr></thead>
                            <tbody>
                                {filtered.map(po => {
                                    const ds = (po.deliveryStatus || 'Pending').toLowerCase();
                                    const dsColor = ds === 'delivered' ? '#10b981' : ds === 'shipped' ? '#f59e0b' : ds === 'confirmed' ? '#60a5fa' : '#9a9a9a';
                                    const DsIcon = ds === 'delivered' ? CheckCircle : ds === 'shipped' ? Truck : Clock;
                                    return (
                                    <tr key={po.id}>
                                        <td style={{ fontWeight: '600', color: '#60a5fa' }}>{po.poNumber}</td>
                                        <td>{po.date ? new Date(po.date).toLocaleDateString() : '—'}</td>
                                        <td style={{ fontWeight: '600' }}>{formatAmountFrom(po.totalAmount, po.currency)}</td>
                                        <td>{po.deliveryDate ? new Date(po.deliveryDate).toLocaleDateString() : '—'}</td>
                                        <td>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                background: `${dsColor}15`, color: dsColor, border: `1px solid ${dsColor}30`,
                                                borderRadius: '20px', padding: '4px 12px', fontSize: '12px', fontWeight: '600'
                                            }}>
                                                <DsIcon size={12} />
                                                {po.deliveryStatus || 'Pending'}
                                            </span>
                                        </td>
                                        <td>
                                            {po.vendorResponse ? (
                                                <span style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                    background: 'rgba(59,130,246,0.12)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.25)',
                                                    borderRadius: '20px', padding: '4px 10px', fontSize: '11px', fontWeight: '700', textTransform: 'capitalize'
                                                }}>
                                                    {po.vendorResponse.replace('_', ' ')}
                                                </span>
                                            ) : <span style={{ color: '#6a6a6a', fontSize: '12px' }}>Not responded</span>}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                <button
                                                    onClick={() => setSelectedPO(po)}
                                                    title="View Details"
                                                    style={{
                                                        background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)',
                                                        color: '#60a5fa', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer',
                                                        fontSize: '11px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px'
                                                    }}
                                                ><Eye size={12} /> View</button>
                                                <button
                                                    onClick={() => setSelectedPO(po)}
                                                    title="Print"
                                                    style={{
                                                        background: 'rgba(14,165,233,0.15)', border: '1px solid rgba(14,165,233,0.3)',
                                                        color: '#38bdf8', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer',
                                                        fontSize: '11px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px'
                                                    }}
                                                ><Download size={12} /> Print</button>
                                                <button
                                                    onClick={() => handleVendorResponse(po, 'completed')}
                                                    title="Mark Done"
                                                    disabled={respondingPO === po.id || po.vendorResponse === 'completed'}
                                                    style={{
                                                        background: 'rgba(16,185,129,0.18)', border: '1px solid rgba(16,185,129,0.35)',
                                                        color: '#34d399', borderRadius: '8px', padding: '5px 8px',
                                                        cursor: (respondingPO === po.id || po.vendorResponse === 'completed') ? 'not-allowed' : 'pointer',
                                                        opacity: (respondingPO === po.id || po.vendorResponse === 'completed') ? 0.55 : 1,
                                                        fontSize: '11px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px'
                                                    }}
                                                >
                                                    <CheckCircle size={12} /> Done
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )
                }
            </div>
        </div>
    );
}

export default PurchaseOrdersModule;
