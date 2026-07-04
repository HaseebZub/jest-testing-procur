import React from 'react';
import { X, Package, DollarSign, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';

const ViewTransactionModal = ({ isOpen, onClose, transaction }) => {
    if (!isOpen || !transaction) return null;

    const mockTransaction = {
        id: transaction?.id || 'TXN-2024-001',
        vendor: transaction?.vendor || 'TechSupply Inc',
        type: transaction?.type || 'Purchase Order',
        amount: transaction?.amount || 45000,
        date: transaction?.date || '2024-02-15',
        status: transaction?.status || 'completed',
        items: [
            { id: 1, name: 'Laptop Dell XPS 15', quantity: 10, unitPrice: 1500, total: 15000 },
            { id: 2, name: 'Monitor 27" 4K', quantity: 20, unitPrice: 400, total: 8000 },
            { id: 3, name: 'Wireless Mouse', quantity: 50, unitPrice: 25, total: 1250 }
        ],
        paymentTerms: 'Net 30',
        deliveryDate: '2024-03-01',
        invoiceNumber: 'INV-2024-456',
        poNumber: 'PO-2024-789'
    };

    const statusConfig = {
        completed: { color: 'emerald', icon: CheckCircle, label: 'Completed' },
        pending: { color: 'yellow', icon: Clock, label: 'Pending' },
        cancelled: { color: 'red', icon: XCircle, label: 'Cancelled' }
    };

    const config = statusConfig[mockTransaction.status] || statusConfig.pending;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-4xl max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-300">
                {/* Header */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/20 rounded-lg">
                                <Package size={24} className="text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Transaction Details</h3>
                                <p className="text-sm text-gray-400">{mockTransaction.id}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                    {/* Transaction Info */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-xs text-gray-400 mb-1">Vendor</div>
                            <div className="font-bold text-white">{mockTransaction.vendor}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-xs text-gray-400 mb-1">Type</div>
                            <div className="font-bold text-white">{mockTransaction.type}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-xs text-gray-400 mb-1">Date</div>
                            <div className="font-bold text-white">{mockTransaction.date}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-xs text-gray-400 mb-1">Status</div>
                            <div className={`flex items-center gap-1 font-bold text-${config.color}-400`}>
                                <config.icon size={14} />
                                {config.label}
                            </div>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="mb-6">
                        <h4 className="text-sm font-bold text-gray-400 uppercase mb-3">Items</h4>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10 bg-white/5">
                                        <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Item</th>
                                        <th className="text-right py-3 px-4 text-xs font-bold text-gray-400 uppercase">Qty</th>
                                        <th className="text-right py-3 px-4 text-xs font-bold text-gray-400 uppercase">Unit Price</th>
                                        <th className="text-right py-3 px-4 text-xs font-bold text-gray-400 uppercase">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {mockTransaction.items.map((item) => (
                                        <tr key={item.id} className="hover:bg-white/5">
                                            <td className="py-3 px-4 text-sm text-white">{item.name}</td>
                                            <td className="py-3 px-4 text-sm text-gray-300 text-right">{item.quantity}</td>
                                            <td className="py-3 px-4 text-sm text-gray-300 text-right">${item.unitPrice.toLocaleString()}</td>
                                            <td className="py-3 px-4 text-sm font-bold text-white text-right">${item.total.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr className="border-t-2 border-white/20">
                                        <td colSpan="3" className="py-3 px-4 text-sm font-bold text-white text-right">Total Amount:</td>
                                        <td className="py-3 px-4 text-lg font-bold text-emerald-400 text-right">
                                            ${mockTransaction.amount.toLocaleString()}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    {/* Additional Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-xs text-gray-400 mb-1">PO Number</div>
                            <div className="font-bold text-white">{mockTransaction.poNumber}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-xs text-gray-400 mb-1">Invoice Number</div>
                            <div className="font-bold text-white">{mockTransaction.invoiceNumber}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-xs text-gray-400 mb-1">Payment Terms</div>
                            <div className="font-bold text-white">{mockTransaction.paymentTerms}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-xs text-gray-400 mb-1">Delivery Date</div>
                            <div className="font-bold text-white">{mockTransaction.deliveryDate}</div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/10 flex gap-3">
                    <button className="flex-1 px-4 py-2 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-all">
                        Download PDF
                    </button>
                    <button onClick={onClose} className="flex-1 px-4 py-2 rounded-xl bg-blue-500 text-white hover:bg-blue-600 transition-all">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ViewTransactionModal;
