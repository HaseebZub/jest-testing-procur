import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, Loader2 } from 'lucide-react';

const AISummaryCard = ({ pos = [], contracts = [], vendors = [], totalSpend = 0 }) => {
    const [generating, setGenerating] = useState(false);
    const [summary, setSummary] = useState('');
    const [showSummary, setShowSummary] = useState(false);

    // Build dynamic summary from real data
    const approvedCount = pos.filter(p => p.status === 'approved').length;
    const pendingCount = pos.filter(p => p.status === 'pending').length;
    const rejectedCount = pos.filter(p => p.status === 'rejected').length;
    const topVendors = {};
    pos.forEach(p => { topVendors[p.vendor_name] = (topVendors[p.vendor_name] || 0) + parseFloat(p.total_amount || 0); });
    const topVendorList = Object.entries(topVendors).sort((a, b) => b[1] - a[1]).slice(0, 3);

    const fullSummary = pos.length > 0
        ? `Based on your procurement data, total spend across ${pos.length} purchase orders is $${totalSpend.toLocaleString(undefined, { maximumFractionDigits: 0 })}.

Key Insights:
${topVendorList.map(([name, amount]) => `• ${name}: $${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })} in approved orders`).join('\n')}
• ${approvedCount} POs approved, ${pendingCount} pending, ${rejectedCount} rejected
• ${contracts.length} active contracts tracked across ${vendors.length} registered vendors
${rejectedCount > 0 ? `• Rejection rate: ${((rejectedCount / pos.length) * 100).toFixed(1)}% — review procurement criteria` : '• No rejections detected — procurement alignment is strong'}

Recommendation: ${pendingCount > 3 ? 'Multiple POs pending approval — escalate to admin for faster turnaround.' : 'Procurement flow is healthy. Continue monitoring vendor performance metrics.'}`
        : `Click "Generate Report" to analyze your procurement data. Currently tracking ${vendors.length} vendors and ${contracts.length} contracts.`;

    const handleGenerate = () => {
        setGenerating(true);
        setSummary('');
        setShowSummary(false);

        // Simulate API call
        setTimeout(() => {
            setGenerating(false);
            setShowSummary(true);
        }, 2000);
    };

    // Typewriter effect
    useEffect(() => {
        if (showSummary && summary.length < fullSummary.length) {
            const timeout = setTimeout(() => {
                setSummary(fullSummary.slice(0, summary.length + 1));
            }, 15);
            return () => clearTimeout(timeout);
        }
    }, [showSummary, summary]);

    return (
        <div className="glass-card relative overflow-hidden mb-8 border-blue-500/30">
            <div className="absolute top-0 right-0 p-32 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />

            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl text-white shadow-lg shadow-blue-500/20">
                        <Sparkles size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">AI Executive Summary</h3>
                        <p className="text-sm text-gray-400">Generate instant insights from your data</p>
                    </div>
                </div>
                <button
                    onClick={handleGenerate}
                    disabled={generating || (showSummary && summary.length < fullSummary.length)}
                    className="btn-primary flex items-center gap-2"
                >
                    {generating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                    {generating ? 'Analyzing Data...' : 'Generate Report'}
                </button>
            </div>

            <div className="bg-black/40 rounded-xl p-6 min-h-[150px] border border-white/5 relative">
                {!showSummary && !generating && (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-500 flex-col gap-3">
                        <FileText size={32} className="opacity-50" />
                        <p>Click generate to analyze {pos.length || 0} purchase orders</p>
                    </div>
                )}

                {showSummary && (
                    <div className="prose prose-invert max-w-none">
                        <p className="text-gray-300 whitespace-pre-line leading-relaxed font-mono text-sm">
                            {summary}
                            <span className="animate-pulse inline-block w-2 h-4 bg-blue-500 ml-1 align-middle" />
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AISummaryCard;
