import React from 'react';
import StatusBadge from './StatusBadge';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const MatchingTable = ({ results }) => {
    if (!results) return null;

    return (
        <div className="w-full overflow-hidden rounded-xl border border-gray-800 bg-gray-900/50 backdrop-blur-sm">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-gray-800 bg-gray-900/80 text-xs uppercase text-gray-400">
                            <th className="px-6 py-4 font-medium">Item Description</th>
                            <th className="px-6 py-4 font-medium text-center">PO Qty</th>
                            <th className="px-6 py-4 font-medium text-center">Inv Qty</th>
                            <th className="px-6 py-4 font-medium text-center">GRN Qty</th>
                            <th className="px-6 py-4 font-medium text-center">PO Price</th>
                            <th className="px-6 py-4 font-medium text-center">Inv Price</th>
                            <th className="px-6 py-4 font-medium text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {results.lineItems.map((line, index) => (
                            <tr key={index} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-4 font-medium text-white">
                                    {line.item}
                                    {line.status === 'MISMATCH' && (
                                        <div className="mt-1 flex items-center text-xs text-red-400">
                                            <AlertTriangle className="mr-1 h-3 w-3" />
                                            Discrepancy detected
                                        </div>
                                    )}
                                </td>

                                {/* Quantity Comparison */}
                                <td className="px-6 py-4 text-center">
                                    <span className="text-gray-300">{line.poData.quantity}</span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className={`flex flex-col items-center ${line.validation.quantity.status === 'MISMATCH' ? 'text-red-400' :
                                            line.validation.quantity.status === 'TOLERANCE' ? 'text-yellow-400' : 'text-green-400'
                                        }`}>
                                        <span>{line.invData.quantity || '-'}</span>
                                        {line.validation.quantity.variance !== 0 && (
                                            <span className="text-[10px] opacity-75">{line.validation.quantity.variance}%</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className={`flex flex-col items-center ${line.validation.grn && line.validation.grn.status === 'MISMATCH' ? 'text-red-400' :
                                            line.validation.grn && line.validation.grn.status === 'TOLERANCE' ? 'text-yellow-400' : 'text-gray-300'
                                        }`}>
                                        <span>{line.grnData.accepted || '-'}</span>
                                    </div>
                                </td>

                                {/* Price Comparison */}
                                <td className="px-6 py-4 text-center text-gray-300">
                                    ${line.poData.unitPrice?.toFixed(2)}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className={`flex flex-col items-center ${line.validation.price.status === 'MISMATCH' ? 'text-red-400' :
                                            line.validation.price.status === 'TOLERANCE' ? 'text-yellow-400' : 'text-green-400'
                                        }`}>
                                        <span>${line.invData.unitPrice?.toFixed(2) || '-'}</span>
                                        {line.validation.price.variance !== 0 && (
                                            <span className="text-[10px] opacity-75">{line.validation.price.variance}%</span>
                                        )}
                                    </div>
                                </td>

                                {/* Line Status */}
                                <td className="px-6 py-4 text-right">
                                    <StatusBadge status={line.status} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="bg-gray-900/80 border-t border-gray-800">
                        <tr>
                            <td colSpan="4" className="px-6 py-4 text-right font-medium text-gray-400">Totals</td>
                            <td className="px-6 py-4 text-center font-medium text-white">${results.summary.poTotal?.toFixed(2)}</td>
                            <td className="px-6 py-4 text-center font-medium text-white">${results.summary.invTotal?.toFixed(2)}</td>
                            <td className="px-6 py-4 text-right">
                                <StatusBadge status={results.summary.matchStatus} />
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};

export default MatchingTable;
