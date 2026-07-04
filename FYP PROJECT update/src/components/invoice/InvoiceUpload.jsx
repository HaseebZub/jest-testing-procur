import React, { useState } from 'react';
import { Upload, FileText, Loader2, Check } from 'lucide-react';

const InvoiceUpload = ({ onComplete }) => {
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [stage, setStage] = useState('idle'); // idle, uploading, extracting, complete

    const handleUpload = () => {
        setUploading(true);
        setStage('uploading');

        // Simulate upload
        let p = 0;
        const interval = setInterval(() => {
            p += 5;
            setProgress(p);
            if (p >= 100) {
                clearInterval(interval);
                setStage('extracting');
                // Simulate extraction
                setTimeout(() => {
                    setStage('complete');
                    setTimeout(onComplete, 1000);
                }, 2000);
            }
        }, 100);
    };

    return (
        <div className="glass-card max-w-2xl mx-auto py-12 px-8 text-center animate-in zoom-in duration-300">
            {stage === 'idle' && (
                <>
                    <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-6 text-blue-400">
                        <Upload size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Upload Documents</h3>
                    <p className="text-gray-400 mb-8">Drag & Drop Invoice (PDF/Image) and PO (Optional) to start matching.</p>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="border-2 border-dashed border-white/20 rounded-xl p-6 hover:bg-white/5 transition-colors cursor-pointer">
                            <FileText size={24} className="mx-auto mb-2 text-gray-400" />
                            <span className="text-sm font-bold text-white">Invoice File</span>
                        </div>
                        <div className="border-2 border-dashed border-white/20 rounded-xl p-6 hover:bg-white/5 transition-colors cursor-pointer">
                            <FileText size={24} className="mx-auto mb-2 text-gray-400" />
                            <span className="text-sm font-bold text-white">PO Document</span>
                        </div>
                    </div>

                    <button onClick={handleUpload} className="btn-primary w-full py-3 text-lg">
                        Start AI Analysis
                    </button>
                </>
            )}

            {stage !== 'idle' && (
                <div className="py-8">
                    <div className="relative w-32 h-32 mx-auto mb-6">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="64" cy="64" r="60" stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="none" />
                            <circle
                                cx="64" cy="64" r="60"
                                stroke="#3b82f6"
                                strokeWidth="4"
                                fill="none"
                                strokeDasharray={2 * Math.PI * 60}
                                strokeDashoffset={2 * Math.PI * 60 * (1 - progress / 100)}
                                className="transition-all duration-100 ease-linear"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            {stage === 'complete' ? <Check size={40} className="text-emerald-400" /> : <Loader2 size={40} className="text-blue-400 animate-spin" />}
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-white mb-2">
                        {stage === 'uploading' && 'Uploading Files...'}
                        {stage === 'extracting' && 'AI Extracting Data...'}
                        {stage === 'complete' && 'Analysis Complete!'}
                    </h3>
                    <p className="text-gray-400 text-sm animate-pulse">
                        {stage === 'extracting' && 'Identifying Vendor, Date, Line Items...'}
                    </p>
                </div>
            )}
        </div>
    );
};

export default InvoiceUpload;
