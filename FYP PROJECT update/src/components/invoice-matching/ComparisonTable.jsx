import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, Minus, ChevronDown, ChevronUp } from 'lucide-react';

export default function ComparisonTable({ matchResult }) {
    const [expandedSections, setExpandedSections] = useState(new Set(['items']));

    if (!matchResult) return null;

    const { summary, discrepancies, matches } = matchResult;

    const toggleSection = (section) => {
        setExpandedSections(prev => {
            const newSet = new Set(prev);
            if (newSet.has(section)) {
                newSet.delete(section);
            } else {
                newSet.add(section);
            }
            return newSet;
        });
    };

    const getMatchIcon = (isMatch, hasDis discrepancy) => {
        if (isMatch) return <CheckCircle size={16} className="text-green-400" />;
        if (discrepancy) return <AlertTriangle size={16} className="text-red-400" />;
        return <Minus size={16} className="text-gray-400" />;
    };

    const getRowClass = (isMatch) => {
        return isMatch
            ? 'bg-green-500/5 border-green-500/20'
            : 'bg-red-500/5 border-red-500/20';
    };

    const hasDiscrepancy = (type) => {
        return discrepancies.some(d => d.type.includes(type));
    };

    return (
        <div className="space-y-6">
            {/* Summary Comparison */}
            <div className="glass-card p-6">
                <h3 className="text-xl font-bold text-white mb-6">Document Comparison</h3>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left p-4 text-gray-400 font-medium">Field</th>
                                <th className="text-left p-4 text-gray-400 font-medium">Invoice</th>
                                <th className="text-left p-4 text-gray-400 font-medium">Purchase Order</th>
                                <th className="text-left p-4 text-gray-400 font-medium">GRN</th>
                                <th className="text-center p-4 text-gray-400 font-medium">Match</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Document Numbers */}
                            <tr className="border-b border-white/5">
                                <td className="p-4 text-gray-300 font-medium">Document Number</td>
                                <td className="p-4 text-white">{summary.invoice.number}</td>
                                <td className="p-4 text-white">{summary.purchaseOrder.number}</td>
                                <td className="p-4 text-white">{summary.grn.number}</td>
                                <td className="p-4 text-center">
                                    <Minus size={16} className="text-gray-400 mx-auto" />
                                </td>
                            </tr>

                            {/* Total Amount */}
                            <tr className={`border-b border-white/5 ${getRowClass(matches.total)}`}>
                                <td className="p-4 text-gray-300 font-medium">Total Amount</td>
                                <td className="p-4 text-white font-mono">
                                    ${summary.invoice.total?.toFixed(2) || '0.00'}
                                </td>
                                <td className="p-4 text-white font-mono">
                                    ${summary.purchaseOrder.total?.toFixed(2) || '0.00'}
                                </td>
                                <td className="p-4 text-gray-500">-</td>
                                <td className="p-4 text-center">
                                    {getMatchIcon(matches.total, hasDiscrepancy('total'))}
                                </td>
                            </tr>

                            {/* Quantity */}
                            <tr className={`border-b border-white/5 ${getRowClass(matches.quantity)}`}>
                                <td className="p-4 text-gray-300 font-medium">Total Quantity</td>
                                <td className="p-4 text-white">{summary.invoice.quantity}</td>
                                <td className="p-4 text-white">{summary.purchaseOrder.quantity}</td>
                                <td className="p-4 text-white">{summary.grn.quantity}</td>
                                <td className="p-4 text-center">
                                    {getMatchIcon(matches.quantity, hasDiscrepancy('quantity'))}
                                </td>
                            </tr>

                            {/* Item Count */}
                            <tr className={`border-b border-white/5 ${getRowClass(matches.items)}`}>
                                <td className="p-4 text-gray-300 font-medium">Number of Items</td>
                                <td className="p-4 text-white">{summary.invoice.items}</td>
                                <td className="p-4 text-white">{summary.purchaseOrder.items}</td>
                                <td className="p-4 text-white">{summary.grn.items}</td>
                                <td className="p-4 text-center">
                                    {getMatchIcon(matches.items, hasDiscrepancy('item'))}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Discrepancies Details */}
            {discrepancies.length > 0 && (
                <div className="glass-card p-6">
                    <button
                        onClick={() => toggleSection('discrepancies')}
                        className="w-full flex items-center justify-between mb-4"
                    >
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <AlertTriangle size={20} className="text-red-400" />
                            Discrepancies Found ({discrepancies.length})
                        </h3>
                        {expandedSections.has('discrepancies') ? (
                            <ChevronUp className="text-gray-400" size={20} />
                        ) : (
                            <ChevronDown className="text-gray-400" size={20} />
                        )}
                    </button>

                    {expandedSections.has('discrepancies') && (
                        <div className="space-y-3">
                            {discrepancies.map((discrepancy, index) => (
                                <div
                                    key={index}
                                    className={`p-4 rounded-xl border ${discrepancy.severity === 'critical'
                                            ? 'bg-red-500/10 border-red-500/30'
                                            : discrepancy.severity === 'high'
                                                ? 'bg-orange-500/10 border-orange-500/30'
                                                : 'bg-yellow-500/10 border-yellow-500/30'
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle
                                            size={18}
                                            className={
                                                discrepancy.severity === 'critical'
                                                    ? 'text-red-400'
                                                    : discrepancy.severity === 'high'
                                                        ? 'text-orange-400'
                                                        : 'text-yellow-400'
                                            }
                                        />
                                        <div className="flex-1">
                                            <p className="text-white font-medium mb-2">{discrepancy.message}</p>
                                            <div className="grid grid-cols-3 gap-4 text-sm">
                                                {discrepancy.invoice !== undefined && (
                                                    <div>
                                                        <span className="text-gray-400">Invoice: </span>
                                                        <span className="text-white font-mono">
                                                            {typeof discrepancy.invoice === 'number'
                                                                ? discrepancy.invoice.toLocaleString()
                                                                : discrepancy.invoice}
                                                        </span>
                                                    </div>
                                                )}
                                                {discrepancy.po !== undefined && (
                                                    <div>
                                                        <span className="text-gray-400">PO: </span>
                                                        <span className="text-white font-mono">
                                                            {typeof discrepancy.po === 'number'
                                                                ? discrepancy.po.toLocaleString()
                                                                : discrepancy.po}
                                                        </span>
                                                    </div>
                                                )}
                                                {discrepancy.grn !== undefined && (
                                                    <div>
                                                        <span className="text-gray-400">GRN: </span>
                                                        <span className="text-white font-mono">
                                                            {typeof discrepancy.grn === 'number'
                                                                ? discrepancy.grn.toLocaleString()
                                                                : discrepancy.grn}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                            {discrepancy.variance && (
                                                <p className="text-xs text-gray-400 mt-2">
                                                    Variance: {discrepancy.variance}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Match Status Summary */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="text-white font-semibold mb-1">Overall Match Status</h4>
                        <p className="text-sm text-gray-400">
                            {matchResult.matchPercentage}% of checks passed
                        </p>
                    </div>
                    <div
                        className={`px-6 py-3 rounded-xl font-bold text-lg ${matchResult.status === 'matched'
                                ? 'bg-green-500/20 text-green-300'
                                : matchResult.status === 'partially_matched'
                                    ? 'bg-yellow-500/20 text-yellow-300'
                                    : 'bg-red-500/20 text-red-300'
                            }`}
                    >
                        {matchResult.status.replace('_', ' ').toUpperCase()}
                    </div>
                </div>

                {/* Fraud Risk */}
                {matchResult.fraudScore > 0 && (
                    <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-400 text-sm">Fraud Risk Score</span>
                            <span
                                className={`font-bold ${matchResult.fraudRisk === 'high'
                                        ? 'text-red-400'
                                        : matchResult.fraudRisk === 'medium'
                                            ? 'text-yellow-400'
                                            : 'text-green-400'
                                    }`}
                            >
                                {matchResult.fraudScore}/100 - {matchResult.fraudRisk.toUpperCase()}
                            </span>
                        </div>
                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all ${matchResult.fraudRisk === 'high'
                                        ? 'bg-red-500'
                                        : matchResult.fraudRisk === 'medium'
                                            ? 'bg-yellow-500'
                                            : 'bg-green-500'
                                    }`}
                                style={{ width: `${matchResult.fraudScore}%` }}
                            />
                        </div>
                        {matchResult.fraudIndicators && matchResult.fraudIndicators.length > 0 && (
                            <div className="mt-3">
                                <p className="text-xs text-gray-400 mb-2">Fraud Indicators:</p>
                                <ul className="space-y-1">
                                    {matchResult.fraudIndicators.map((indicator, idx) => (
                                        <li key={idx} className="text-xs text-red-300 flex items-start gap-2">
                                            <span>•</span>
                                            <span>{indicator}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
