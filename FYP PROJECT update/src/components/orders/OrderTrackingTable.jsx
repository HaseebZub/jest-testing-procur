import React, { useState } from 'react';
import { Search, Filter, Download, Eye, Calendar } from 'lucide-react';
import Pagination from '../common/Pagination';
import EmptyState from '../common/EmptyState';

export default function OrderTrackingTable({ orders = [] }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Filter orders
    const filteredOrders = orders.filter(order => {
        const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.vendor.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    // Pagination
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedOrders = filteredOrders.slice(startIndex, startIndex + itemsPerPage);

    const getStatusBadge = (status) => {
        const configs = {
            delivered: { bg: 'bg-green-500/20', text: 'text-green-300', label: 'Delivered' },
            in_transit: { bg: 'bg-blue-500/20', text: 'text-blue-300', label: 'In Transit' },
            processing: { bg: 'bg-yellow-500/20', text: 'text-yellow-300', label: 'Processing' },
            pending: { bg: 'bg-gray-500/20', text: 'text-gray-300', label: 'Pending' },
            cancelled: { bg: 'bg-red-500/20', text: 'text-red-300', label: 'Cancelled' }
        };
        const config = configs[status] || configs.pending;
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
                {config.label}
            </span>
        );
    };

    return (
        <div className="space-y-4">
            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-4">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by Order ID or Vendor..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white outline-none"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="in_transit">In Transit</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                    {/* Export */}
                    <button className="btn-secondary flex items-center gap-2">
                        <Download size={16} />
                        Export
                    </button>
                </div>
            </div>

            {/* Orders Table */}
            {paginatedOrders.length > 0 ? (
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Order ID</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Vendor</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Order Date</th>
                                    <th className="text-right p-4 text-gray-400 font-medium text-sm">Amount</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Expected Delivery</th>
                                    <th className="text-center p-4 text-gray-400 font-medium text-sm">Status</th>
                                    <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedOrders.map((order, index) => (
                                    <tr
                                        key={order.id}
                                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                    >
                                        <td className="p-4">
                                            <span className="text-white font-mono font-medium">{order.id}</span>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-white">{order.vendor}</span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-gray-300">
                                                <Calendar size={14} className="text-gray-500" />
                                                {new Date(order.orderDate).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <span className="text-white font-mono font-semibold">
                                                ${order.amount?.toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-gray-300">
                                                {new Date(order.expectedDelivery).toLocaleDateString()}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            {getStatusBadge(order.status)}
                                        </td>
                                        <td className="p-4 text-center">
                                            <button
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                title="View Details"
                                            >
                                                <Eye size={16} className="text-gray-400" />
                                            </button>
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
                        totalItems={filteredOrders.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                </div>
            ) : (
                <EmptyState
                    type="orders"
                    title="No orders found"
                    message={searchTerm || statusFilter !== 'all'
                        ? "No orders match your current filters"
                        : "No orders have been placed yet"}
                />
            )}
        </div>
    );
}
