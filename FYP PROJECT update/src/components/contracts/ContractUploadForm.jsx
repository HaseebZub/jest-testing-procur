import React, { useState } from 'react';
import { Upload, X, FileText, Calendar, DollarSign, User } from 'lucide-react';
import { LoadingSpinner } from '../common/SharedComponents';

export default function ContractUploadForm({ onClose, onUpload }) {
    const [formData, setFormData] = useState({
        vendorName: '',
        contractValue: '',
        startDate: '',
        endDate: '',
        description: '',
        file: null
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    const validate = () => {
        const newErrors = {};
        if (!formData.vendorName) newErrors.vendorName = 'Vendor name is required';
        if (!formData.contractValue) newErrors.contractValue = 'Contract value is required';
        if (!formData.startDate) newErrors.startDate = 'Start date is required';
        if (!formData.endDate) newErrors.endDate = 'End date is required';
        if (new Date(formData.endDate) <= new Date(formData.startDate)) {
            newErrors.endDate = 'End date must be after start date';
        }
        if (!formData.file) newErrors.file = 'Contract file is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        onUpload({ ...formData, id: Math.floor(Math.random() * 1000) });
        setIsSubmitting(false);
        onClose();
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFormData({ ...formData, file: e.dataTransfer.files[0] });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">Upload New Contract</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* File Upload Area */}
                    <div
                        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragActive ? 'border-blue-500 bg-blue-500/10' :
                                errors.file ? 'border-red-500/50 bg-red-500/5' : 'border-white/10 hover:border-white/20'
                            }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                    >
                        {formData.file ? (
                            <div className="flex items-center justify-center gap-3 text-emerald-400">
                                <FileText size={24} />
                                <span className="font-medium">{formData.file.name}</span>
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); setFormData({ ...formData, file: null }); }}
                                    className="p-1 hover:bg-white/10 rounded-full"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ) : (
                            <>
                                <Upload size={40} className="mx-auto text-gray-500 mb-4" />
                                <p className="text-white font-medium mb-1">Drag & Drop contract file here</p>
                                <p className="text-sm text-gray-500 mb-4">PDF, DOCX up to 10MB</p>
                                <label className="btn-secondary inline-block cursor-pointer">
                                    Browse Files
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept=".pdf,.doc,.docx"
                                        onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
                                    />
                                </label>
                            </>
                        )}
                        {errors.file && <p className="text-red-400 text-sm mt-2">{errors.file}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Vendor Name */}
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Vendor Name</label>
                            <div className="relative">
                                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="text"
                                    className={`w-full bg-white/5 border rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none transition-colors ${errors.vendorName ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-blue-500'
                                        }`}
                                    placeholder="Enter vendor name"
                                    value={formData.vendorName}
                                    onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                                />
                            </div>
                            {errors.vendorName && <p className="text-red-400 text-xs">{errors.vendorName}</p>}
                        </div>

                        {/* Contract Value */}
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Contract Value</label>
                            <div className="relative">
                                <DollarSign size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="number"
                                    className={`w-full bg-white/5 border rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none transition-colors ${errors.contractValue ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-blue-500'
                                        }`}
                                    placeholder="0.00"
                                    value={formData.contractValue}
                                    onChange={(e) => setFormData({ ...formData, contractValue: e.target.value })}
                                />
                            </div>
                            {errors.contractValue && <p className="text-red-400 text-xs">{errors.contractValue}</p>}
                        </div>

                        {/* Start Date */}
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Start Date</label>
                            <div className="relative">
                                <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="date"
                                    className={`w-full bg-white/5 border rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none transition-colors ${errors.startDate ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-blue-500'
                                        }`}
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                />
                            </div>
                            {errors.startDate && <p className="text-red-400 text-xs">{errors.startDate}</p>}
                        </div>

                        {/* End Date */}
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">End Date</label>
                            <div className="relative">
                                <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="date"
                                    className={`w-full bg-white/5 border rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none transition-colors ${errors.endDate ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-blue-500'
                                        }`}
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                />
                            </div>
                            {errors.endDate && <p className="text-red-400 text-xs">{errors.endDate}</p>}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Description (Optional)</label>
                        <textarea
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-4 text-white focus:outline-none focus:border-blue-500 transition-colors h-24 resize-none"
                            placeholder="Add any additional notes..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-primary flex items-center gap-2 min-w-[120px] justify-center"
                        >
                            {isSubmitting ? <LoadingSpinner size="sm" /> : 'Upload Contract'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
