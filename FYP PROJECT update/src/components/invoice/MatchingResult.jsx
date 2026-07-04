import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Check, X } from 'lucide-react';

const MatchingResult = ({ onApprove, onFlag }) => {
    const confidence = 88;

    const fields = [
        { name: 'Vendor Name', invoice: 'Acme Corp', po: 'Acme Corporation', status: 'match', confidence: 98 },
        { name: 'Invoice Number', invoice: 'INV-2024-001', po: 'N/A', status: 'info', confidence: 100 },
        { name: 'PO Number', invoice: 'PO-998877', po: 'PO-998877', status: 'match', confidence: 100 },
        { name: 'Total Amount', invoice: '$12,500.00', po: '$12,500.00', status: 'match', confidence: 100 },
        { name: 'Tax Amount', invoice: '$1,200.00', po: '$1,150.00', status: 'mismatch', confidence: 0, diff: '-$50.00' },
        { name: 'Delivery Date', invoice: '2024-12-01', po: '2024-11-30', status: 'warning', confidence: 85, diff: '1 Day' },
    ];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Left Panel: Score & Summary */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
                <div className="glass-card flex flex-col items-center text-center py-8">
                    <div className="relative w-32 h-32 mb-4">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="64" cy="64" r="60" stroke="rgba(255,255,255,0.1)" strokeWidth="8" fill="none" />
                            <circle
                                cx="64" cy="64" r="60"
                                stroke={confidence > 90 ? '#10b981' : confidence > 70 ? '#f59e0b' : '#ef4444'}
                                strokeWidth="8"
                                fill="none"
                                strokeDasharray={2 * Math.PI * 60}
                                strokeDashoffset={2 * Math.PI * 60 * (1 - confidence / 100)}
                                className="transition-all duration-1000 ease-out"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-bold text-white">{confidence}%</span>
                            <span className="text-xs text-gray-400 uppercase">Match Score</span>
                        </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Partial Match Detected</h3>
                    <p className="text-sm text-gray-400 mb-6">AI has identified discrepancies in Tax Amount and Delivery Date.</p>

                    <div className="flex gap-3 w-full">
                        <button
                            onClick={onFlag}
                            className="flex-1 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors font-bold text-sm"
                        >
                            Flag Issue
                        </button>
                        <button
                            onClick={onApprove}
                            className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors font-bold text-sm"
                        >
                            Approve
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Panel: Comparison Table */}
            <div className="col-span-12 lg:col-span-8 glass-card">
                <h3 className="card-title mb-4">Field Comparison</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Field</th>
                                <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Invoice Value</th>
                                <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">PO Value</th>
                                <th className="text-center py-3 px-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {fields.map((field, i) => (
                                <tr key={i} className="hover:bg-white/5 transition-colors">
                                    <td className="py-3 px-4 text-sm text-gray-400">{field.name}</td>
                                    <td className="py-3 px-4 text-sm text-white font-medium">{field.invoice}</td>
                                    <td className="py-3 px-4 text-sm text-white font-medium">{field.po}</td>
                                    <td className="py-3 px-4 text-center">
                                        {field.status === 'match' && <CheckCircle size={18} className="text-emerald-400 mx-auto" />}
                                        {field.status === 'mismatch' && (
                                            <div className="flex items-center justify-center gap-2 text-red-400">
                                                <XCircle size={18} />
                                                <span className="text-xs font-bold bg-red-500/10 px-1.5 py-0.5 rounded">{field.diff}</span>
                                            </div>
                                        )}
                                        {field.status === 'warning' && (
                                            <div className="flex items-center justify-center gap-2 text-amber-400">
                                                <AlertTriangle size={18} />
                                                <span className="text-xs font-bold bg-amber-500/10 px-1.5 py-0.5 rounded">{field.diff}</span>
                                            </div>
                                        )}
                                        {field.status === 'info' && <span className="text-xs text-gray-500">-</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default MatchingResult;
