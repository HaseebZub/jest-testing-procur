import React, { useState } from 'react';
import {
    ArrowRight,
    ArrowLeft,
    Save,
    X,
    Plus,
    Trash2,
    Calendar,
    FileText,
    Package,
    CheckCircle
} from 'lucide-react';

export default function RFQCreationWizardNew({ onComplete, onCancel }) {
    const [step, setStep] = useState(1);
    const [errors, setErrors] = useState({});
    const [itemErrors, setItemErrors] = useState({});
    const [touchedFields, setTouchedFields] = useState({});
    const [formData, setFormData] = useState({
        title: '',
        dueDate: '',
        priority: 'Normal',
        description: '',
        attachments: [],
        items: [
            {
                id: 1,
                itemId: '',
                itemName: '',
                quantity: 1,
                unit: 'pcs',
                unitPrice: '',
                deliveryDays: 1,
                taxPercent: 0,
                additionalFees: 0
            }
        ]
    });

    // Get today's date in YYYY-MM-DD format for min date attribute
    const getTodayDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    // Validation helper functions
    const validateTitle = (title) => {
        if (!title || !title.trim()) {
            return 'RFQ Title is required';
        }
        // Check if title contains at least one letter
        const hasLetters = /[a-zA-Z]/.test(title);
        if (!hasLetters) {
            return 'Title must contain letters. Numbers-only titles are not allowed.';
        }
        return null;
    };

    const validateItemName = (itemName) => {
        if (!itemName || !itemName.trim()) {
            return 'Item name is required.';
        }
        // Check if item name contains at least one letter
        const hasLetters = /[a-zA-Z]/.test(itemName);
        if (!hasLetters) {
            return 'Item name must include alphabets.';
        }
        return null;
    };

    const validateDate = (date) => {
        if (!date) return 'Due Date is required';
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
            return 'Date cannot be in the past.';
        }
        return null;
    };

    const validateQuantity = (quantity) => {
        if (!quantity || quantity < 1) {
            return 'Item quantity must be at least 1.';
        }
        return null;
    };

    const validatePrice = (price) => {
        // Price is optional, but if provided must be valid
        if (price !== '' && price !== null && price !== undefined) {
            // Convert to string to check for invalid patterns
            const priceStr = String(price).trim();

            // Empty string after trim is invalid if original was not empty
            if (priceStr === '') {
                return 'Enter a valid price amount.';
            }

            // Check for invalid characters (anything other than digits and decimal point)
            // This will catch: letters (abc), dashes (--), special characters, etc.
            if (/[^0-9.]/.test(priceStr)) {
                return 'Enter a valid price amount.';
            }

            // Check for multiple decimal points (e.g., 12.50.30)
            const decimalCount = (priceStr.match(/\./g) || []).length;
            if (decimalCount > 1) {
                return 'Enter a valid price amount.';
            }

            // Check if it starts or ends with decimal point (e.g., .50 or 50.)
            if (priceStr.startsWith('.') || priceStr.endsWith('.')) {
                return 'Enter a valid price amount.';
            }

            const numPrice = parseFloat(priceStr);
            if (isNaN(numPrice) || numPrice < 0) {
                return 'Enter a valid price amount.';
            }
        }
        return null;
    };

    const validateItem = (item) => {
        const itemErrors = {};

        // Validate item name with alphabet requirement
        const itemNameError = validateItemName(item.itemName);
        if (itemNameError) {
            itemErrors.itemName = itemNameError;
        }

        const qtyError = validateQuantity(item.quantity);
        if (qtyError) itemErrors.quantity = qtyError;

        const priceError = validatePrice(item.unitPrice);
        if (priceError) itemErrors.unitPrice = priceError;

        return Object.keys(itemErrors).length > 0 ? itemErrors : null;
    };

    const clearFieldError = (field) => {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
        });
    };

    const clearItemError = (itemId, field) => {
        setItemErrors(prev => {
            const newErrors = { ...prev };
            if (newErrors[itemId]) {
                delete newErrors[itemId][field];
                if (Object.keys(newErrors[itemId]).length === 0) {
                    delete newErrors[itemId];
                }
            }
            return newErrors;
        });
    };

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error on change
        clearFieldError(field);
    };

    const handleFieldBlur = (field) => {
        setTouchedFields(prev => ({ ...prev, [field]: true }));

        // Validate on blur
        if (field === 'dueDate') {
            const error = validateDate(formData.dueDate);
            if (error) {
                setErrors(prev => ({ ...prev, dueDate: error }));
            }
        }
    };

    const updateItem = (id, field, value) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.map(item =>
                item.id === id ? { ...item, [field]: value } : item
            )
        }));
        // Clear error on change
        clearItemError(id, field);
    };

    const handleItemBlur = (item, field) => {
        // Validate on blur
        if (field === 'quantity') {
            const error = validateQuantity(item.quantity);
            if (error) {
                setItemErrors(prev => ({
                    ...prev,
                    [item.id]: { ...prev[item.id], quantity: error }
                }));
            }
        } else if (field === 'unitPrice') {
            const error = validatePrice(item.unitPrice);
            if (error) {
                setItemErrors(prev => ({
                    ...prev,
                    [item.id]: { ...prev[item.id], unitPrice: error }
                }));
            }
        }
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [
                ...prev.items,
                {
                    id: Date.now(),
                    itemId: '',
                    itemName: '',
                    quantity: 1,
                    unit: 'pcs',
                    unitPrice: '',
                    deliveryDays: 1,
                    taxPercent: 0,
                    additionalFees: 0
                }
            ]
        }));
    };

    const removeItem = (id) => {
        if (formData.items.length === 1) return;
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter(item => item.id !== id)
        }));
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files).slice(0, 5); // Max 5 files
        setFormData(prev => ({ ...prev, attachments: files }));
    };

    const removeFile = (index) => {
        setFormData(prev => ({
            ...prev,
            attachments: prev.attachments.filter((_, i) => i !== index)
        }));
    };

    const handleNext = () => {
        const newErrors = {};
        const newItemErrors = {};

        // Validation for Step 1
        if (step === 1) {
            const titleError = validateTitle(formData.title);
            if (titleError) {
                newErrors.title = titleError;
            }

            const dateError = validateDate(formData.dueDate);
            if (dateError) {
                newErrors.dueDate = dateError;
            }

            if (!formData.description.trim()) {
                newErrors.description = 'Description is required';
            }

            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }
        }

        // Validation for Step 2
        if (step === 2) {
            let hasErrors = false;

            formData.items.forEach(item => {
                const itemValidationErrors = validateItem(item);
                if (itemValidationErrors) {
                    newItemErrors[item.id] = itemValidationErrors;
                    hasErrors = true;
                }
            });

            if (hasErrors) {
                setItemErrors(newItemErrors);
                newErrors.items = 'Please fix all item validation errors before proceeding.';
                setErrors(newErrors);
                return;
            }
        }

        setErrors({});
        setItemErrors({});
        if (step < 3) setStep(step + 1);
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    const handleSubmit = () => {
        const finalData = {
            ...formData,
            id: `RFQ-${Math.floor(Math.random() * 10000)}`,
            createdAt: new Date().toISOString(),
            status: 'Open'
        };
        onComplete(finalData);
    };

    return (
        <div style={{
            backgroundColor: '#1a1a2e',
            border: '2px solid #3b82f6',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 8px 32px rgba(59, 130, 246, 0.3)',
            minHeight: '600px',
            color: '#ffffff'
        }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '32px',
                paddingBottom: '16px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
                <div>
                    <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                        Create New RFQ
                    </h2>
                    <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '4px' }}>
                        Step {step} of 3
                    </p>
                </div>
                <button
                    onClick={onCancel}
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

            {/* Progress Steps */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '32px'
            }}>
                {/* Step 1 */}
                <div style={{ display: 'flex', alignItems: 'center', color: step >= 1 ? '#3b82f6' : '#6b7280' }}>
                    <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        border: `2px solid ${step >= 1 ? '#3b82f6' : '#6b7280'}`,
                        backgroundColor: step >= 1 ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: '600'
                    }}>1</div>
                    <span style={{ marginLeft: '8px', fontWeight: '500' }}>Details</span>
                </div>

                <div style={{
                    width: '64px',
                    height: '2px',
                    backgroundColor: step >= 2 ? '#3b82f6' : '#374151',
                    margin: '0 16px'
                }} />

                {/* Step 2 */}
                <div style={{ display: 'flex', alignItems: 'center', color: step >= 2 ? '#3b82f6' : '#6b7280' }}>
                    <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        border: `2px solid ${step >= 2 ? '#3b82f6' : '#6b7280'}`,
                        backgroundColor: step >= 2 ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: '600'
                    }}>2</div>
                    <span style={{ marginLeft: '8px', fontWeight: '500' }}>Items</span>
                </div>

                <div style={{
                    width: '64px',
                    height: '2px',
                    backgroundColor: step >= 3 ? '#3b82f6' : '#374151',
                    margin: '0 16px'
                }} />

                {/* Step 3 */}
                <div style={{ display: 'flex', alignItems: 'center', color: step >= 3 ? '#3b82f6' : '#6b7280' }}>
                    <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        border: `2px solid ${step >= 3 ? '#3b82f6' : '#6b7280'}`,
                        backgroundColor: step >= 3 ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: '600'
                    }}>3</div>
                    <span style={{ marginLeft: '8px', fontWeight: '500' }}>Review</span>
                </div>
            </div>

            {/* Step Content */}
            <div style={{ minHeight: '300px' }}>
                {/* Step 1 - Basic Details */}
                {step === 1 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            {/* RFQ Title */}
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                                    Request for Quotation – Title *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <FileText style={{ position: 'absolute', left: '12px', top: '12px', color: '#6b7280' }} size={18} />
                                    <input
                                        type="text"
                                        placeholder="e.g., Q4 Office Supplies"
                                        value={formData.title}
                                        onChange={(e) => {
                                            updateFormData('title', e.target.value);
                                            if (errors.title) setErrors(prev => ({ ...prev, title: null }));
                                        }}
                                        style={{
                                            width: '100%',
                                            backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                            border: `1px solid ${errors.title ? '#ef4444' : 'rgba(255, 255, 255, 0.1)'}`,
                                            borderRadius: '8px',
                                            padding: '10px 10px 10px 40px',
                                            color: '#ffffff',
                                            fontSize: '14px',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                                {errors.title && (
                                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            {/* Due Date */}
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                                    Due Date *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <Calendar style={{ position: 'absolute', left: '12px', top: '12px', color: '#6b7280' }} size={18} />
                                    <input
                                        type="date"
                                        min={getTodayDate()}
                                        value={formData.dueDate}
                                        onChange={(e) => {
                                            updateFormData('dueDate', e.target.value);
                                        }}
                                        onBlur={() => handleFieldBlur('dueDate')}
                                        style={{
                                            width: '100%',
                                            backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                            border: `1px solid ${errors.dueDate ? '#ef4444' : touchedFields.dueDate && formData.dueDate && !errors.dueDate ? '#10b981' : 'rgba(255, 255, 255, 0.1)'}`,
                                            borderRadius: '8px',
                                            padding: '10px 10px 10px 40px',
                                            color: '#ffffff',
                                            fontSize: '14px',
                                            outline: 'none',
                                            colorScheme: 'dark'
                                        }}
                                    />
                                </div>
                                {errors.dueDate && (
                                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                                        {errors.dueDate}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Priority */}
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                                Priority
                            </label>
                            <select
                                value={formData.priority}
                                onChange={(e) => updateFormData('priority', e.target.value)}
                                style={{
                                    width: '100%',
                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '8px',
                                    padding: '10px',
                                    color: '#ffffff',
                                    fontSize: '14px',
                                    outline: 'none'
                                }}
                            >
                                <option value="Normal" style={{ backgroundColor: '#1a1a2e', color: '#ffffff' }}>Normal</option>
                                <option value="Critical" style={{ backgroundColor: '#1a1a2e', color: '#ffffff' }}>Critical</option>
                            </select>
                        </div>

                        {/* Description */}
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                                Description *
                            </label>
                            <textarea
                                placeholder="Provide detailed requirements..."
                                value={formData.description}
                                onChange={(e) => {
                                    updateFormData('description', e.target.value);
                                    if (errors.description) setErrors(prev => ({ ...prev, description: null }));
                                }}
                                style={{
                                    width: '100%',
                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                    border: `1px solid ${errors.description ? '#ef4444' : 'rgba(255, 255, 255, 0.1)'}`,
                                    borderRadius: '8px',
                                    padding: '10px',
                                    color: '#ffffff',
                                    fontSize: '14px',
                                    outline: 'none',
                                    minHeight: '120px',
                                    resize: 'vertical',
                                    fontFamily: 'inherit'
                                }}
                            />
                            {errors.description && (
                                <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        {/* Attachments */}
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                                Attachments (Max 5 files)
                            </label>
                            <input
                                type="file"
                                multiple
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                                onChange={handleFileChange}
                                style={{
                                    width: '100%',
                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '8px',
                                    padding: '10px',
                                    color: '#ffffff',
                                    fontSize: '14px',
                                    outline: 'none'
                                }}
                            />
                            {formData.attachments.length > 0 && (
                                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    {formData.attachments.map((file, index) => (
                                        <div key={index} style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                            border: '1px solid rgba(59, 130, 246, 0.3)',
                                            borderRadius: '6px',
                                            padding: '8px 12px'
                                        }}>
                                            <span style={{ fontSize: '13px', color: '#93c5fd' }}>{file.name}</span>
                                            <button
                                                onClick={() => removeFile(index)}
                                                style={{
                                                    background: 'transparent',
                                                    border: 'none',
                                                    color: '#ef4444',
                                                    cursor: 'pointer',
                                                    padding: '4px'
                                                }}
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Step 2 - Items */}
                {step === 2 && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff' }}>Line Items</h3>
                            <button
                                onClick={addItem}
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
                                <Plus size={16} /> Add Item
                            </button>
                        </div>

                        {errors.items && (
                            <div style={{
                                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid #ef4444',
                                borderRadius: '8px',
                                padding: '12px',
                                marginBottom: '16px',
                                color: '#ef4444',
                                fontSize: '14px'
                            }}>
                                {errors.items}
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '400px', overflowY: 'auto' }}>
                            {formData.items.map((item, index) => (
                                <div key={item.id} style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    display: 'flex',
                                    gap: '16px',
                                    alignItems: 'flex-start'
                                }}>
                                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '12px' }}>
                                        {/* Item Name */}
                                        <div>
                                            <label style={{ fontSize: '12px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                                                Item Name *
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Item name"
                                                value={item.itemName}
                                                onChange={(e) => updateItem(item.id, 'itemName', e.target.value)}
                                                style={{
                                                    width: '100%',
                                                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                                                    border: `1px solid ${itemErrors[item.id]?.itemName ? '#ef4444' : item.itemName.trim() && !itemErrors[item.id]?.itemName ? '#10b981' : 'rgba(255, 255, 255, 0.1)'}`,
                                                    borderRadius: '6px',
                                                    padding: '8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none'
                                                }}
                                            />
                                            {itemErrors[item.id]?.itemName && (
                                                <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '2px' }}>
                                                    {itemErrors[item.id].itemName}
                                                </p>
                                            )}
                                        </div>

                                        {/* Quantity */}
                                        <div>
                                            <label style={{ fontSize: '12px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                                                Quantity *
                                            </label>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <div style={{ display: 'flex' }}>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={item.quantity}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            // Only update if value is a valid number >= 1, otherwise keep current value
                                                            if (value === '' || value === null) {
                                                                updateItem(item.id, 'quantity', 1);
                                                            } else {
                                                                const numValue = parseInt(value);
                                                                if (!isNaN(numValue) && numValue >= 1) {
                                                                    updateItem(item.id, 'quantity', numValue);
                                                                }
                                                            }
                                                        }}
                                                        onBlur={() => handleItemBlur(item, 'quantity')}
                                                        style={{
                                                            width: '70%',
                                                            backgroundColor: 'rgba(0, 0, 0, 0.4)',
                                                            border: `1px solid ${itemErrors[item.id]?.quantity ? '#ef4444' : item.quantity >= 1 && !itemErrors[item.id]?.quantity ? '#10b981' : 'rgba(255, 255, 255, 0.1)'}`,
                                                            borderRadius: '6px 0 0 6px',
                                                            padding: '8px',
                                                            color: '#ffffff',
                                                            fontSize: '14px',
                                                            outline: 'none'
                                                        }}
                                                    />
                                                    <input
                                                        type="text"
                                                        value={item.unit}
                                                        onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                                                        style={{
                                                            width: '30%',
                                                            backgroundColor: 'rgba(0, 0, 0, 0.4)',
                                                            border: `1px solid ${itemErrors[item.id]?.quantity ? '#ef4444' : item.quantity >= 1 && !itemErrors[item.id]?.quantity ? '#10b981' : 'rgba(255, 255, 255, 0.1)'}`,
                                                            borderLeft: 'none',
                                                            borderRadius: '0 6px 6px 0',
                                                            padding: '8px',
                                                            color: '#9ca3af',
                                                            fontSize: '14px',
                                                            outline: 'none',
                                                            textAlign: 'center'
                                                        }}
                                                    />
                                                </div>
                                                {itemErrors[item.id]?.quantity && (
                                                    <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '2px' }}>
                                                        {itemErrors[item.id].quantity}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Expected Unit Price */}
                                        <div>
                                            <label style={{ fontSize: '12px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                                                Expected Price
                                            </label>
                                            <input
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                placeholder="0.00"
                                                value={item.unitPrice}
                                                onChange={(e) => updateItem(item.id, 'unitPrice', e.target.value)}
                                                onBlur={() => handleItemBlur(item, 'unitPrice')}
                                                style={{
                                                    width: '100%',
                                                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                                                    border: `1px solid ${itemErrors[item.id]?.unitPrice ? '#ef4444' : item.unitPrice && parseFloat(item.unitPrice) > 0 && !itemErrors[item.id]?.unitPrice ? '#10b981' : 'rgba(255, 255, 255, 0.1)'}`,
                                                    borderRadius: '6px',
                                                    padding: '8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none'
                                                }}
                                            />
                                            {itemErrors[item.id]?.unitPrice && (
                                                <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '2px' }}>
                                                    {itemErrors[item.id].unitPrice}
                                                </p>
                                            )}
                                        </div>

                                        {/* Delivery Days */}
                                        <div>
                                            <label style={{ fontSize: '12px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                                                Delivery (days)
                                            </label>
                                            <input
                                                type="number"
                                                placeholder="7"
                                                value={item.deliveryDays}
                                                onChange={(e) => updateItem(item.id, 'deliveryDays', parseInt(e.target.value) || 1)}
                                                style={{
                                                    width: '100%',
                                                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                                    borderRadius: '6px',
                                                    padding: '8px',
                                                    color: '#ffffff',
                                                    fontSize: '14px',
                                                    outline: 'none'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Delete Button */}
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        disabled={formData.items.length === 1}
                                        style={{
                                            marginTop: '24px',
                                            background: 'transparent',
                                            border: 'none',
                                            color: formData.items.length === 1 ? '#4b5563' : '#ef4444',
                                            cursor: formData.items.length === 1 ? 'not-allowed' : 'pointer',
                                            padding: '4px'
                                        }}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 3 - Review */}
                {step === 3 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '8px',
                            padding: '24px'
                        }}>
                            <h3 style={{
                                fontSize: '18px',
                                fontWeight: '600',
                                color: '#ffffff',
                                marginBottom: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <CheckCircle style={{ color: '#10b981' }} size={20} />
                                Summary
                            </h3>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                                <div>
                                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>Title</p>
                                    <p style={{ color: '#ffffff', fontWeight: '500' }}>{formData.title || 'Untitled RFQ'}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>Due Date</p>
                                    <p style={{ color: '#ffffff', fontWeight: '500' }}>{formData.dueDate || 'Not set'}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>Priority</p>
                                    <span style={{
                                        display: 'inline-block',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        fontSize: '12px',
                                        fontWeight: '500',
                                        backgroundColor: formData.priority === 'Critical' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                        color: formData.priority === 'Critical' ? '#ef4444' : '#f59e0b'
                                    }}>
                                        {formData.priority}
                                    </span>
                                </div>
                                <div>
                                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>Total Items</p>
                                    <p style={{ color: '#ffffff', fontWeight: '500' }}>{formData.items.length}</p>
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '16px' }}>
                                <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Description</p>
                                <p style={{ color: '#d1d5db', fontSize: '14px' }}>{formData.description || 'No description provided.'}</p>
                            </div>

                            {/* Items List */}
                            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '16px', marginTop: '16px' }}>
                                <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '12px' }}>Items</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {formData.items.map((item, index) => (
                                        <div key={item.id} style={{
                                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '6px',
                                            padding: '12px',
                                            display: 'grid',
                                            gridTemplateColumns: '2fr 1fr 1fr',
                                            gap: '12px',
                                            alignItems: 'center'
                                        }}>
                                            <div>
                                                <p style={{ color: '#ffffff', fontSize: '14px', fontWeight: '500' }}>
                                                    {index + 1}. {item.itemName || 'Unnamed Item'}
                                                </p>
                                            </div>
                                            <div>
                                                <p style={{ color: '#9ca3af', fontSize: '12px' }}>Quantity</p>
                                                <p style={{ color: '#ffffff', fontSize: '14px', fontWeight: '500' }}>
                                                    {item.quantity} {item.unit}
                                                </p>
                                            </div>
                                            <div>
                                                <p style={{ color: '#9ca3af', fontSize: '12px' }}>Expected Price</p>
                                                <p style={{ color: '#ffffff', fontSize: '14px', fontWeight: '500' }}>
                                                    {item.unitPrice ? `$${parseFloat(item.unitPrice).toFixed(2)}` : 'Not specified'}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={{
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            border: '1px solid rgba(59, 130, 246, 0.2)',
                            borderRadius: '8px',
                            padding: '16px',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '12px'
                        }}>
                            <Package style={{ color: '#3b82f6', marginTop: '4px' }} size={20} />
                            <div>
                                <p style={{ color: '#93c5fd', fontWeight: '500', fontSize: '14px' }}>Ready to Publish?</p>
                                <p style={{ color: '#bfdbfe', fontSize: '12px', marginTop: '4px', opacity: 0.7 }}>
                                    Once published, this RFQ will be visible to eligible vendors. You can still edit it until the first bid is received.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '32px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
                <button
                    onClick={handleBack}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '500',
                        backgroundColor: 'transparent',
                        border: 'none',
                        color: '#9ca3af',
                        cursor: 'pointer',
                        visibility: step === 1 ? 'hidden' : 'visible'
                    }}
                >
                    <ArrowLeft size={16} /> Back
                </button>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        onClick={onCancel}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: '500',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: '#9ca3af',
                            cursor: 'pointer'
                        }}
                    >
                        Cancel
                    </button>
                    {step < 3 ? (
                        <button
                            onClick={handleNext}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 24px',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '600',
                                backgroundColor: '#3b82f6',
                                border: 'none',
                                color: '#ffffff',
                                cursor: 'pointer'
                            }}
                        >
                            Next Step <ArrowRight size={16} />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 24px',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '600',
                                backgroundColor: '#10b981',
                                border: 'none',
                                color: '#ffffff',
                                cursor: 'pointer',
                                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.2)'
                            }}
                        >
                            <Save size={16} /> Publish RFQ
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
