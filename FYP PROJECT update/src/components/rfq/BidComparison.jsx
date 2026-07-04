import React, { useState, useEffect } from 'react';
import { Star, TrendingDown, Clock, DollarSign, AlertTriangle, Loader, ChevronDown, ChevronUp, FileText, Download } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_ROOT = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const BidComparison = ({ rfq, onAward, onReject }) => {
    const [selectedBid, setSelectedBid] = useState(null);
    const [bids, setBids] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedBid, setExpandedBid] = useState(null);

    // Fetch bids for this RFQ from backend
    useEffect(() => {
        if (rfq && rfq.id) {
            fetchBids();
        }
    }, [rfq]);

    const fetchBids = async () => {
        try {
            setLoading(true);
            setError(null);
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            
            if (!token) {
                setError('Authentication required');
                setLoading(false);
                return;
            }

            console.log(`📊 Fetching bids for RFQ #${rfq.id}`);
            const response = await fetch(`${API_BASE}/bids/rfq/${rfq.id}/evaluate`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            console.log('📨 Response status:', response.status);
            
            // Handle 404 - No bids yet
            if (response.status === 404) {
                console.log('ℹ️ No bids found for this RFQ yet');
                setBids([]);
                setLoading(false);
                return;
            }
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                console.error('❌ Backend error:', errorData);
                throw new Error(errorData.error || `Failed to fetch bids (${response.status})`);
            }

            const data = await response.json();
            console.log('✅ Fetched bids:', data);
            
            // Transform backend data to component format
            const transformedBids = data.bids?.map((bid, index) => ({
                id: bid.id,
                vendor: bid.company_name || `Vendor #${bid.vendor_id}`,
                vendorId: bid.vendor_id,
                quote: parseFloat(bid.total_amount) || 0,
                delivery: bid.delivery_time || 0,
                risk: bid.performance_score >= 0.9 ? 'Very Low' : 
                      bid.performance_score >= 0.75 ? 'Low' : 
                      bid.performance_score >= 0.5 ? 'Medium' : 'High',
                score: Math.round(parseFloat(bid.score || 0) * 100), // Convert 0-1 to 0-100
                recommended: index === 0, // First bid (highest score) is recommended
                items: typeof bid.items === 'string' ? JSON.parse(bid.items) : (bid.items || []),
                paymentTerms: bid.payment_terms,
                notes: bid.notes,
                attachments: typeof bid.attachments === 'string' ? JSON.parse(bid.attachments) : (bid.attachments || []),
                submittedAt: bid.submitted_at,
                performanceScore: bid.performance_score || 0,
                rank: index + 1
            })) || [];

            setBids(transformedBids);
            setLoading(false);
        } catch (err) {
            console.error('❌ Error fetching bids:', err);
            setError(err.message);
            setLoading(false);
        }
    };

    const getRiskColor = (risk) => {
        switch (risk) {
            case 'Very Low': return 'text-emerald-400 bg-emerald-500/10';
            case 'Low': return 'text-blue-400 bg-blue-500/10';
            case 'Medium': return 'text-amber-400 bg-amber-500/10';
            case 'High': return 'text-red-400 bg-red-500/10';
            default: return 'text-gray-400 bg-gray-500/10';
        }
    };

    return (
        <div className="glass-card">
            <h3 className="card-title mb-6">Bid Comparison - {rfq?.title || 'RFQ'}</h3>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
                    <Loader size={48} className="animate-spin mx-auto mb-4" style={{ color: '#3b82f6' }} />
                    <p>Loading bids...</p>
                </div>
            ) : error ? (
                <div style={{ 
                    padding: '32px', 
                    textAlign: 'center', 
                    background: 'rgba(239, 68, 68, 0.1)', 
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '12px'
                }}>
                    <AlertTriangle size={48} className="mx-auto mb-4" style={{ color: '#ef4444' }} />
                    <h3 style={{ color: '#ef4444', fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
                        Failed to Load Bids
                    </h3>
                    <p style={{ color: '#9ca3af' }}>{error}</p>
                </div>
            ) : bids.length === 0 ? (
                <div style={{ 
                    padding: '60px', 
                    textAlign: 'center', 
                    background: 'rgba(59, 130, 246, 0.05)', 
                    border: '1px dashed rgba(59, 130, 246, 0.3)',
                    borderRadius: '12px'
                }}>
                    <AlertTriangle size={48} className="mx-auto mb-4" style={{ color: '#3b82f6' }} />
                    <h3 style={{ color: '#ffffff', fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
                        No Bids Submitted Yet
                    </h3>
                    <p style={{ color: '#9ca3af' }}>
                        Waiting for vendors to submit their quotations for this RFQ.
                    </p>
                </div>
            ) : (
                <>
            <div className="overflow-x-auto">'
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/10">
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Vendor</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Quote</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Delivery Time</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Risk Score</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">AI Score</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {bids.map((bid, i) => (
                            <React.Fragment key={i}>
                            <tr
                                className={`transition-all ${bid.recommended ? 'bg-blue-600/10' : 'hover:bg-white/5'} ${selectedBid === bid.vendor ? 'ring-2 ring-blue-500' : ''}`}
                                style={{ animationDelay: `${i * 0.1}s` }}
                            >
                                <td className="py-4 px-4">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setExpandedBid(expandedBid === bid.id ? null : bid.id)}
                                            style={{
                                                padding: '6px',
                                                background: 'rgba(59, 130, 246, 0.1)',
                                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                                borderRadius: '6px',
                                                color: '#3b82f6',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center'
                                            }}
                                        >
                                            {expandedBid === bid.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </button>
                                        <span className="font-bold text-white">{bid.vendor}</span>
                                        {bid.recommended && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-bold">
                                                <Star size={12} fill="currentColor" /> Best Value
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="py-4 px-4">
                                    <span className="font-mono text-white font-bold">Rs. {bid.quote.toLocaleString('en-PK')}</span>
                                </td>
                                <td className="py-4 px-4">
                                    <span className="text-gray-300">{bid.delivery} Days</span>
                                </td>
                                <td className="py-4 px-4">
                                    <span className={`inline-flex px-2 py-1 rounded-lg text-xs font-bold ${getRiskColor(bid.risk)}`}>
                                        {bid.risk}
                                    </span>
                                </td>
                                <td className="py-4 px-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-1000 ${bid.score >= 90 ? 'bg-emerald-500' : bid.score >= 80 ? 'bg-blue-500' : 'bg-amber-500'}`}
                                                style={{ width: `${bid.score}%`, animationDelay: `${i * 0.2}s` }}
                                            />
                                        </div>
                                        <span className="text-white font-bold text-sm">{bid.score}</span>
                                    </div>
                                </td>
                                <td className="py-4 px-4">
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            onClick={() => {
                                                setSelectedBid(bid.vendor);
                                                onAward(bid);
                                            }}
                                            style={{
                                                padding: '8px 16px',
                                                borderRadius: '8px',
                                                background: 'linear-gradient(135deg, #10b981, #059669)',
                                                border: 'none',
                                                color: '#ffffff',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease',
                                                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.transform = 'translateY(-2px)';
                                                e.currentTarget.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = 'translateY(0)';
                                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                                            }}
                                        >
                                            ✓ Award
                                        </button>
                                        <button
                                            onClick={() => {
                                                setSelectedBid(bid.vendor);
                                                onReject(bid);
                                            }}
                                            style={{
                                                padding: '8px 16px',
                                                borderRadius: '8px',
                                                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                                                border: 'none',
                                                color: '#ffffff',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease',
                                                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.transform = 'translateY(-2px)';
                                                e.currentTarget.style.boxShadow = '0 6px 16px rgba(239, 68, 68, 0.4)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = 'translateY(0)';
                                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                                            }}
                                        >
                                            ✕ Reject
                                        </button>
                                    </div>
                                </td>
                            </tr>
                            
                            {/* Expanded Details Row */}
                            {expandedBid === bid.id && (
                                <tr>
                                    <td colSpan="6" style={{ padding: 0 }}>
                                        <div style={{
                                            padding: '24px',
                                            background: 'rgba(59, 130, 246, 0.05)',
                                            borderTop: '1px solid rgba(59, 130, 246, 0.2)',
                                            borderBottom: '1px solid rgba(59, 130, 246, 0.2)'
                                        }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                                {/* Left Column - Items */}
                                                <div>
                                                    <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <FileText size={18} style={{ color: '#3b82f6' }} />
                                                        Quoted Items
                                                    </h4>
                                                    {bid.items && bid.items.length > 0 ? (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                            {bid.items.map((item, idx) => (
                                                                <div key={idx} style={{
                                                                    padding: '16px',
                                                                    background: 'rgba(255, 255, 255, 0.05)',
                                                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                                                    borderRadius: '10px'
                                                                }}>
                                                                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                                                                        {item.itemName}
                                                                    </p>
                                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', fontSize: '13px' }}>
                                                                        <div>
                                                                            <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Quantity: </span>
                                                                            <span style={{ color: '#ffffff', fontWeight: '600' }}>{item.availableQty} units</span>
                                                                        </div>
                                                                        <div>
                                                                            <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Unit Price: </span>
                                                                            <span style={{ color: '#10b981', fontWeight: '600' }}>Rs. {parseFloat(item.unitPrice).toLocaleString('en-PK')}</span>
                                                                        </div>
                                                                        <div>
                                                                            <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Delivery: </span>
                                                                            <span style={{ color: '#ffffff', fontWeight: '600' }}>{item.deliveryDays} days</span>
                                                                        </div>
                                                                        <div>
                                                                            <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Tax: </span>
                                                                            <span style={{ color: '#ffffff', fontWeight: '600' }}>{item.taxPercent}%</span>
                                                                        </div>
                                                                        {item.additionalFees && parseFloat(item.additionalFees) > 0 && (
                                                                            <div>
                                                                                <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Additional Fees: </span>
                                                                                <span style={{ color: '#ffffff', fontWeight: '600' }}>Rs. {parseFloat(item.additionalFees).toLocaleString('en-PK')}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    {item.notes && (
                                                                        <p style={{ marginTop: '8px', fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)', fontStyle: 'italic' }}>
                                                                            Note: {item.notes}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '13px' }}>No items details available</p>
                                                    )}
                                                </div>

                                                {/* Right Column - Payment & Attachments */}
                                                <div>
                                                    {/* Payment Terms */}
                                                    <div style={{ marginBottom: '24px' }}>
                                                        <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff', marginBottom: '12px' }}>
                                                            Payment Terms
                                                        </h4>
                                                        <p style={{
                                                            padding: '12px 16px',
                                                            background: 'rgba(255, 255, 255, 0.05)',
                                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                                            borderRadius: '8px',
                                                            color: '#ffffff',
                                                            fontSize: '14px',
                                                            fontWeight: '600'
                                                        }}>
                                                            {bid.paymentTerms === 'cod' ? 'Cash on Delivery' :
                                                             bid.paymentTerms === 'net-30' ? 'Net 30 days' :
                                                             bid.paymentTerms === 'net-60' ? 'Net 60 days' :
                                                             bid.paymentTerms === 'advance' ? 'Advance Payment' :
                                                             bid.paymentTerms || 'Not specified'}
                                                        </p>
                                                    </div>

                                                    {/* Attachments */}
                                                    {bid.attachments && bid.attachments.length > 0 && (
                                                        <div>
                                                            <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                <FileText size={18} style={{ color: '#3b82f6' }} />
                                                                Attachments ({bid.attachments.length})
                                                            </h4>
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                                {bid.attachments.map((file, idx) => (
                                                                    <div key={idx} style={{
                                                                        padding: '12px 16px',
                                                                        background: 'rgba(255, 255, 255, 0.05)',
                                                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                                                        borderRadius: '8px',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'space-between'
                                                                    }}>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                                                            <FileText size={20} style={{ color: '#3b82f6' }} />
                                                                            <div>
                                                                                <p style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff', margin: 0 }}>
                                                                                    {file.filename}
                                                                                </p>
                                                                                <p style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                                                                                    {(file.filesize / 1024 / 1024).toFixed(2)} MB
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                        <button
                                                                            onClick={() => window.open(`${API_ROOT}/${file.filepath}`, '_blank')}
                                                                            style={{
                                                                                padding: '6px 12px',
                                                                                background: 'rgba(59, 130, 246, 0.2)',
                                                                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                                                                borderRadius: '6px',
                                                                                color: '#3b82f6',
                                                                                cursor: 'pointer',
                                                                                fontSize: '12px',
                                                                                fontWeight: '600',
                                                                                display: 'flex',
                                                                                alignItems: 'center',
                                                                                gap: '4px'
                                                                            }}
                                                                        >
                                                                            <Download size={14} /> Download
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Overall Notes */}
                                                    {bid.notes && (
                                                        <div style={{ marginTop: '24px' }}>
                                                            <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff', marginBottom: '12px' }}>
                                                                Vendor Notes
                                                            </h4>
                                                            <p style={{
                                                                padding: '12px 16px',
                                                                background: 'rgba(255, 255, 255, 0.05)',
                                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                                borderRadius: '8px',
                                                                color: 'rgba(255, 255, 255, 0.8)',
                                                                fontSize: '13px',
                                                                lineHeight: '1.6'
                                                            }}>
                                                                {bid.notes}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* AI Insight */}
            {bids.length > 0 && bids[0].recommended && (
                <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20">
                    <div className="flex items-start gap-3">
                        <Star size={18} className="text-blue-400 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-1">AI Recommendation</h4>
                            <p className="text-sm text-gray-300">
                                <strong className="text-white">{bids[0].vendor}</strong> offers the best overall value with competitive pricing (Rs. {bids[0].quote.toLocaleString('en-PK')}),
                                delivery time ({bids[0].delivery} days), and {bids[0].risk.toLowerCase()} risk profile.
                                {bids[0].notes && (
                                    <span className="block mt-2 text-gray-400 italic">
                                        Vendor Notes: {bids[0].notes}
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>
                </div>
            )}
            </>
            )}
        </div>
    );
};

export default BidComparison;
