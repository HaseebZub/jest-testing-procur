import React from 'react';

const VendorRiskBadge = ({ risk }) => {
    const badges = {
        low: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'Low Risk', icon: '🟢' },
        medium: { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', text: 'Medium Risk', icon: '🟡' },
        high: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'High Risk', icon: '🔴' },
        critical: { color: 'text-red-500', bg: 'bg-red-900/20', border: 'border-red-500/40', text: 'Critical', icon: '⛔' }
    };

    const style = badges[risk.toLowerCase()] || badges.medium;

    return (
        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${style.bg} ${style.color} ${style.border}`}>
            <span className={risk.toLowerCase() === 'high' || risk.toLowerCase() === 'critical' ? 'animate-pulse' : ''}>
                {style.icon}
            </span>
            {style.text}
        </span>
    );
};

export default VendorRiskBadge;
