import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, MessageSquare, Send } from 'lucide-react';

export default function ApprovalWorkflow({ matchResult, invoiceData, onApprove, onReject, onClarify }) {
    const [comment, setComment] = useState('');
    const [selectedAction, setSelectedAction] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAction = async (action) => {
        if (!comment.trim() && action !== 'approve') {
            alert('Please add a comment explaining your decision');
            return;
        }

        setIsSubmitting(true);

        const payload = {
            invoiceNumber: invoiceData.invoiceNumber,
            poNumber: invoiceData.poNumber,
            action,
            comment: comment.trim(),
            matchResult,
            timestamp: new Date().toISOString(),
            officerId: 'PO-2024-0127' // Would come from auth context
        };

        try {
            switch (action) {
                case 'approve':
                    await onApprove(payload);
                    break;
                case 'reject':
                    await onReject(payload);
                    break;
                case 'clarify':
                    await onClarify(payload);
                    break;
                default:
                    break;
            }
            setComment('');
            setSelectedAction(null);
        } catch (error) {
            console.error('Action failed:', error);
            alert('Action failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const canApprove = matchResult?.status === 'matched' || matchResult?.status === 'partially_matched';
    const shouldReject = matchResult?.fraudRisk === 'high' || matchResult?.status === 'mismatched';

    return (
        <div className="glass-card p-6 space-y-6">
            <h3 className="text-xl font-bold text-white">Officer Action Required</h3>

            {/* Recommendation Banner */}
            {shouldReject && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <div className="flex items-start gap-3">
                        <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-red-300 font-medium">Rejection Recommended</p>
                            <p className="text-sm text-red-400/80 mt-1">
                                {matchResult.fraudRisk === 'high'
                                    ? 'High fraud risk detected. Consider rejecting this invoice.'
                                    : 'Multiple critical discrepancies found. Review carefully before approval.'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {canApprove && !shouldReject && (
                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                    <div className="flex items-start gap-3">
                        <CheckCircle size={20} className="text-green-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-green-300 font-medium">Approval Recommended</p>
                            <p className="text-sm text-green-400/80 mt-1">
                                {matchResult.status === 'matched'
                                    ? 'All checks passed. Safe to approve.'
                                    : 'Minor discrepancies detected but within acceptable tolerance.'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Comments Section */}
            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-300">
                    Comments / Notes
                    {selectedAction && selectedAction !== 'approve' && (
                        <span className="text-red-400 ml-1">*</span>
                    )}
                </label>
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add your comments here (required for rejection/clarification)..."
                    rows={4}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 resize-none"
                />
                <p className="text-xs text-gray-500">
                    {comment.length}/500 characters
                </p>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-4">
                {/* Approve */}
                <button
                    onClick={() => {
                        setSelectedAction('approve');
                        handleAction('approve');
                    }}
                    disabled={isSubmitting || !canApprove}
                    className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${canApprove && !isSubmitting
                            ? 'border-green-500/30 bg-green-500/10 hover:bg-green-500/20 hover:border-green-500/50'
                            : 'border-white/10 bg-white/5 opacity-50 cursor-not-allowed'
                        }`}
                >
                    <CheckCircle
                        size={32}
                        className={canApprove ? 'text-green-400 mb-3' : 'text-gray-500 mb-3'}
                    />
                    <span className={`font-bold ${canApprove ? 'text-green-300' : 'text-gray-500'}`}>
                        Approve
                    </span>
                    <span className="text-xs text-gray-400 mt-1">Process payment</span>
                </button>

                {/* Clarify */}
                <button
                    onClick={() => {
                        setSelectedAction('clarify');
                        if (comment.trim()) {
                            handleAction('clarify');
                        } else {
                            alert('Please add comments for clarification request');
                        }
                    }}
                    disabled={isSubmitting}
                    className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-yellow-500/30 bg-yellow-500/10 hover:bg-yellow-500/20 hover:border-yellow-500/50 transition-all"
                >
                    <MessageSquare size={32} className="text-yellow-400 mb-3" />
                    <span className="font-bold text-yellow-300">Request Clarification</span>
                    <span className="text-xs text-gray-400 mt-1">Send to vendor</span>
                </button>

                {/* Reject */}
                <button
                    onClick={() => {
                        setSelectedAction('reject');
                        if (comment.trim()) {
                            handleAction('reject');
                        } else {
                            alert('Please add comments explaining rejection');
                        }
                    }}
                    disabled={isSubmitting}
                    className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-red-500/30 bg-red-500/10 hover:bg-red-500/20 hover:border-red-500/50 transition-all"
                >
                    <XCircle size={32} className="text-red-400 mb-3" />
                    <span className="font-bold text-red-300">Reject</span>
                    <span className="text-xs text-gray-400 mt-1">Decline invoice</span>
                </button>
            </div>

            {/* Submission Status */}
            {isSubmitting && (
                <div className="flex items-center justify-center gap-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                    <div className="w-5 h-5 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                    <span className="text-blue-300">Processing your action...</span>
                </div>
            )}

            {/* Additional Actions */}
            <div className="pt-4 border-t border-white/10 flex items-center gap-3">
                <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm transition-all">
                    <Send size={16} />
                    Forward to Supervisor
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm transition-all">
                    <AlertCircle size={16} />
                    Escalate Issue
                </button>
            </div>
        </div>
    );
}
