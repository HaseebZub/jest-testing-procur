import React from 'react';
import { FileText, Clock, CheckCircle, Users } from 'lucide-react';

const RFQHistory = ({ rfqList = [], onRFQClick }) => {
    const getStatusConfig = (status) => {
        const statusLower = (status || 'open').toLowerCase();
        switch (statusLower) {
            case 'awarded':
                return { label: 'Awarded', icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
            case 'bids_received':
            case 'bids received':
                return { label: 'Bids Received', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' };
            case 'open':
            case 'issued':
                return { label: 'Open', icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' };
            default:
                return { label: status, icon: FileText, color: 'text-gray-400', bg: 'bg-gray-500/10' };
        }
    };

    return (
        <div className="glass-card">
            <h3 className="card-title mb-4">RFQ History</h3>

            {rfqList.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                    <FileText size={48} className="mx-auto mb-4 opacity-50" />
                    <p>No RFQs yet. Create your first RFQ to get started!</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {rfqList.map((rfq, i) => {
                        const statusConfig = getStatusConfig(rfq.status);
                        const StatusIcon = statusConfig.icon;

                        return (
                            <div
                                key={rfq.id || i}
                                className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group"
                                onClick={() => onRFQClick && onRFQClick(rfq)}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-white/5 rounded-lg text-gray-400 group-hover:text-white transition-colors">
                                            <FileText size={18} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white">{rfq.title}</h4>
                                            <p className="text-xs text-gray-500 mt-1">{rfq.id}</p>
                                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                                                <span>Issued: {rfq.issuedDate}</span>
                                                <span style={{
                                                    fontWeight: (rfq.bidsCount || 0) > 0 ? '800' : 'normal',
                                                    color: (rfq.bidsCount || 0) > 0 ? '#ef4444' : 'inherit',
                                                    fontSize: (rfq.bidsCount || 0) > 0 ? '14px' : '12px'
                                                }}>
                                                    {rfq.bidsCount || 0} Bid{(rfq.bidsCount || 0) !== 1 ? 's' : ''}
                                                </span>
                                                {rfq.winner && <span className="text-emerald-400">Winner: {rfq.winner}</span>}
                                                {rfq.priority && (
                                                    <span className={`px-2 py-0.5 rounded text-xs ${rfq.priority === 'Critical' ? 'bg-red-500/20 text-red-400' :
                                                        'bg-amber-500/20 text-amber-400'
                                                        }`}>
                                                        {rfq.priority}
                                                    </span>
                                                )}
                                            </div>
                                            {/* Vendor Bid Submission Message */}
                                            {(rfq.bidsCount || 0) > 0 && (
                                                <div style={{
                                                    marginTop: '8px',
                                                    padding: '6px 10px',
                                                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                                    border: '1px solid rgba(59, 130, 246, 0.3)',
                                                    borderRadius: '6px',
                                                    fontSize: '12px',
                                                    color: '#60a5fa',
                                                    fontWeight: '500'
                                                }}>
                                                    Vendor has submitted a bid for this RFQ.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${statusConfig.bg} ${statusConfig.color}`}>
                                        <StatusIcon size={12} /> {statusConfig.label}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default RFQHistory;
