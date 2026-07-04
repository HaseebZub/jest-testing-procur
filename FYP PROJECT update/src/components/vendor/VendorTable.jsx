import React, { useState } from 'react';
import { Eye, GitCompare, AlertTriangle, ChevronDown, ChevronUp, MoreHorizontal } from 'lucide-react';
import VendorRiskBadge from './VendorRiskBadge';
import Pagination from '../common/Pagination';

const VendorTable = ({ vendors, onSelectVendor }) => {
    const [sortConfig, setSortConfig] = useState({ key: 'score', direction: 'desc' });
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedVendors = [...vendors].sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });

    // Pagination logic
    const totalPages = Math.ceil(sortedVendors.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedVendors = sortedVendors.slice(startIndex, startIndex + itemsPerPage);

    const SortIcon = ({ column }) => {
        if (sortConfig.key !== column) return <ChevronDown size={14} className="text-gray-600 opacity-0 group-hover:opacity-50" />;
        return sortConfig.direction === 'asc'
            ? <ChevronUp size={14} className="text-blue-400" />
            : <ChevronDown size={14} className="text-blue-400" />;
    };

    return (
        <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/10 bg-white/5">
                            <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer group hover:text-white transition-colors" onClick={() => handleSort('name')}>
                                <div className="flex items-center gap-2">Vendor Name <SortIcon column="name" /></div>
                            </th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer group hover:text-white transition-colors" onClick={() => handleSort('category')}>
                                <div className="flex items-center gap-2">Category <SortIcon column="category" /></div>
                            </th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer group hover:text-white transition-colors" onClick={() => handleSort('score')}>
                                <div className="flex items-center gap-2">Score <SortIcon column="score" /></div>
                            </th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">On-time %</th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Invoice Match</th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Total Spend</th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">AI Rating</th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer group hover:text-white transition-colors" onClick={() => handleSort('risk')}>
                                <div className="flex items-center gap-2">Risk <SortIcon column="risk" /></div>
                            </th>
                            <th className="text-right py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {paginatedVendors.map((vendor, index) => (
                            <tr
                                key={vendor.id}
                                className="group hover:bg-white/5 transition-colors fade-up"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <td className="py-4 px-6">
                                    <div className="font-bold text-white">{vendor.name}</div>
                                    <div className="text-xs text-gray-500">{vendor.id}</div>
                                </td>
                                <td className="py-4 px-6">
                                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400">
                                        {vendor.category}
                                    </span>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="flex items-center gap-2">
                                        <div className="w-full max-w-[100px] bg-white/10 rounded-full h-2 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${vendor.score >= 80 ? 'bg-emerald-500' :
                                                        vendor.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                                    }`}
                                                style={{ width: `${vendor.score}%` }}
                                            />
                                        </div>
                                        <span className="text-sm font-bold text-white">{vendor.score}%</span>
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <div className={`text-sm font-bold ${(vendor.score + 10) >= 95 ? 'text-emerald-400' :
                                            (vendor.score + 10) >= 85 ? 'text-yellow-400' : 'text-red-400'
                                        }`}>
                                        {Math.min(vendor.score + 10, 99)}%
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <div className={`text-sm font-bold ${(vendor.score + 5) >= 95 ? 'text-emerald-400' :
                                            (vendor.score + 5) >= 85 ? 'text-yellow-400' : 'text-red-400'
                                        }`}>
                                        {Math.min(vendor.score + 5, 98)}%
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="text-sm font-bold text-white">
                                        ${(Math.floor(Math.random() * 500) + 100)}K
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="flex items-center gap-1">
                                        <div className={`w-2 h-2 rounded-full ${vendor.score >= 80 ? 'bg-emerald-400' :
                                                vendor.score >= 60 ? 'bg-yellow-400' : 'bg-red-400'
                                            }`} />
                                        <span className={`text-sm font-bold ${vendor.score >= 80 ? 'text-emerald-400' :
                                                vendor.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                                            }`}>
                                            {vendor.score >= 80 ? 'Excellent' : vendor.score >= 60 ? 'Good' : 'Fair'}
                                        </span>
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <VendorRiskBadge risk={vendor.risk} />
                                </td>
                                <td className="py-4 px-6 text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                        <button
                                            onClick={() => onSelectVendor(vendor)}
                                            className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                                            title="View Details"
                                        >
                                            <Eye size={16} />
                                        </button>
                                        <button className="p-2 rounded-lg bg-purple-500/10 text-purple-400 hover:bg-purple-500 hover:text-white transition-all" title="Compare">
                                            <GitCompare size={16} />
                                        </button>
                                        <button className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all" title="Risk Insight">
                                            <AlertTriangle size={16} />
                                        </button>
                                    </div>
                                    <div className="group-hover:hidden text-gray-600">
                                        <MoreHorizontal size={20} />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Integrated Pagination Component */}
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={sortedVendors.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
            />
        </div>
    );
};

export default VendorTable;
