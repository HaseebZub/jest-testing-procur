import React, { useState, useEffect } from 'react';
import { X, Calculator, Upload, FileText, Paperclip } from 'lucide-react';

/**
 * Quotation Form Component
 * Form for submitting quotations with validations and auto-calculations
 */
export function QuotationForm({ rfq, onClose, onSubmit }) {
    const [formData, setFormData] = useState({
        items: rfq.items?.map(item => ({
            itemId: item.id,
            itemName: item.name,
            requestedQty: item.quantity,
            availableQty: '',
            unitPrice: '',
            deliveryDays: '',
            taxPercent: '0',  // Default to 0 to avoid validation issues
            additionalFees: '0',
            notes: ''
        })) || [],
        paymentTerms: '',
        overallNotes: '',
        attachments: []  // Changed from singular to plural for multiple file support
    });

    const [errors, setErrors] = useState({});
    const [universalError, setUniversalError] = useState('');
    const [totals, setTotals] = useState({
        subtotal: 0,
        tax: 0,
        fees: 0,
        total: 0
    });

    // Auto-calculate totals whenever form data changes
    useEffect(() => {
        calculateTotals();
    }, [formData.items]);

    const calculateTotals = () => {
        let subtotal = 0;
        let totalTax = 0;
        let totalFees = 0;

        formData.items.forEach(item => {
            const qty = parseFloat(item.availableQty) || 0;
            const price = parseFloat(item.unitPrice) || 0;
            const tax = parseFloat(item.taxPercent) || 0;
            const fees = parseFloat(item.additionalFees) || 0;

            const itemSubtotal = qty * price;
            const itemTax = (itemSubtotal * tax) / 100;

            subtotal += itemSubtotal;
            totalTax += itemTax;
            totalFees += fees;
        });

        const total = subtotal + totalTax + totalFees;

        setTotals({
            subtotal: subtotal.toFixed(2),
            tax: totalTax.toFixed(2),
            fees: totalFees.toFixed(2),
            total: total.toFixed(2)
        });
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;
        setFormData({ ...formData, items: newItems });

        // Clear error for this field
        if (errors[`items.${index}.${field}`]) {
            const newErrors = { ...errors };
            delete newErrors[`items.${index}.${field}`];
            setErrors(newErrors);
        }
    };

    const handleChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field]) {
            const newErrors = { ...errors };
            delete newErrors[field];
            setErrors(newErrors);
        }
        // Clear universal error when user starts fixing issues
        if (universalError) {
            setUniversalError('');
        }
    };

    // On-blur validation for individual item fields
    const handleItemBlur = (index, field) => {
        const item = formData.items[index];
        const newErrors = { ...errors };

        if (field === 'availableQty') {
            if (!item.availableQty || item.availableQty.toString().trim() === '') {
                newErrors[`items.${index}.availableQty`] = 'Fill this field (must)';
            } else if (parseFloat(item.availableQty) <= 0) {
                newErrors[`items.${index}.availableQty`] = 'Quantity must be greater than 0';
            } else if (parseFloat(item.availableQty) < item.requestedQty) {
                newErrors[`items.${index}.availableQty`] = 'Bid quantity must meet or exceed the RFQ required quantity.';
            } else if (parseFloat(item.availableQty) > 999999) {
                newErrors[`items.${index}.availableQty`] = 'Quantity exceeds reasonable limit.';
            } else {
                delete newErrors[`items.${index}.availableQty`];
            }
        }

        if (field === 'unitPrice') {
            if (!item.unitPrice || item.unitPrice.toString().trim() === '') {
                newErrors[`items.${index}.unitPrice`] = 'Unit price must be a valid number greater than zero.';
            } else if (parseFloat(item.unitPrice) <= 0) {
                newErrors[`items.${index}.unitPrice`] = 'Unit price must be a valid number greater than zero.';
            } else {
                delete newErrors[`items.${index}.unitPrice`];
            }
        }

        if (field === 'deliveryDays') {
            const rfqItem = rfq.items?.[index];
            const rfqMaxDays = rfqItem?.deliveryDays;

            if (!item.deliveryDays || item.deliveryDays.toString().trim() === '') {
                newErrors[`items.${index}.deliveryDays`] = 'Fill this field (must)';
            } else if (parseInt(item.deliveryDays) <= 0) {
                newErrors[`items.${index}.deliveryDays`] = 'Delivery days must be positive';
            } else if (rfqMaxDays && parseInt(item.deliveryDays) > rfqMaxDays) {
                newErrors[`items.${index}.deliveryDays`] = 'Delivery days cannot exceed the RFQ limit.';
            } else {
                delete newErrors[`items.${index}.deliveryDays`];
            }
        }

        setErrors(newErrors);
    };

    const validateForm = () => {
        const newErrors = {};

        // Check if RFQ deadline has passed
        const today = new Date();
        const dueDate = new Date(rfq.dueDate);
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        if (today > dueDate) {
            setUniversalError('This RFQ has passed its deadline. You cannot submit a bid.');
            return false;
        }

        formData.items.forEach((item, index) => {
            const rfqItem = rfq.items?.[index];

            // Validate available quantity - REQUIRED
            if (!item.availableQty || item.availableQty.toString().trim() === '') {
                newErrors[`items.${index}.availableQty`] = 'Fill this field (must)';
            } else if (parseFloat(item.availableQty) <= 0) {
                newErrors[`items.${index}.availableQty`] = 'Quantity must be greater than 0';
            } else if (parseFloat(item.availableQty) < item.requestedQty) {
                // NEW: Vendor must bid at least the requested quantity
                newErrors[`items.${index}.availableQty`] = 'Bid quantity must meet or exceed the RFQ required quantity.';
            } else if (parseFloat(item.availableQty) > 999999) {
                // NEW: Prevent absurd quantities
                newErrors[`items.${index}.availableQty`] = 'Quantity exceeds reasonable limit.';
            }

            // Validate unit price - REQUIRED
            if (!item.unitPrice || item.unitPrice.toString().trim() === '') {
                newErrors[`items.${index}.unitPrice`] = 'Unit price must be a valid number greater than zero.';
            } else if (parseFloat(item.unitPrice) <= 0) {
                newErrors[`items.${index}.unitPrice`] = 'Unit price must be a valid number greater than zero.';
            }

            // Validate delivery days - REQUIRED
            const rfqMaxDays = rfqItem?.deliveryDays;

            if (!item.deliveryDays || item.deliveryDays.toString().trim() === '') {
                newErrors[`items.${index}.deliveryDays`] = 'Fill this field (must)';
            } else if (parseInt(item.deliveryDays) <= 0) {
                newErrors[`items.${index}.deliveryDays`] = 'Delivery days must be positive';
            } else if (rfqMaxDays && parseInt(item.deliveryDays) > rfqMaxDays) {
                // NEW: Check against RFQ's maximum delivery days
                newErrors[`items.${index}.deliveryDays`] = 'Delivery days cannot exceed the RFQ limit.';
            }

            // Validate tax - REQUIRED (can be 0 but must be filled)
            if (!item.taxPercent && item.taxPercent !== '0' && item.taxPercent !== 0) {
                newErrors[`items.${index}.taxPercent`] = 'Fill this field (must)';
            } else if (parseFloat(item.taxPercent) < 0) {
                newErrors[`items.${index}.taxPercent`] = 'Tax cannot be negative';
            }

            // Validate fees - Optional but must be >= 0 if filled
            if (item.additionalFees && parseFloat(item.additionalFees) < 0) {
                newErrors[`items.${index}.additionalFees`] = 'Fees cannot be negative';
            }
        });

        // Validate payment terms - REQUIRED
        if (!formData.paymentTerms || formData.paymentTerms.trim() === '') {
            newErrors.paymentTerms = 'Fill this field (must)';
        }

        setErrors(newErrors);

        // Set universal error if there are validation errors
        if (Object.keys(newErrors).length > 0) {
            setUniversalError('Please fix the highlighted errors before submitting your bid.');
            return false;
        }

        setUniversalError('');
        return true;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('🔍 Validating form before submission...');

        if (validateForm()) {
            console.log('✅ Form validation passed');
            const quotationData = {
                rfqId: rfq.id,
                items: formData.items,
                paymentTerms: formData.paymentTerms,
                notes: formData.overallNotes,
                attachments: formData.attachments,
                totals: totals,
                submittedAt: new Date().toISOString()
            };

            onSubmit(quotationData);
        } else {
            console.log('❌ Form validation failed. Errors:', errors);
            // Don't show alert - errors are already displayed below each field with red borders
        }
    };

    const paymentTermsOptions = [
        { value: 'net-30', label: 'Net 30 days' },
        { value: 'net-60', label: 'Net 60 days' },
        { value: 'net-90', label: 'Net 90 days' },
        { value: 'advance', label: 'Advance Payment' },
        { value: 'cod', label: 'Cash on Delivery' },
        { value: 'custom', label: 'Custom Terms' }
    ];

    const handleOverlayClick = (e) => {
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
                animation: 'fadeIn 0.3s ease',
                overflowY: 'auto'
            }}
            onClick={handleOverlayClick}
        >
            <div
                style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: '1000px',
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
                            Submit Quotation
                        </h2>
                        <p style={{
                            fontSize: '14px',
                            color: 'rgba(59, 130, 246, 0.8)',
                            fontWeight: '600',
                            fontFamily: 'Monaco, monospace',
                            margin: 0
                        }}>
                            {rfq.title} - {rfq.rfqNumber}
                        </p>
                    </div>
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

                {/* Form */}
                <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
                    {/* Universal Error Banner */}
                    {universalError && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '16px 20px',
                            marginBottom: '24px',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid #ef4444',
                            borderRadius: '12px',
                            color: '#ef4444',
                            fontSize: '14px',
                            fontWeight: '600'
                        }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="12" y1="8" x2="12" y2="12"></line>
                                <line x1="12" y1="16" x2="12.01" y2="16"></line>
                            </svg>
                            <span>{universalError}</span>
                        </div>
                    )}
                    {/* Items Section */}
                    <div style={{ marginBottom: '28px' }}>
                        <h3 style={{
                            fontSize: '18px',
                            fontWeight: '700',
                            color: '#ffffff',
                            marginBottom: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <Calculator size={20} style={{ color: '#3b82f6' }} />
                            Item Quotations
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {formData.items.map((item, index) => (
                                <div key={index} style={{
                                    padding: '24px',
                                    background: 'rgba(59, 130, 246, 0.05)',
                                    border: '1px solid rgba(59, 130, 246, 0.2)',
                                    borderRadius: '16px'
                                }}>
                                    <h4 style={{
                                        fontSize: '16px',
                                        fontWeight: '700',
                                        color: '#ffffff',
                                        margin: '0 0 4px 0'
                                    }}>
                                        {item.itemName}
                                    </h4>
                                    <p style={{
                                        fontSize: '13px',
                                        color: 'rgba(255, 255, 255, 0.6)',
                                        margin: '0 0 20px 0'
                                    }}>
                                        Requested: {item.requestedQty} units
                                    </p>

                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                        gap: '16px',
                                        marginBottom: '16px'
                                    }}>
                                        {/* Available Quantity */}
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                color: 'rgba(255, 255, 255, 0.8)',
                                                marginBottom: '6px'
                                            }}>
                                                Available Quantity *
                                            </label>
                                            <input
                                                type="number"
                                                value={item.availableQty}
                                                onChange={(e) => handleItemChange(index, 'availableQty', e.target.value)}
                                                placeholder="Enter quantity"
                                                min="1"
                                                max="999999"
                                                step="1"
                                                required
                                                style={{
                                                    width: '100%',
                                                    padding: '10px 14px',
                                                    background: 'rgba(255, 255, 255, 0.05)',
                                                    border: errors[`items.${index}.availableQty`] ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
                                                    borderRadius: '8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => {
                                                    handleItemBlur(index, 'availableQty');
                                                    e.target.style.borderColor = errors[`items.${index}.availableQty`] ? '#ef4444' : 'rgba(255, 255, 255, 0.1)';
                                                }}
                                            />
                                            {errors[`items.${index}.availableQty`] && (
                                                <span style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px', display: 'block' }}>
                                                    {errors[`items.${index}.availableQty`]}
                                                </span>
                                            )}
                                        </div>

                                        {/* Unit Price */}
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                color: 'rgba(255, 255, 255, 0.8)',
                                                marginBottom: '6px'
                                            }}>
                                                Unit Price (Rs.) *
                                            </label>
                                            <input
                                                type="number"
                                                value={item.unitPrice}
                                                onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                                                placeholder="0.00"
                                                min="0.01"
                                                step="0.01"
                                                required
                                                style={{
                                                    width: '100%',
                                                    padding: '10px 14px',
                                                    background: 'rgba(255, 255, 255, 0.05)',
                                                    border: errors[`items.${index}.unitPrice`] ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
                                                    borderRadius: '8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => {
                                                    handleItemBlur(index, 'unitPrice');
                                                    e.target.style.borderColor = errors[`items.${index}.unitPrice`] ? '#ef4444' : 'rgba(255, 255, 255, 0.1)';
                                                }}
                                            />
                                            {errors[`items.${index}.unitPrice`] && (
                                                <span style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px', display: 'block' }}>
                                                    {errors[`items.${index}.unitPrice`]}
                                                </span>
                                            )}
                                        </div>

                                        {/* Delivery Days */}
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                color: 'rgba(255, 255, 255, 0.8)',
                                                marginBottom: '6px'
                                            }}>
                                                Delivery Days *
                                            </label>
                                            <input
                                                type="number"
                                                value={item.deliveryDays}
                                                onChange={(e) => handleItemChange(index, 'deliveryDays', e.target.value)}
                                                placeholder="Number of days"
                                                min="1"
                                                step="1"
                                                required
                                                style={{
                                                    width: '100%',
                                                    padding: '10px 14px',
                                                    background: 'rgba(255, 255, 255, 0.05)',
                                                    border: errors[`items.${index}.deliveryDays`] ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
                                                    borderRadius: '8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => {
                                                    handleItemBlur(index, 'deliveryDays');
                                                    e.target.style.borderColor = errors[`items.${index}.deliveryDays`] ? '#ef4444' : 'rgba(255, 255, 255, 0.1)';
                                                }}
                                            />
                                            {errors[`items.${index}.deliveryDays`] && (
                                                <span style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px', display: 'block' }}>
                                                    {errors[`items.${index}.deliveryDays`]}
                                                </span>
                                            )}
                                        </div>

                                        {/* Tax Percent */}
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                color: 'rgba(255, 255, 255, 0.8)',
                                                marginBottom: '6px'
                                            }}>
                                                Tax (%) *
                                            </label>
                                            <input
                                                type="number"
                                                value={item.taxPercent}
                                                onChange={(e) => handleItemChange(index, 'taxPercent', e.target.value)}
                                                placeholder="0"
                                                min="0"
                                                step="0.1"
                                                required
                                                style={{
                                                    width: '100%',
                                                    padding: '10px 14px',
                                                    background: 'rgba(255, 255, 255, 0.05)',
                                                    border: errors[`items.${index}.taxPercent`] ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
                                                    borderRadius: '8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => e.target.style.borderColor = errors[`items.${index}.taxPercent`] ? '#ef4444' : 'rgba(255, 255, 255, 0.1)'}
                                            />
                                            {errors[`items.${index}.taxPercent`] && (
                                                <span style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px', display: 'block' }}>
                                                    {errors[`items.${index}.taxPercent`]}
                                                </span>
                                            )}
                                        </div>

                                        {/* Additional Fees */}
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                color: 'rgba(255, 255, 255, 0.8)',
                                                marginBottom: '6px'
                                            }}>
                                                Additional Fees (Rs.)
                                            </label>
                                            <input
                                                type="number"
                                                value={item.additionalFees}
                                                onChange={(e) => handleItemChange(index, 'additionalFees', e.target.value)}
                                                placeholder="0.00"
                                                min="0"
                                                step="0.01"
                                                style={{
                                                    width: '100%',
                                                    padding: '10px 14px',
                                                    background: 'rgba(255, 255, 255, 0.05)',
                                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                                    borderRadius: '8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                            />
                                        </div>

                                        {/* Item Total */}
                                        <div style={{
                                            padding: '14px 18px',
                                            background: 'rgba(16, 185, 129, 0.1)',
                                            border: '1px solid rgba(16, 185, 129, 0.3)',
                                            borderRadius: '10px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'center'
                                        }}>
                                            <span style={{
                                                fontSize: '12px',
                                                color: 'rgba(255, 255, 255, 0.6)',
                                                marginBottom: '4px'
                                            }}>
                                                Item Total:
                                            </span>
                                            <span style={{
                                                fontSize: '18px',
                                                fontWeight: '700',
                                                color: '#10b981'
                                            }}>
                                                Rs. {((parseFloat(item.availableQty) || 0) * (parseFloat(item.unitPrice) || 0) *
                                                    (1 + (parseFloat(item.taxPercent) || 0) / 100) +
                                                    (parseFloat(item.additionalFees) || 0)).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Item Notes */}
                                    <div>
                                        <label style={{
                                            display: 'block',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            color: 'rgba(255, 255, 255, 0.8)',
                                            marginBottom: '6px'
                                        }}>
                                            Notes (Optional)
                                        </label>
                                        <textarea
                                            value={item.notes}
                                            onChange={(e) => handleItemChange(index, 'notes', e.target.value)}
                                            placeholder="Any specific notes for this item..."
                                            rows="2"
                                            style={{
                                                width: '100%',
                                                padding: '10px 14px',
                                                background: 'rgba(255, 255, 255, 0.05)',
                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                borderRadius: '8px',
                                                color: '#ffffff',
                                                fontSize: '14px',
                                                outline: 'none',
                                                transition: 'all 0.3s ease',
                                                resize: 'vertical',
                                                fontFamily: 'inherit'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                            onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment Terms */}
                    <div style={{ marginBottom: '28px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '14px',
                            fontWeight: '700',
                            color: '#ffffff',
                            marginBottom: '8px'
                        }}>
                            Payment Terms *
                        </label>
                        <select
                            value={formData.paymentTerms}
                            onChange={(e) => handleChange('paymentTerms', e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '12px 14px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: errors.paymentTerms ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '10px',
                                color: '#ffffff',
                                fontSize: '14px',
                                outline: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                            onBlur={(e) => e.target.style.borderColor = errors.paymentTerms ? '#ef4444' : 'rgba(255, 255, 255, 0.1)'}
                        >
                            <option value="" style={{ background: '#1a1a1a', color: '#999' }}>Select payment terms</option>
                            {paymentTermsOptions.map(opt => (
                                <option key={opt.value} value={opt.value} style={{ background: '#1a1a1a', color: '#fff' }}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        {errors.paymentTerms && (
                            <span style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px', display: 'block' }}>
                                {errors.paymentTerms}
                            </span>
                        )}
                    </div>

                    {/* Overall Notes */}
                    <div style={{ marginBottom: '28px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '14px',
                            fontWeight: '700',
                            color: '#ffffff',
                            marginBottom: '8px'
                        }}>
                            Overall Notes (Optional)
                        </label>
                        <textarea
                            value={formData.overallNotes}
                            onChange={(e) => handleChange('overallNotes', e.target.value)}
                            placeholder="Add any general notes or comments..."
                            rows="4"
                            style={{
                                width: '100%',
                                padding: '12px 14px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '10px',
                                color: '#ffffff',
                                fontSize: '14px',
                                outline: 'none',
                                transition: 'all 0.3s ease',
                                resize: 'vertical',
                                fontFamily: 'inherit'
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                            onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                        />
                    </div>

                    {/* File Attachments */}
                    <div style={{ marginBottom: '28px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '14px',
                            fontWeight: '700',
                            color: '#ffffff',
                            marginBottom: '8px'
                        }}>
                            <Paperclip size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                            Attachments (Optional)
                        </label>
                        <p style={{
                            fontSize: '12px',
                            color: 'rgba(255, 255, 255, 0.5)',
                            marginBottom: '12px'
                        }}>
                            Upload supporting documents (PDF, DOC, DOCX, XLSX - Max 10MB each)
                        </p>

                        <input
                            type="file"
                            id="quotation-files"
                            multiple
                            accept=".pdf,.doc,.docx,.xlsx,.xls"
                            onChange={(e) => {
                                const files = Array.from(e.target.files);
                                const validFiles = files.filter(file => {
                                    const maxSize = 10 * 1024 * 1024; // 10MB
                                    if (file.size > maxSize) {
                                        alert(`File "${file.name}" is too large. Maximum size is 10MB.`);
                                        return false;
                                    }
                                    return true;
                                });
                                setFormData({ ...formData, attachments: [...formData.attachments, ...validFiles] });
                                e.target.value = ''; // Reset input
                            }}
                            style={{ display: 'none' }}
                        />

                        <label
                            htmlFor="quotation-files"
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '32px 24px',
                                background: 'rgba(59, 130, 246, 0.05)',
                                border: '2px dashed rgba(59, 130, 246, 0.3)',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
                                e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(59, 130, 246, 0.05)';
                                e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.3)';
                            }}
                        >
                            <Upload size={32} style={{ color: '#3b82f6', marginBottom: '12px' }} />
                            <span style={{
                                fontSize: '14px',
                                fontWeight: '600',
                                color: '#ffffff',
                                marginBottom: '4px'
                            }}>
                                Click to upload or drag and drop
                            </span>
                            <span style={{
                                fontSize: '12px',
                                color: 'rgba(255, 255, 255, 0.5)'
                            }}>
                                PDF, DOC, DOCX, XLSX (max 10MB each)
                            </span>
                        </label>

                        {/* Display uploaded files */}
                        {formData.attachments.length > 0 && (
                            <div style={{
                                marginTop: '16px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px'
                            }}>
                                {formData.attachments.map((file, index) => (
                                    <div key={index} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '12px 16px',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '8px'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                            <FileText size={20} style={{ color: '#3b82f6' }} />
                                            <div style={{ flex: 1 }}>
                                                <p style={{
                                                    fontSize: '13px',
                                                    fontWeight: '600',
                                                    color: '#ffffff',
                                                    margin: 0,
                                                    wordBreak: 'break-all'
                                                }}>
                                                    {file.name}
                                                </p>
                                                <p style={{
                                                    fontSize: '11px',
                                                    color: 'rgba(255, 255, 255, 0.5)',
                                                    margin: '2px 0 0 0'
                                                }}>
                                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const newAttachments = formData.attachments.filter((_, i) => i !== index);
                                                setFormData({ ...formData, attachments: newAttachments });
                                            }}
                                            style={{
                                                padding: '6px',
                                                background: 'rgba(239, 68, 68, 0.1)',
                                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                                borderRadius: '6px',
                                                color: '#ef4444',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                                                e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                                                e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
                                            }}
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Totals Summary */}
                    <div style={{
                        padding: '24px',
                        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(139, 92, 246, 0.08))',
                        border: '1px solid rgba(59, 130, 246, 0.3)',
                        borderRadius: '16px',
                        marginBottom: '24px'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            marginBottom: '16px'
                        }}>
                            <Calculator size={22} style={{ color: '#3b82f6' }} />
                            <h3 style={{
                                fontSize: '18px',
                                fontWeight: '700',
                                color: '#ffffff',
                                margin: 0
                            }}>
                                Quotation Summary
                            </h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '12px 16px',
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '8px'
                            }}>
                                <span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.7)' }}>Subtotal:</span>
                                <span style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff' }}>
                                    Rs. {parseFloat(totals.subtotal).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '12px 16px',
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '8px'
                            }}>
                                <span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.7)' }}>Tax:</span>
                                <span style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff' }}>
                                    Rs. {parseFloat(totals.tax).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '12px 16px',
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '8px'
                            }}>
                                <span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.7)' }}>Additional Fees:</span>
                                <span style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff' }}>
                                    Rs. {parseFloat(totals.fees).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '16px 20px',
                                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.15))',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                borderRadius: '12px',
                                marginTop: '8px'
                            }}>
                                <span style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff' }}>Total Amount:</span>
                                <span style={{ fontSize: '24px', fontWeight: '800', color: '#10b981' }}>
                                    Rs. {parseFloat(totals.total).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>
                    </div>
                </form>

                {/* Footer */}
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
                        type="button"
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
                        Cancel
                    </button>
                    <button
                        type="submit"
                        onClick={handleSubmit}
                        style={{
                            padding: '12px 32px',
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
                </div>
            </div>
        </div>
    );
}

export default QuotationForm;
