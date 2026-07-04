import React, { useState } from 'react';
import { Mail, Send, Eye, X, Paperclip, Users } from 'lucide-react';

export default function RFQEmailPreview({ rfqData, vendors, onSend, onClose }) {
    const [selectedVendors, setSelectedVendors] = useState(vendors?.map(v => v.id) || []);
    const [subject, setSubject] = useState(`RFQ: ${rfqData?.title || 'Request for Quotation'}`);
    const [isSending, setIsSending] = useState(false);

    const toggleVendor = (vendorId) => {
        setSelectedVendors(prev =>
            prev.includes(vendorId)
                ? prev.filter(id => id !== vendorId)
                : [...prev, vendorId]
        );
    };

    const handleSend = async () => {
        setIsSending(true);
        try {
            await onSend({
                rfqId: rfqData.id,
                vendorIds: selectedVendors,
                subject,
                emailContent: generateEmailBody()
            });
            onClose();
        } catch (error) {
            console.error('Failed to send RFQ:', error);
            alert('Failed to send RFQ. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    const generateEmailBody = () => {
        return `
Dear Vendor,

We are pleased to invite you to submit a quotation for the following requirement:

Project: ${rfqData.title}
Reference: ${rfqData.id}
Submission Deadline: ${new Date(rfqData.deadline).toLocaleDateString()}

Requirements:
${rfqData.items?.map((item, i) => `${i + 1}. ${item.description} - Quantity: ${item.quantity}`).join('\n')}

Evaluation Criteria:
- Price competitiveness
- Delivery timeline
- Quality standards
- Past performance

Please submit your quotation through our procurement portal or reply to this email with your proposal.

Best regards,
Procurement Team
        `.trim();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="glass-card w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-500/20 rounded-xl">
                                <Mail size={24} className="text-blue-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">Email Preview</h2>
                                <p className="text-sm text-gray-400">Review and send RFQ to vendors</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <X className="text-gray-400" size={20} />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Recipients */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                                <Users size={16} />
                                Recipients ({selectedVendors.length} selected)
                            </label>
                            <button
                                onClick={() => setSelectedVendors(
                                    selectedVendors.length === vendors.length ? [] : vendors.map(v => v.id)
                                )}
                                className="text-xs text-blue-400 hover:text-blue-300"
                            >
                                {selectedVendors.length === vendors.length ? 'Deselect All' : 'Select All'}
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-white/5 rounded-xl">
                            {vendors?.map(vendor => (
                                <label
                                    key={vendor.id}
                                    className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-all ${selectedVendors.includes(vendor.id)
                                            ? 'bg-blue-500/20 border border-blue-500/50'
                                            : 'bg-white/5 border border-white/10 hover:bg-white/10'
                                        }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedVendors.includes(vendor.id)}
                                        onChange={() => toggleVendor(vendor.id)}
                                        className="rounded"
                                    />
                                    <span className="text-sm text-white">{vendor.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Subject */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50"
                        />
                    </div>

                    {/* Email Body Preview */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-300">Email Body</label>
                            <button className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
                                <Eye size={14} />
                                Preview in Browser
                            </button>
                        </div>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                            <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans">
                                {generateEmailBody()}
                            </pre>
                        </div>
                    </div>

                    {/* Attachments */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Attachments</label>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                            <div className="flex items-center gap-3 text-sm text-gray-400">
                                <Paperclip size={16} />
                                <span>RFQ_Specification.pdf</span>
                                <span className="text-xs text-gray-500">(2.4 MB)</span>
                            </div>
                        </div>
                    </div>

                    {/* RFQ Summary */}
                    <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                        <h4 className="text-white font-medium mb-3">RFQ Summary</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-400">Items:</span>
                                <span className="text-white ml-2">{rfqData.items?.length || 0}</span>
                            </div>
                            <div>
                                <span className="text-gray-400">Deadline:</span>
                                <span className="text-white ml-2">
                                    {new Date(rfqData.deadline).toLocaleDateString()}
                                </span>
                            </div>
                            <div>
                                <span className="text-gray-400">Budget:</span>
                                <span className="text-white ml-2">${rfqData.budget?.toLocaleString()}</span>
                            </div>
                            <div>
                                <span className="text-gray-400">Priority:</span>
                                <span className={`ml-2 ${rfqData.priority === 'high' ? 'text-red-400' :
                                        rfqData.priority === 'medium' ? 'text-yellow-400' : 'text-green-400'
                                    }`}>
                                    {rfqData.priority?.toUpperCase()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-white/10 flex justify-between">
                    <button onClick={onClose} className="btn-secondary">
                        Cancel
                    </button>
                    <div className="flex gap-3">
                        <button className="btn-secondary flex items-center gap-2">
                            <Eye size={16} />
                            Save Draft
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={selectedVendors.length === 0 || isSending}
                            className="btn-primary flex items-center gap-2"
                        >
                            {isSending ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send size={16} />
                                    Send to {selectedVendors.length} Vendor{selectedVendors.length !== 1 ? 's' : ''}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
