import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'warning' // 'warning', 'danger', 'info'
}) {
    const [isProcessing, setIsProcessing] = useState(false);

    if (!isOpen) return null;

    const handleConfirm = async () => {
        setIsProcessing(true);
        try {
            await onConfirm();
            onClose();
        } catch (error) {
            console.error('Confirmation action failed:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const getTypeStyles = () => {
        switch (type) {
            case 'danger':
                return {
                    iconBg: 'bg-red-500/20',
                    iconColor: 'text-red-400',
                    button: 'bg-red-600 hover:bg-red-700'
                };
            case 'warning':
                return {
                    iconBg: 'bg-yellow-500/20',
                    iconColor: 'text-yellow-400',
                    button: 'bg-yellow-600 hover:bg-yellow-700'
                };
            default:
                return {
                    iconBg: 'bg-blue-500/20',
                    iconColor: 'text-blue-400',
                    button: 'bg-blue-600 hover:bg-blue-700'
                };
        }
    };

    const styles = getTypeStyles();

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="glass-card p-6 w-full max-w-md m-4 animate-in zoom-in-95 duration-200">
                <div className="flex items-start gap-4 mb-6">
                    <div className={`p-3 rounded-full ${styles.iconBg}`}>
                        <AlertTriangle size={24} className={styles.iconColor} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                        <p className="text-gray-400 text-sm">{message}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-white/10 rounded transition-colors"
                        disabled={isProcessing}
                    >
                        <X size={20} className="text-gray-400" />
                    </button>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={isProcessing}
                        className="btn-secondary"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={isProcessing}
                        className={`px-6 py-2 rounded-xl text-white font-medium transition-all ${styles.button} disabled:opacity-50`}
                    >
                        {isProcessing ? (
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Processing...
                            </div>
                        ) : (
                            confirmText
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
