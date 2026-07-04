import React, { useState } from 'react';
import { Search, Filter, Calendar, DollarSign, Eye, Download } from 'lucide-react';
import Pagination from '../common/Pagination';
import EmptyState from '../common/EmptyState';

export default function ContractList({ contracts = [], onSelectContract }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Filter contracts
    const filteredContracts = contracts.filter(contract => {
        const matchesSearch = contract.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            contract.vendorName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    // Pagination
    const totalPages = Math.ceil(filteredContracts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedContracts = filteredContracts.slice(startIndex, startIndex + itemsPerPage);

    const getDaysUntilExpiry = (endDate) => {
        return Math.floor((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
    };

    const getStatusBadge = (contract) => {
        const daysLeft = getDaysUntilExpiry(contract.endDate);

        if (contract.status === 'expired' || daysLeft < 0) {
            return <span className="px-3 py-1 bg-red-500/20 text-red-300 rounded-full text-xs font-medium">Expired</span>;
        }
        if (daysLeft < 30) {
            return <span className="px-3 py-1 bg-orange-500/20 text-orange-300 rounded-full text-xs font-medium">Expiring Soon</span>;
        }
        if (contract.status === 'active') {
            return <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-xs font-medium">Active</span>;
        }
        return <span className="px-3 py-1 bg-gray-500/20 text-gray-300 rounded-full text-xs font-medium">{contract.status}</span>;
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
                            placeholder="Search contracts or vendors..."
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
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="expired">Expired</option>
                        <option value="renewed">Renewed</option>
                    </select>

                    {/* Export */}
                    <button className="btn-secondary flex items-center gap-2">
                        <Download size={16} />
                        Export
                    </button>
                </div>
            </div>

            {/* Contracts List */}
            {paginatedContracts.length > 0 ? (
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Contract</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Vendor</th>
                                    <th className="text-right p-4 text-gray-400 font-medium text-sm">Value</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Start Date</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">End Date</th>
                                    <th className="text-center p-4 text-gray-400 font-medium text-sm">Status</th>
                                    <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedContracts.map((contract) => {
                                    const daysLeft = getDaysUntilExpiry(contract.endDate);
                                    return (
                                        <tr
                                            key={contract.id}
                                            className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                                            onClick={() => onSelectContract(contract)}
                                        >
                                            <td className="p-4">
                                                <div className="font-medium text-white">{contract.title}</div>
                                                <div className="text-xs text-gray-400">ID: {contract.id}</div>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-white">{contract.vendorName}</span>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <DollarSign size={14} className="text-gray-400" />
                                                    <span className="text-white font-mono font-semibold">
                                                        {contract.value?.toLocaleString()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2 text-gray-300">
                                                    <Calendar size={14} className="text-gray-500" />
                                                    {new Date(contract.startDate).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="text-gray-300">
                                                    {new Date(contract.endDate).toLocaleDateString()}
                                                    {daysLeft > 0 && daysLeft < 90 && (
                                                        <div className="text-xs text-orange-400 mt-1">
                                                            {daysLeft} days left
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">
                                                {getStatusBadge(contract)}
                                            </td>
                                            <td className="p-4 text-center">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onSelectContract(contract);
                                                    }}
                                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                    title="View Details"
                                                >
                                                    <Eye size={16} className="text-gray-400" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filteredContracts.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                </div>
            ) : (
                <EmptyState
                    type="files"
                    title="No contracts found"
                    message={searchTerm || statusFilter !== 'all'
                        ? "No contracts match your current filters"
                        : "No contracts have been created yet"}
                    actionText="Add Contract"
                    onAction={() => {/* Would open add contract modal */ }}
                />
            )}
        </div>
    );
}
