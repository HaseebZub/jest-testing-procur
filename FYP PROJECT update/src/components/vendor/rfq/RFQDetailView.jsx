import React, { useState } from 'react';
import { X, FileText, Download, Calendar, Package, Clock, Tag, AlertCircle, CheckCircle } from 'lucide-react';
import StatusBadge from '../shared/StatusBadge';

const API_ROOT = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export function RFQDetailView({ rfq, onClose, onSubmitQuote }) {
    if (!rfq) return null;

    // Calculate days remaining
    const getDaysRemaining = (dueDate) => {
        const today = new Date();
        const due = new Date(dueDate);
        const diffTime = due - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const daysRemaining = getDaysRemaining(rfq.dueDate);

    // Get urgency styling
    const getUrgencyStyle = (days) => {
        if (days < 0) return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.3)' };
        if (days <= 3) return { color: '#f97316', bg: 'rgba(251, 146, 60, 0.15)', border: 'rgba(251, 146, 60, 0.3)' };
        if (days <= 7) return { color: '#eab308', bg: 'rgba(234, 179, 8, 0.15)', border: 'rgba(234, 179, 8, 0.3)' };
        return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)' };
    };

    const urgencyStyle = getUrgencyStyle(daysRemaining);

    const handleOverlayClick = (e) => {
        // Only close if clicking directly on overlay, not on content
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.85)',
                backdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
                padding: '20px',
                animation: 'fadeIn 0.3s ease'
            }}
            onClick={handleOverlayClick}
        >
            <div
                style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: '900px',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    background: 'rgba(18, 18, 18, 0.95)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(59, 130, 246, 0.2)',
                    borderRadius: '20px',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(59, 130, 246, 0.1)',
                    animation: 'slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    zIndex: 10000
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{
                    padding: '28px 32px',
                    borderBottom: '1px solid rgba(59, 130, 246, 0.15)',
                    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(139, 92, 246, 0.05))',
                    borderRadius: '20px 20px 0 0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start'
                }}>
                    <div style={{ flex: 1 }}>
                        <h2 style={{
                            fontSize: '26px',
                            fontWeight: '800',
                            color: '#ffffff',
                            margin: '0 0 8px 0',
                            letterSpacing: '-0.5px'
                        }}>
                            {rfq.title}
                        </h2>
                        <p style={{
                            fontSize: '14px',
                            color: 'rgba(59, 130, 246, 0.8)',
                            fontWeight: '600',
                            fontFamily: 'Monaco, monospace',
                            margin: 0
                        }}>
                            {rfq.rfqNumber}
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <StatusBadge status={rfq.status} />
                        {rfq.urgent && (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '6px 12px',
                                background: 'rgba(239, 68, 68, 0.15)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '8px',
                                color: '#ef4444',
                                fontSize: '13px',
                                fontWeight: '700'
                            }}>
                                <AlertCircle size={14} />
                                <span>Urgent</span>
                            </div>
                        )}
                        <button
                            onClick={onClose}
                            style={{
                                width: '40px',
                                height: '40px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '10px',
                                color: '#ffffff',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                                e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                                e.currentTarget.style.color = '#ef4444';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                e.currentTarget.style.color = '#ffffff';
                            }}
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Body Content */}
                <div style={{ padding: '32px' }}>
                    {/* Key Information Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: '16px',
                        marginBottom: '32px'
                    }}>
                        <div style={{
                            padding: '16px 20px',
                            background: 'rgba(59, 130, 246, 0.08)',
                            border: '1px solid rgba(59, 130, 246, 0.2)',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                        }}>
                            <Calendar size={20} style={{ color: '#3b82f6' }} />
                            <div>
                                <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', fontWeight: '600', marginBottom: '4px' }}>
                                    Issue Date
                                </div>
                                <div style={{ fontSize: '15px', color: '#ffffff', fontWeight: '700' }}>
                                    {new Date(rfq.issueDate || rfq.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </div>
                            </div>
                        </div>
                        <div style={{
                            padding: '16px 20px',
                            background: 'rgba(139, 92, 246, 0.08)',
                            border: '1px solid rgba(139, 92, 246, 0.2)',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                        }}>
                            <Clock size={20} style={{ color: '#8b5cf6' }} />
                            <div>
                                <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', fontWeight: '600', marginBottom: '4px' }}>
                                    Due Date
                                </div>
                                <div style={{ fontSize: '15px', color: '#ffffff', fontWeight: '700' }}>
                                    {new Date(rfq.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </div>
                            </div>
                        </div>
                        <div style={{
                            padding: '16px 20px',
                            background: 'rgba(16, 185, 129, 0.08)',
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                        }}>
                            <Package size={20} style={{ color: '#10b981' }} />
                            <div>
                                <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', fontWeight: '600', marginBottom: '4px' }}>
                                    Category
                                </div>
                                <div style={{ fontSize: '15px', color: '#ffffff', fontWeight: '700' }}>
                                    {rfq.category}
                                </div>
                            </div>
                        </div>
                        <div style={{
                            padding: '16px 20px',
                            background: urgencyStyle.bg,
                            border: `1px solid ${urgencyStyle.border}`,
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                        }}>
                            <Clock size={20} style={{ color: urgencyStyle.color }} />
                            <div>
                                <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', fontWeight: '600', marginBottom: '4px' }}>
                                    Time Remaining
                                </div>
                                <div style={{ fontSize: '15px', color: urgencyStyle.color, fontWeight: '700' }}>
                                    {daysRemaining < 0
                                        ? 'Overdue'
                                        : daysRemaining === 0
                                            ? 'Due Today'
                                            : `${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'}`
                                    }
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Description Section */}
                    {rfq.description && (
                        <div style={{ marginBottom: '28px' }}>
                            <h3 style={{
                                fontSize: '16px',
                                fontWeight: '700',
                                color: '#ffffff',
                                marginBottom: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <FileText size={18} style={{ color: '#3b82f6' }} />
                                Description
                            </h3>
                            <p style={{
                                fontSize: '14px',
                                lineHeight: '1.7',
                                color: 'rgba(255, 255, 255, 0.75)',
                                padding: '16px 20px',
                                background: 'rgba(255, 255, 255, 0.03)',
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                borderRadius: '12px',
                                margin: 0
                            }}>
                                {rfq.description}
                            </p>
                        </div>
                    )}

                    {/* Items List */}
                    {rfq.items && rfq.items.length > 0 && (
                        <div style={{ marginBottom: '28px' }}>
                            <h3 style={{
                                fontSize: '16px',
                                fontWeight: '700',
                                color: '#ffffff',
                                marginBottom: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <Package size={18} style={{ color: '#8b5cf6' }} />
                                Items Requested ({rfq.items.length} {rfq.items.length === 1 ? 'item' : 'items'})
                            </h3>
                            <div style={{
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                borderRadius: '12px',
                                overflow: 'hidden'
                            }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: 'rgba(59, 130, 246, 0.08)' }}>
                                            <th style={{
                                                padding: '14px 16px',
                                                textAlign: 'left',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                color: 'rgba(255, 255, 255, 0.6)',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                width: '50px'
                                            }}>#</th>
                                            <th style={{
                                                padding: '14px 16px',
                                                textAlign: 'left',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                color: 'rgba(255, 255, 255, 0.6)',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px'
                                            }}>Item Name</th>
                                            <th style={{
                                                padding: '14px 16px',
                                                textAlign: 'center',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                color: 'rgba(255, 255, 255, 0.6)',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                width: '100px'
                                            }}>Quantity</th>
                                            <th style={{
                                                padding: '14px 16px',
                                                textAlign: 'center',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                color: 'rgba(255, 255, 255, 0.6)',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                width: '80px'
                                            }}>Unit</th>
                                            <th style={{
                                                padding: '14px 16px',
                                                textAlign: 'right',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                color: 'rgba(255, 255, 255, 0.6)',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                width: '120px'
                                            }}>Unit Price</th>
                                            <th style={{
                                                padding: '14px 16px',
                                                textAlign: 'center',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                color: 'rgba(255, 255, 255, 0.6)',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                width: '100px'
                                            }}>Delivery</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rfq.items.map((item, index) => (
                                            <tr key={index} style={{
                                                borderTop: index > 0 ? '1px solid rgba(255, 255, 255, 0.05)' : 'none'
                                            }}>
                                                <td style={{
                                                    padding: '16px',
                                                    fontSize: '14px',
                                                    color: 'rgba(255, 255, 255, 0.4)',
                                                    fontWeight: '600'
                                                }}>
                                                    {index + 1}
                                                </td>
                                                <td style={{
                                                    padding: '16px',
                                                    fontSize: '14px',
                                                    color: '#ffffff',
                                                    fontWeight: '700'
                                                }}>
                                                    {item.name}
                                                </td>
                                                <td style={{
                                                    padding: '16px',
                                                    fontSize: '14px',
                                                    color: 'rgba(255, 255, 255, 0.75)',
                                                    fontWeight: '600',
                                                    textAlign: 'center'
                                                }}>
                                                    {item.quantity}
                                                </td>
                                                <td style={{
                                                    padding: '16px',
                                                    fontSize: '14px',
                                                    color: 'rgba(255, 255, 255, 0.75)',
                                                    fontWeight: '600',
                                                    textAlign: 'center'
                                                }}>
                                                    {item.unit}
                                                </td>
                                                <td style={{
                                                    padding: '16px',
                                                    fontSize: '14px',
                                                    color: '#10b981',
                                                    fontWeight: '700',
                                                    textAlign: 'right'
                                                }}>
                                                    {item.unitPrice ? `Rs. ${Number(item.unitPrice).toLocaleString()}` : 'N/A'}
                                                </td>
                                                <td style={{
                                                    padding: '16px',
                                                    fontSize: '13px',
                                                    color: 'rgba(255, 255, 255, 0.6)',
                                                    textAlign: 'center'
                                                }}>
                                                    {item.deliveryDays ? `${item.deliveryDays} days` : 'N/A'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}


                    {/* Terms and Conditions */}
                    {rfq.termsAndConditions && (
                        <div style={{ marginBottom: '28px' }}>
                            <h3 style={{
                                fontSize: '16px',
                                fontWeight: '700',
                                color: '#ffffff',
                                marginBottom: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <CheckCircle size={18} style={{ color: '#f59e0b' }} />
                                Terms & Conditions
                            </h3>
                            <p style={{
                                fontSize: '14px',
                                lineHeight: '1.7',
                                color: 'rgba(255, 255, 255, 0.75)',
                                padding: '16px 20px',
                                background: 'rgba(245, 158, 11, 0.05)',
                                border: '1px solid rgba(245, 158, 11, 0.15)',
                                borderRadius: '12px',
                                margin: 0
                            }}>
                                {rfq.termsAndConditions}
                            </p>
                        </div>
                    )}

                    {/* Attachments */}
                    {rfq.attachments && rfq.attachments.length > 0 && (
                        <div style={{ marginBottom: '28px' }}>
                            <h3 style={{
                                fontSize: '16px',
                                fontWeight: '700',
                                color: '#ffffff',
                                marginBottom: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <FileText size={18} style={{ color: '#ec4899' }} />
                                Attachments ({rfq.attachments.length})
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {rfq.attachments.map((attachment, index) => {
                                    const fileSize = attachment.size ?
                                        (attachment.size / 1024 / 1024).toFixed(2) + ' MB' :
                                        'Unknown size';
                                    const fileName = attachment.name || 'Unknown File';
                                    const fileUrl = attachment.url ? `${API_ROOT}/${attachment.url}` : '#';

                                    return (
                                        <div key={index} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '14px 18px',
                                            background: 'rgba(236, 72, 153, 0.05)',
                                            border: '1px solid rgba(236, 72, 153, 0.15)',
                                            borderRadius: '10px'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                                <FileText size={18} style={{ color: '#ec4899' }} />
                                                <div>
                                                    <div style={{ fontSize: '14px', color: '#ffffff', fontWeight: '600' }}>
                                                        {fileName}
                                                    </div>
                                                    <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', marginTop: '2px' }}>
                                                        {fileSize}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    console.log('Downloading:', fileName, 'from:', fileUrl);
                                                    window.open(fileUrl, '_blank');
                                                }}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '6px 14px',
                                                    background: 'rgba(236, 72, 153, 0.15)',
                                                    border: '1px solid rgba(236, 72, 153, 0.3)',
                                                    borderRadius: '8px',
                                                    color: '#ec4899',
                                                    fontSize: '13px',
                                                    fontWeight: '600',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = 'rgba(236, 72, 153, 0.25)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = 'rgba(236, 72, 153, 0.15)';
                                                }}
                                            >
                                                <Download size={14} />
                                                Download
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div style={{
                    padding: '24px 32px',
                    borderTop: '1px solid rgba(59, 130, 246, 0.15)',
                    background: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '0 0 20px 20px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '12px'
                }}>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '12px 28px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                            borderRadius: '10px',
                            color: '#ffffff',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                        }}
                    >
                        Close
                    </button>
                    {(rfq.status === 'Pending' || rfq.status === 'pending') && (
                        <button
                            onClick={() => onSubmitQuote(rfq)}
                            style={{
                                padding: '12px 28px',
                                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                borderRadius: '10px',
                                color: '#ffffff',
                                fontSize: '14px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 6px 16px rgba(59, 130, 246, 0.4)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
                            }}
                        >
                            Submit Quotation
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default RFQDetailView;
