import React, { useState } from 'react';
import { X, Upload, Calendar, DollarSign, FileText, AlertCircle } from 'lucide-react';
import FormInput from '../common/FormInput';
import { useFormValidation } from '../../hooks/useFormValidation';
import { contractSchema } from '../../utils/validationSchemas';

export default function AddContractForm({ vendors, onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        title: '',
        vendorId: '',
        startDate: '',
        endDate: '',
        value: '',
        renewalTerms: '',
        paymentTerms: '',
        penaltyClauses: '',
        serviceScope: '',
        contractFile: null
    });

    const { errors, touched, validateField, validate, touchField, getFieldError, hasFieldError } = useFormValidation(contractSchema);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        validateField(name, value, formData);
    };

    const handleBlur = (e) => {
        touchField(e.target.name);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFormData(prev => ({ ...prev, contractFile: file }));
        validateField('contractFile', file, formData);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Convert value to number
        const submitData = {
            ...formData,
            value: parseFloat(formData.value)
        };

        const validation = await validate(submitData);

        if (validation.isValid) {
            setIsSubmitting(true);
            try {
                await onSubmit(submitData);
            } catch (error) {
                console.error('Submission error:', error);
                alert('Error submitting contract. Please try again.');
            } finally {
                setIsSubmitting(false);
            }
        } else {
            alert('Please fix validation errors before submitting');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="glass-card p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Add New Contract</h2>
                    <button
                        onClick={onCancel}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X className="text-gray-400" size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Contract Title */}
                    <FormInput
                        label="Contract Title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={getFieldError('title')}
                        touched={touched.title}
                        required
                        placeholder="e.g., IT Services Agreement 2024"
                    />

                    {/* Vendor Selection */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-300">
                            Vendor <span className="text-red-400">*</span>
                        </label>
                        <select
                            name="vendorId"
                            value={formData.vendorId}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                        >
                            <option value="">Select a vendor...</option>
                            {vendors?.map(vendor => (
                                <option key={vendor.id} value={vendor.id}>
                                    {vendor.name}
                                </option>
                            ))}
                        </select>
                        {hasFieldError('vendorId') && (
                            <div className="flex items-start gap-2 text-sm text-red-400">
                                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                                <span>{getFieldError('vendorId')}</span>
                            </div>
                        )}
                    </div>

                    {/* Date Range */}
                    <div className="grid grid-cols-2 gap-4">
                        <FormInput
                            label="Start Date"
                            name="startDate"
                            type="date"
                            value={formData.startDate}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={getFieldError('startDate')}
                            touched={touched.startDate}
                            required
                        />
                        <FormInput
                            label="End Date"
                            name="endDate"
                            type="date"
                            value={formData.endDate}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={getFieldError('endDate')}
                            touched={touched.endDate}
                            required
                        />
                    </div>

                    {/* Contract Value */}
                    <FormInput
                        label="Contract Value (USD)"
                        name="value"
                        type="number"
                        step="0.01"
                        value={formData.value}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={getFieldError('value')}
                        touched={touched.value}
                        required
                        placeholder="0.00"
                    />

                    {/* Service Scope */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-300">
                            Service Scope <span className="text-red-400">*</span>
                        </label>
                        <textarea
                            name="serviceScope"
                            value={formData.serviceScope}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            rows={3}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 resize-none"
                            placeholder="Describe the services covered under this contract..."
                        />
                        {hasFieldError('serviceScope') && (
                            <div className="flex items-start gap-2 text-sm text-red-400">
                                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                                <span>{getFieldError('serviceScope')}</span>
                            </div>
                        )}
                    </div>

                    {/* Payment Terms */}
                    <FormInput
                        label="Payment Terms"
                        name="paymentTerms"
                        value={formData.paymentTerms}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={getFieldError('paymentTerms')}
                        touched={touched.paymentTerms}
                        placeholder="e.g., Net 30, Monthly installments, etc."
                        helpText="Specify payment schedule and conditions"
                    />

                    {/* Renewal Terms */}
                    <FormInput
                        label="Renewal Terms"
                        name="renewalTerms"
                        value={formData.renewalTerms}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={getFieldError('renewalTerms')}
                        touched={touched.renewalTerms}
                        placeholder="e.g., Auto-renewal, 90-day notice required, etc."
                        helpText="Describe renewal conditions"
                    />

                    {/* Penalty Clauses */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-300">
                            Penalty Clauses
                        </label>
                        <textarea
                            name="penaltyClauses"
                            value={formData.penaltyClauses}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            rows={2}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 resize-none"
                            placeholder="Specify any penalty terms for SLA breaches, delayed delivery, etc."
                        />
                    </div>

                    {/* File Upload */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-300">
                            Contract Document (PDF)
                        </label>
                        <div className="relative">
                            <input
                                type="file"
                                accept=".pdf"
                                onChange={handleFileChange}
                                className="hidden"
                                id="contractFile"
                            />
                            <label
                                htmlFor="contractFile"
                                className="flex items-center justify-center gap-3 p-6 border-2 border-dashed border-white/20 rounded-xl hover:border-white/40 hover:bg-white/5 transition-all cursor-pointer"
                            >
                                <Upload size={24} className="text-gray-400" />
                                <div className="text-center">
                                    <p className="text-white font-medium">
                                        {formData.contractFile ? formData.contractFile.name : 'Click to upload PDF'}
                                    </p>
                                    <p className="text-sm text-gray-400">Max file size: 10MB</p>
                                </div>
                            </label>
                        </div>
                        {hasFieldError('contractFile') && (
                            <div className="flex items-start gap-2 text-sm text-red-400">
                                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                                <span>{getFieldError('contractFile')}</span>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-primary flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <FileText size={18} />
                                    Create Contract
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
