import React, { useState } from 'react';
import { X, Edit2, Award, Calendar, Package, FileText, AlertCircle } from 'lucide-react';

export default function RFQDetailView({ rfq, onClose, onEdit, onEvaluate, onUpdate, isAwarded = false }) {
    const [isEditing, setIsEditing] = useState(false);
    const [editedRfq, setEditedRfq] = useState({ ...rfq });

    const handleSave = () => {
        onUpdate(editedRfq);
        setIsEditing(false);
    };

    const handleEvaluateBids = () => {
        onEvaluate(rfq);
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
        }}>
            <div style={{
                backgroundColor: '#1a1a2e',
                border: '2px solid #3b82f6',
                borderRadius: '16px',
                maxWidth: '900px',
                width: '100%',
                maxHeight: '90vh',
                overflow: 'auto',
                padding: '32px',
                color: '#ffffff'
            }}>
                {/* Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '24px',
                    paddingBottom: '16px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                    <div style={{ flex: 1 }}>
                        {isEditing ? (
                            <input
                                type="text"
                                value={editedRfq.title}
                                onChange={(e) => setEditedRfq({ ...editedRfq, title: e.target.value })}
                                style={{
                                    fontSize: '24px',
                                    fontWeight: 'bold',
                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    borderRadius: '8px',
                                    padding: '8px 12px',
                                    color: '#ffffff',
                                    width: '100%',
                                    outline: 'none'
                                }}
                            />
                        ) : (
                            <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                                {rfq.title}
                            </h2>
                        )}
                        <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '4px' }}>
                            {rfq.id}
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        {!isEditing ? (
                            <>
                                {!isAwarded && (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        style={{
                                            backgroundColor: 'rgba(59, 130, 246, 0.2)',
                                            border: '1px solid #3b82f6',
                                            color: '#3b82f6',
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            fontSize: '14px'
                                        }}
                                    >
                                        <Edit2 size={16} /> Edit
                                    </button>
                                )}
                                {(rfq.status === 'open' || rfq.status === 'Open') && (
                                    <button
                                        onClick={handleEvaluateBids}
                                        style={{
                                            backgroundColor: 'rgba(16, 185, 129, 0.2)',
                                            border: '1px solid #10b981',
                                            color: '#10b981',
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            fontSize: '14px'
                                        }}
                                    >
                                        <Award size={16} /> Evaluate Bids
                                    </button>
                                )}
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: '#10b981',
                                        border: 'none',
                                        color: '#ffffff',
                                        padding: '8px 16px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: '600'
                                    }}
                                >
                                    Save
                                </button>
                                <button
                                    onClick={() => setIsEditing(false)}
                                    style={{
                                        backgroundColor: 'rgba(239, 68, 68, 0.2)',
                                        border: '1px solid #ef4444',
                                        color: '#ef4444',
                                        padding: '8px 16px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontSize: '14px'
                                    }}
                                >
                                    Cancel
                                </button>
                            </>
                        )}
                        <button
                            onClick={onClose}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#9ca3af',
                                cursor: 'pointer',
                                padding: '8px'
                            }}
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Status & Priority */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                    <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: '600',
                        backgroundColor: rfq.status === 'Open' ? 'rgba(245, 158, 11, 0.2)' : rfq.status === 'Awarded' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                        color: rfq.status === 'Open' ? '#f59e0b' : rfq.status === 'Awarded' ? '#10b981' : '#3b82f6'
                    }}>
                        <AlertCircle size={14} />
                        {rfq.status}
                    </span>
                    {rfq.priority && (
                        <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '600',
                            backgroundColor: rfq.priority === 'Critical' || rfq.priority === 'High' ? 'rgba(239, 68, 68, 0.2)' : rfq.priority === 'Medium' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                            color: rfq.priority === 'Critical' || rfq.priority === 'High' ? '#ef4444' : rfq.priority === 'Medium' ? '#f59e0b' : '#3b82f6'
                        }}>
                            Priority: {rfq.priority}
                        </span>
                    )}
                </div>

                {/* Details Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px',
                    marginBottom: '24px',
                    padding: '20px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '12px'
                }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <Calendar size={16} style={{ color: '#9ca3af' }} />
                            <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>Issue Date</p>
                        </div>
                        <p style={{ fontSize: '15px', fontWeight: '500', margin: 0 }}>{rfq.issuedDate}</p>
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <Calendar size={16} style={{ color: '#9ca3af' }} />
                            <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>Due Date</p>
                        </div>
                        {isEditing ? (
                            <input
                                type="date"
                                value={editedRfq.dueDate}
                                onChange={(e) => setEditedRfq({ ...editedRfq, dueDate: e.target.value })}
                                style={{
                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    borderRadius: '6px',
                                    padding: '6px 10px',
                                    color: '#ffffff',
                                    fontSize: '14px',
                                    outline: 'none',
                                    colorScheme: 'dark'
                                }}
                            />
                        ) : (
                            <p style={{ fontSize: '15px', fontWeight: '500', margin: 0 }}>{rfq.dueDate || 'Not set'}</p>
                        )}
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <Package size={16} style={{ color: '#9ca3af' }} />
                            <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>Total Items</p>
                        </div>
                        <p style={{ fontSize: '15px', fontWeight: '500', margin: 0 }}>{rfq.items?.length || 0}</p>
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <FileText size={16} style={{ color: '#9ca3af' }} />
                            <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>Bids Received</p>
                        </div>
                        <p style={{ fontSize: '15px', fontWeight: '500', margin: 0 }}>{rfq.bidsCount || 0}</p>
                    </div>
                </div>

                {/* Description */}
                <div style={{ marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#ffffff' }}>
                        Description
                    </h3>
                    {isEditing ? (
                        <textarea
                            value={editedRfq.description}
                            onChange={(e) => setEditedRfq({ ...editedRfq, description: e.target.value })}
                            style={{
                                width: '100%',
                                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                borderRadius: '8px',
                                padding: '12px',
                                color: '#ffffff',
                                fontSize: '14px',
                                outline: 'none',
                                minHeight: '100px',
                                resize: 'vertical',
                                fontFamily: 'inherit'
                            }}
                        />
                    ) : (
                        <p style={{
                            color: '#d1d5db',
                            fontSize: '14px',
                            lineHeight: '1.6',
                            margin: 0,
                            padding: '12px',
                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: '8px'
                        }}>
                            {rfq.description || 'No description provided.'}
                        </p>
                    )}
                </div>

                {/* Items List */}
                {rfq.items && rfq.items.length > 0 && (
                    <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#ffffff' }}>
                            Line Items ({isEditing ? editedRfq.items.length : rfq.items.length})
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {(isEditing ? editedRfq.items : rfq.items).map((item, index) => (
                                <div key={index} style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    display: 'grid',
                                    gridTemplateColumns: '2fr 1fr 1fr 1fr',
                                    gap: '12px',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 4px 0' }}>Item Name</p>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={item.itemName}
                                                onChange={(e) => {
                                                    const newItems = [...editedRfq.items];
                                                    newItems[index].itemName = e.target.value;
                                                    setEditedRfq({ ...editedRfq, items: newItems });
                                                }}
                                                style={{
                                                    width: '100%',
                                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                                    borderRadius: '6px',
                                                    padding: '6px 8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none'
                                                }}
                                            />
                                        ) : (
                                            <p style={{ fontSize: '14px', fontWeight: '500', margin: 0, color: '#ffffff' }}>
                                                {item.itemName}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 4px 0' }}>Quantity</p>
                                        {isEditing ? (
                                            <div style={{ display: 'flex', gap: '4px' }}>
                                                <input
                                                    type="number"
                                                    value={item.quantity}
                                                    onChange={(e) => {
                                                        const newItems = [...editedRfq.items];
                                                        newItems[index].quantity = parseInt(e.target.value) || 0;
                                                        setEditedRfq({ ...editedRfq, items: newItems });
                                                    }}
                                                    style={{
                                                        width: '60px',
                                                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                                        borderRadius: '6px',
                                                        padding: '6px 8px',
                                                        color: '#ffffff',
                                                        fontSize: '14px',
                                                        outline: 'none'
                                                    }}
                                                />
                                                <input
                                                    type="text"
                                                    value={item.unit}
                                                    onChange={(e) => {
                                                        const newItems = [...editedRfq.items];
                                                        newItems[index].unit = e.target.value;
                                                        setEditedRfq({ ...editedRfq, items: newItems });
                                                    }}
                                                    style={{
                                                        width: '45px',
                                                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                                        borderRadius: '6px',
                                                        padding: '6px 8px',
                                                        color: '#ffffff',
                                                        fontSize: '12px',
                                                        outline: 'none'
                                                    }}
                                                />
                                            </div>
                                        ) : (
                                            <p style={{ fontSize: '14px', fontWeight: '500', margin: 0 }}>
                                                {item.quantity} {item.unit}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 4px 0' }}>Expected Price</p>
                                        {isEditing ? (
                                            <input
                                                type="number"
                                                value={item.unitPrice}
                                                onChange={(e) => {
                                                    const newItems = [...editedRfq.items];
                                                    newItems[index].unitPrice = e.target.value;
                                                    setEditedRfq({ ...editedRfq, items: newItems });
                                                }}
                                                style={{
                                                    width: '100%',
                                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                                    borderRadius: '6px',
                                                    padding: '6px 8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none'
                                                }}
                                            />
                                        ) : (
                                            <p style={{ fontSize: '14px', fontWeight: '500', margin: 0 }}>
                                                ${item.unitPrice || 'N/A'}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 4px 0' }}>Delivery</p>
                                        {isEditing ? (
                                            <input
                                                type="number"
                                                value={item.deliveryDays}
                                                onChange={(e) => {
                                                    const newItems = [...editedRfq.items];
                                                    newItems[index].deliveryDays = parseInt(e.target.value) || 0;
                                                    setEditedRfq({ ...editedRfq, items: newItems });
                                                }}
                                                style={{
                                                    width: '60px',
                                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                                    borderRadius: '6px',
                                                    padding: '6px 8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none'
                                                }}
                                            />
                                        ) : (
                                            <p style={{ fontSize: '14px', fontWeight: '500', margin: 0 }}>
                                                {item.deliveryDays || 'N/A'} days
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
