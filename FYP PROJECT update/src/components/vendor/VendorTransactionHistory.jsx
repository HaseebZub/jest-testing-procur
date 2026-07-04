import React, { useState } from 'react';
import { Calendar, Package, DollarSign, TrendingUp, TrendingDown, Filter, Download } from 'lucide-react';
import Pagination from '../common/Pagination';
import EmptyState from '../common/EmptyState';

export default function VendorTransactionHistory({ vendorId, vendorName }) {
    const [currentPage, setCurrentPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('date');
    const itemsPerPage = 10;

    // Mock data - aligned with spec
    const allTransactions = [
        { id: 'PO-2024-1245', invoiceId: 'INV-9823', date: '2024-12-01', amount: 15600, deliveryStatus: 'On Time', matchStatus: 'Matched', disputeStatus: 'None' },
        { id: 'PO-2024-1198', invoiceId: 'INV-9754', date: '2024-11-28', amount: 8920, deliveryStatus: 'Late (2 days)', matchStatus: 'Mismatch', disputeStatus: 'Open' },
        { id: 'PO-2024-1167', invoiceId: 'INV-9612', date: '2024-11-22', amount: 12450, deliveryStatus: 'On Time', matchStatus: 'Matched', disputeStatus: 'None' },
        { id: 'PO-2024-1134', invoiceId: 'INV-9543', date: '2024-11-15', amount: 19200, deliveryStatus: 'Pending', matchStatus: 'Pending', disputeStatus: 'None' },
        { id: 'PO-2024-1089', invoiceId: 'INV-9421', date: '2024-11-08', amount: 7650, deliveryStatus: 'On Time', matchStatus: 'Matched', disputeStatus: 'None' },
        { id: 'PO-2024-1045', invoiceId: 'INV-9388', date: '2024-11-01', amount: 14300, deliveryStatus: 'Late (1 day)', matchStatus: 'Matched', disputeStatus: 'Resolved' },
        { id: 'PO-2024-0998', invoiceId: 'INV-9276', date: '2024-10-25', amount: 11890, deliveryStatus: 'On Time', matchStatus: 'Matched', disputeStatus: 'None' },
        { id: 'PO-2024-0956', invoiceId: 'PENDING', date: '2024-10-18', amount: 16750, deliveryStatus: 'In Transit', matchStatus: 'Pending', disputeStatus: 'None' },
        { id: 'PO-2024-0912', invoiceId: 'INV-9102', date: '2024-10-11', amount: 9340, deliveryStatus: 'On Time', matchStatus: 'Mismatch', disputeStatus: 'Closed' },
        { id: 'PO-2024-0867', invoiceId: 'INV-9055', date: '2024-10-04', amount: 13200, deliveryStatus: 'On Time', matchStatus: 'Matched', disputeStatus: 'None' },
        { id: 'PO-2024-0823', invoiceId: 'INV-8934', date: '2024-09-27', amount: 8890, deliveryStatus: 'Late (5 days)', matchStatus: 'Matched', disputeStatus: 'None' },
        { id: 'PO-2024-0789', invoiceId: 'INV-8821', date: '2024-09-20', amount: 15600, deliveryStatus: 'On Time', matchStatus: 'Matched', disputeStatus: 'None' }
    ];

    // Filter and sort
    const filteredTransactions = allTransactions.filter(t =>
        filterStatus === 'all' ||
        (filterStatus === 'pending' && (t.deliveryStatus === 'Pending' || t.matchStatus === 'Pending')) ||
        (filterStatus === 'issue' && (t.matchStatus === 'Mismatch' || t.disputeStatus === 'Open')) ||
        (filterStatus === 'completed' && t.deliveryStatus === 'On Time' && t.matchStatus === 'Matched')
    );

    const sortedTransactions = [...filteredTransactions].sort((a, b) => {
        if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'amount') return b.amount - a.amount;
        return 0;
    });

    // Pagination
    const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedTransactions = sortedTransactions.slice(startIndex, startIndex + itemsPerPage);

    // Calculate summary stats
    const totalSpent = allTransactions.reduce((sum, t) => sum + t.amount, 0);
    const avgTransaction = totalSpent / allTransactions.length;
    const openDisputes = allTransactions.filter(t => t.disputeStatus === 'Open').length;


    const handleExport = () => {
        // Export logic here
        alert('Exporting transaction history...');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white">Transaction History</h2>
                    <p className="text-gray-400 text-sm">{vendorName}</p>
                </div>
                <button
                    onClick={handleExport}
                    className="btn-secondary flex items-center gap-2"
                >
                    <Download size={16} />
                    Export CSV
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <Package className="text-blue-400" size={20} />
                    </div>
                    <div className="text-2xl font-bold text-white">{allTransactions.length}</div>
                    <div className="text-xs text-gray-400">Total Transactions</div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <DollarSign className="text-green-400" size={20} />
                    </div>
                    <div className="text-2xl font-bold text-white">${totalSpent.toLocaleString()}</div>
                    <div className="text-xs text-gray-400">Total Spent</div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <TrendingUp className="text-purple-400" size={20} />
                    </div>
                    <div className="text-2xl font-bold text-white">${Math.round(avgTransaction).toLocaleString()}</div>
                    <div className="text-xs text-gray-400">Avg Transaction</div>
                </div>

                <div className="flex items-center gap-3 mb-2">
                    <Package className="text-orange-400" size={20} />
                </div>
                <div className="text-2xl font-bold text-white">{openDisputes}</div>
                <div className="text-xs text-gray-400">Open Disputes</div>
            </div>


            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Filter size={18} className="text-gray-400" />
                        <span className="text-sm text-gray-400">Filter:</span>
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none"
                    >


                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="issue">Issues/Disputes</option>
                    </select>

                    <div className="flex items-center gap-2 ml-auto">
                        <span className="text-sm text-gray-400">Sort by:</span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none"
                        >
                            <option value="date">Date (Newest)</option>
                            <option value="amount">Amount (Highest)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Transactions Table */}
            {
                paginatedTransactions.length > 0 ? (
                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="border-b border-white/10">
                                    <tr>
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">PO ID</th>
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">Invoice ID</th>
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">Amount</th>
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">Delivery Status</th>
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">Match Status</th>
                                        <th className="text-center p-4 text-gray-400 font-medium text-sm">Dispute Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedTransactions.map((transaction, index) => (
                                        <tr
                                            key={transaction.id}
                                            className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                                        >
                                            <td className="p-4">
                                                <span className="text-white font-mono font-medium">{transaction.id}</span>
                                                <div className="text-xs text-gray-500 mt-1">{transaction.date}</div>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-gray-300 font-mono">{transaction.invoiceId}</span>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-white font-semibold font-mono">
                                                    ${transaction.amount.toLocaleString()}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${transaction.deliveryStatus.includes('Late') ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                                    {transaction.deliveryStatus}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${transaction.matchStatus === 'Mismatch' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'}`}>
                                                    {transaction.matchStatus}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                {transaction.disputeStatus !== 'None' ? (
                                                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-300 ring-1 ring-red-500/30">
                                                        {transaction.disputeStatus}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-600 font-medium text-xs">-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            totalItems={sortedTransactions.length}
                            itemsPerPage={itemsPerPage}
                            onPageChange={setCurrentPage}
                        />
                    </div>
                ) : (
                    <EmptyState
                        type="orders"
                        title="No transactions found"
                        message="No transactions match your current filters"
                    />
                )
            }
        </div >
    );
}
