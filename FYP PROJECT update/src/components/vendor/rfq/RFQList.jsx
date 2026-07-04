import React, { useState } from 'react';
import { Search, Filter, FileText, Calendar, AlertCircle, ChevronDown } from 'lucide-react';
import StatusBadge from '../shared/StatusBadge';
import EmptyState from '../shared/EmptyState';

/**
 * RFQ List Component - Enhanced
 * Displays list of RFQs with advanced filters, search, and modern interactions
 */
export function RFQList({ rfqs = [], onSelectRFQ, onFilterChange }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('date'); // date, urgency, status

    // Filter and sort RFQs
    const filteredAndSortedRFQs = rfqs
        .filter(rfq => {
            const matchesSearch = rfq.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                rfq.rfqNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                rfq.category?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' || rfq.status?.toLowerCase() === statusFilter;
            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            if (sortBy === 'urgency') {
                // Urgent items first
                if (a.urgent && !b.urgent) return -1;
                if (!a.urgent && b.urgent) return 1;
                return 0;
            }
            if (sortBy === 'date') {
                return new Date(a.dueDate) - new Date(b.dueDate);
            }
            return 0;
        });

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleStatusFilter = (status) => {
        console.log(`🔍 Filtering by status: "${status}"`);
        console.log(`📊 Total RFQs before filter: ${rfqs.length}`);
        const filtered = rfqs.filter(rfq => status === 'all' || rfq.status?.toLowerCase() === status);
        console.log(`📊 RFQs after filter: ${filtered.length}`);
        console.log(`📋 Filtered RFQs:`, filtered.map(r => ({ id: r.id, title: r.title, status: r.status })));
        setStatusFilter(status);
        if (onFilterChange) onFilterChange({ status });
    };

    // Calculate days remaining
    const getDaysRemaining = (dueDate) => {
        const today = new Date();
        const due = new Date(dueDate);
        const diffTime = due - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    // Get urgency color
    const getUrgencyColor = (daysRemaining) => {
        if (daysRemaining < 0) return 'rgba(239, 68, 68, 0.8)'; // Overdue - red
        if (daysRemaining <= 3) return 'rgba(251, 146, 60, 0.8)'; // Urgent - orange
        if (daysRemaining <= 7) return 'rgba(234, 179, 8, 0.8)'; // Warning - yellow
        return 'rgba(74, 222, 128, 0.8)'; // Good - green
    };

    return (
        <div className="vendor-rfq-list">
            {/* Filters and Search */}
            <div className="vendor-list-controls">
                <div className="vendor-search-bar">
                    <Search size={18} className="vendor-search-icon" />
                    <input
                        type="text"
                        placeholder="Search RFQs by title, number, or category..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="vendor-search-input"
                    />
                </div>

                <div className="vendor-filter-buttons">
                    <button
                        className={`vendor-filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
                        onClick={() => handleStatusFilter('all')}
                    >
                        All RFQs
                    </button>
                    <button
                        className={`vendor-filter-btn ${statusFilter === 'pending' ? 'active' : ''}`}
                        onClick={() => handleStatusFilter('pending')}
                    >
                        Pending
                    </button>
                    <button
                        className={`vendor-filter-btn ${statusFilter === 'submitted' ? 'active' : ''}`}
                        onClick={() => handleStatusFilter('submitted')}
                    >
                        Submitted
                    </button>
                    <button
                        className={`vendor-filter-btn ${statusFilter === 'awarded' ? 'active' : ''}`}
                        onClick={() => handleStatusFilter('awarded')}
                    >
                        Awarded
                    </button>
                    <button
                        className={`vendor-filter-btn ${statusFilter === 'rejected' ? 'active' : ''}`}
                        onClick={() => handleStatusFilter('rejected')}
                    >
                        Rejected
                    </button>

                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 600 }}>
                            Sort by:
                        </span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            style={{
                                padding: '8px 16px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '100px',
                                color: '#ffffff',
                                fontSize: '13px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                outline: 'none',
                            }}
                        >
                            <option value="date">Due Date</option>
                            <option value="urgency">Urgency</option>
                        </select>
                    </div>
                </div>

                {(searchTerm || statusFilter !== 'all') && (
                    <div style={{
                        fontSize: '13px',
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <Filter size={14} />
                        <span>
                            Showing {filteredAndSortedRFQs.length} of {rfqs.length} RFQs
                        </span>
                    </div>
                )}
            </div>

            {/* RFQ List */}
            {filteredAndSortedRFQs.length === 0 ? (
                <EmptyState
                    icon={FileText}
                    title="No RFQs found"
                    description={searchTerm || statusFilter !== 'all' ? "Try adjusting your search or filters" : "No RFQs available at the moment"}
                />
            ) : (
                <div className="vendor-rfq-grid">
                    {filteredAndSortedRFQs.map((rfq) => {
                        const daysRemaining = getDaysRemaining(rfq.dueDate);
                        const urgencyColor = getUrgencyColor(daysRemaining);

                        return (
                            <div
                                key={rfq.id}
                                className="vendor-rfq-card glass-card"
                            >
                                <div className="vendor-rfq-card-header">
                                    <div className="vendor-rfq-info">
                                        <h3 className="vendor-rfq-title">{rfq.title}</h3>
                                        <span className="vendor-rfq-number">{rfq.rfqNumber}</span>
                                    </div>
                                    {rfq.urgent && (
                                        <div className="vendor-rfq-urgent">
                                            <AlertCircle size={14} />
                                            <span>Urgent</span>
                                        </div>
                                    )}
                                </div>

                                <div className="vendor-rfq-details">
                                    <div className="vendor-rfq-detail-item">
                                        <span className="vendor-detail-label">Category:</span>
                                        <span className="vendor-detail-value">{rfq.category}</span>
                                    </div>
                                    <div className="vendor-rfq-detail-item">
                                        <span className="vendor-detail-label">Due Date:</span>
                                        <span className="vendor-detail-value">
                                            <Calendar size={14} />
                                            {new Date(rfq.dueDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="vendor-rfq-detail-item">
                                        <span className="vendor-detail-label">Time Remaining:</span>
                                        <span
                                            className="vendor-detail-value"
                                            style={{ color: urgencyColor, fontWeight: 700 }}
                                        >
                                            {daysRemaining < 0
                                                ? 'Overdue'
                                                : daysRemaining === 0
                                                    ? 'Due Today'
                                                    : `${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'}`
                                            }
                                        </span>
                                    </div>
                                    <div className="vendor-rfq-detail-item">
                                        <span className="vendor-detail-label">Items:</span>
                                        <span className="vendor-detail-value">
                                            {rfq.items?.length || rfq.itemCount || 0} items
                                        </span>
                                    </div>
                                </div>

                                <div className="vendor-rfq-footer">
                                    <StatusBadge status={rfq.status} />
                                    <button
                                        className="vendor-view-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onSelectRFQ(rfq);
                                        }}
                                    >
                                        View Details →
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default RFQList;
