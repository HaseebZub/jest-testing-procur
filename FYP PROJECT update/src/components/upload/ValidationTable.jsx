import React from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Wrench } from 'lucide-react';

const ValidationTable = ({ data }) => {
    return (
        <div className="glass-card overflow-hidden">
            <div className="flex justify-between items-center mb-4">
                <h3 className="card-title mb-0">Data Validation Preview</h3>
                <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-2 text-emerald-400">
                        <CheckCircle size={16} />
                        <span className="font-bold">{data.filter(r => r.status === 'valid').length} Valid</span>
                    </div>
                    <div className="flex items-center gap-2 text-red-400">
                        <AlertCircle size={16} />
                        <span className="font-bold">{data.filter(r => r.status === 'error').length} Errors</span>
                    </div>
                </div>
            </div>

            <div className="table-container max-h-[400px] overflow-y-auto">
                <table className="w-full">
                    <thead className="sticky top-0 bg-[#0a0a0a] z-10">
                        <tr className="border-b border-white/10">
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Row</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Vendor</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">PO Number</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Amount</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Date</th>
                            <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                            <th className="text-right py-3 px-4 text-xs font-bold text-gray-400 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {data.map((row, index) => (
                            <tr key={index} className={`hover:bg-white/5 transition-colors ${row.status === 'error' ? 'bg-red-500/5' : ''}`}>
                                <td className="py-3 px-4 text-sm text-gray-500 font-mono">#{index + 1}</td>
                                <td className="py-3 px-4 text-sm text-white">{row.vendor}</td>
                                <td className="py-3 px-4 text-sm text-white">{row.po}</td>
                                <td className="py-3 px-4 text-sm text-white">${row.amount}</td>
                                <td className="py-3 px-4 text-sm text-white">{row.date}</td>
                                <td className="py-3 px-4">
                                    {row.status === 'valid' ? (
                                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                                            <CheckCircle size={12} /> Valid
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-red-500/10 text-red-400 text-xs font-bold border border-red-500/20">
                                            <AlertCircle size={12} /> {row.errorType}
                                        </span>
                                    )}
                                </td>
                                <td className="py-3 px-4 text-right">
                                    {row.status === 'error' && (
                                        <button className="text-xs font-bold text-blue-400 hover:text-white flex items-center justify-end gap-1 ml-auto">
                                            <Wrench size={12} /> Fix
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ValidationTable;
