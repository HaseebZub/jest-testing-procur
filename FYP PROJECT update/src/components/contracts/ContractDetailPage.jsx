import React, { useState } from 'react';
import { FileText, Download, Eye, Edit, Trash2, Clock, AlertCircle } from 'lucide-react';

export default function ContractDetailPage({ contract, onClose, onEdit, onDelete }) {
    const [activeTab, setActiveTab] = useState('overview');

    if (!contract) return null;

    const daysUntilExpiry = Math.floor((new Date(contract.endDate) - new Date()) / (1000 * 60 * 60 * 24));
    const isExpiringSoon = daysUntilExpiry < 90 && daysUntilExpiry > 0;
    const isExpired = daysUntilExpiry < 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="glass-card w-full max-w-5xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-white mb-2">{contract.title}</h2>
                            <p className="text-gray-400">{contract.vendorName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onEdit}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                title="Edit Contract"
                            >
                                <Edit size={20} className="text-gray-400" />
                            </button>
                            <button
                                onClick={() => window.print()}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                title="Download PDF"
                            >
                                <Download size={20} className="text-gray-400" />
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <X size={20} className="text-gray-400" />
                            </button>
                        </div>
                    </div>

                    {/* Status Badges */}
                    <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${contract.status === 'active'
                                ? 'bg-green-500/20 text-green-300'
                                : contract.status === 'pending'
                                    ? 'bg-yellow-500/20 text-yellow-300'
                                    : 'bg-gray-500/20 text-gray-300'
                            }`}>
                            {contract.status?.toUpperCase()}
                        </span>
                        {isExpiringSoon && (
                            <span className="px-3 py-1 bg-orange-500/20 text-orange-300 rounded-full text-xs font-medium flex items-center gap-1">
                                <Clock size={12} />
                                Expires in {daysUntilExpiry} days
                            </span>
                        )}
                        {isExpired && (
                            <span className="px-3 py-1 bg-red-500/20 text-red-300 rounded-full text-xs font-medium flex items-center gap-1">
                                <AlertCircle size={12} />
                                Expired
                            </span>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-white/10">
                    <div className="flex gap-2 px-6">
                        {['overview', 'terms', 'sla', 'history'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-3 font-medium transition-colors relative ${activeTab === tab
                                        ? 'text-white'
                                        : 'text-gray-400 hover:text-white'
                                    }`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                {activeTab === tab && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {activeTab === 'overview' && (
                        <div className="space-y-6">
                            {/* Contract Details Grid */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm text-gray-400">Contract Value</label>
                                        <p className="text-2xl font-bold text-white">${contract.value?.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-400">Start Date</label>
                                        <p className="text-white">{new Date(contract.startDate).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-400">End Date</label>
                                        <p className="text-white">{new Date(contract.endDate).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm text-gray-400">Contract Type</label>
                                        <p className="text-white">{contract.type || 'Service Agreement'}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-400">Payment Terms</label>
                                        <p className="text-white">{contract.paymentTerms || 'Net 30'}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-400">Auto Renewal</label>
                                        <p className="text-white">{contract.autoRenewal ? 'Yes' : 'No'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Service Scope */}
                            <div>
                                <label className="text-sm text-gray-400 mb-2 block">Service Scope</label>
                                <div className="p-4 bg-white/5 rounded-xl">
                                    <p className="text-gray-300">{contract.serviceScope}</p>
                                </div>
                            </div>

                            {/* Documents */}
                            <div>
                                <label className="text-sm text-gray-400 mb-2 block">Attached Documents</label>
                                <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl hover:bg-white/8 cursor-pointer transition-colors">
                                    <FileText className="text-blue-400" size={24} />
                                    <div className="flex-1">
                                        <p className="text-white font-medium">{contract.fileName || 'Contract_Document.pdf'}</p>
                                        <p className="text-xs text-gray-400">PDF • {contract.fileSize || '2.4 MB'}</p>
                                    </div>
                                    <Eye className="text-gray-400" size={20} />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'terms' && (
                        <div className="space-y-4">
                            <div className="p-4 bg-white/5 rounded-xl">
                                <h4 className="text-white font-semibold mb-2">Payment Terms</h4>
                                <p className="text-gray-300">{contract.paymentTerms || 'Net 30 days from invoice date'}</p>
                            </div>
                            <div className="p-4 bg-white/5 rounded-xl">
                                <h4 className="text-white font-semibold mb-2">Renewal Terms</h4>
                                <p className="text-gray-300">{contract.renewalTerms || 'Auto-renewal unless cancelled 90 days prior'}</p>
                            </div>
                            <div className="p-4 bg-white/5 rounded-xl">
                                <h4 className="text-white font-semibold mb-2">Penalty Clauses</h4>
                                <p className="text-gray-300">{contract.penaltyClauses || 'Standard penalty terms apply'}</p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'sla' && (
                        <div className="space-y-4">
                            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-white font-medium">SLA Compliance</span>
                                    <span className="text-2xl font-bold text-green-400">98%</span>
                                </div>
                                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-green-500" style={{ width: '98%' }} />
                                </div>
                            </div>
                            {/* More SLA metrics would go here */}
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="space-y-3">
                            <div className="text-sm text-gray-400">Contract modification history would appear here</div>
                            {/* Version history timeline would go here */}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-white/10 flex justify-between">
                    <button
                        onClick={onDelete}
                        className="px-4 py-2 bg-red-500/20 text-red-300 hover:bg-red-500/30 rounded-lg transition-colors flex items-center gap-2"
                    >
                        <Trash2 size={16} />
                        Terminate Contract
                    </button>
                    <div className="flex gap-3">
                        <button onClick={onClose} className="btn-secondary">
                            Close
                        </button>
                        <button className="btn-primary">
                            Renew Contract
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
