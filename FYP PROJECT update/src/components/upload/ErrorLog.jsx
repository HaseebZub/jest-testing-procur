import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Download, Copy } from 'lucide-react';

const ErrorLog = ({ errors }) => {
    const [isOpen, setIsOpen] = useState(false);

    if (!errors || errors.length === 0) return null;

    return (
        <div className="glass-card border-l-4 border-l-red-500">
            <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-500/20 rounded-lg text-red-400">
                        <AlertTriangle size={20} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Validation Errors Found</h3>
                        <p className="text-sm text-red-400">{errors.length} issues require attention before processing</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <Download size={18} />
                    </button>
                    {isOpen ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
                </div>
            </div>

            {isOpen && (
                <div className="mt-6 pt-6 border-t border-white/10 animate-in fade-in slide-in-from-top-2">
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                        {errors.map((err, index) => (
                            <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 transition-colors group">
                                <span className="text-xs font-mono text-red-400 mt-0.5">Line {err.line}</span>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-gray-200">{err.message}</p>
                                    <p className="text-xs text-gray-500 mt-1">Raw Data: <span className="font-mono bg-black/30 px-1 rounded">{err.raw}</span></p>
                                </div>
                                <button className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-white transition-opacity">
                                    <Copy size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ErrorLog;
