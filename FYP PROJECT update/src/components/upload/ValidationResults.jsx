import React from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

export default function ValidationResults({ validation }) {
    const [expandedRows, setExpandedRows] = useState(new Set());

    if (!validation) return null;

    const toggleRow = (rowNumber) => {
        setExpandedRows(prev => {
            const newSet = new Set(prev);
            if (newSet.has(rowNumber)) {
                newSet.delete(rowNumber);
            } else {
                newSet.add(rowNumber);
            }
            return newSet;
        });
    };

    const getSeverityIcon = (severity) => {
        switch (severity) {
            case 'critical':
                return <AlertCircle className="text-red-400" size={20} />;
            case 'high':
                return <AlertTriangle className="text-orange-400" size={20} />;
            case 'warning':
                return <Info className="text-yellow-400" size={20} />;
            default:
                return <Info className="text-blue-400" size={20} />;
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'critical':
                return 'bg-red-500/10 border-red-500/30';
            case 'high':
                return 'bg-orange-500/10 border-orange-500/30';
            case 'warning':
                return 'bg-yellow-500/10 border-yellow-500/30';
            default:
                return 'bg-blue-500/10 border-blue-500/30';
        }
    };

    return (
        <div className="space-y-6">
            {/* Summary Card */}
            <div className={`p-6 rounded-2xl border ${validation.isValid
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        {validation.isValid ? (
                            <CheckCircle size={32} className="text-green-400" />
                        ) : (
                            <AlertCircle size={32} className="text-red-400" />
                        )}
                        <div>
                            <h3 className="text-xl font-bold text-white">
                                {validation.isValid ? 'Validation Passed' : 'Validation Failed'}
                            </h3>
                            <p className="text-sm text-gray-400">{validation.fileName}</p>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-4 gap-4 mt-4">
                    <div className="p-4 bg-white/5 rounded-xl">
                        <div className="text-2xl font-bold text-white">{validation.totalRows}</div>
                        <div className="text-xs text-gray-400">Total Rows</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl">
                        <div className="text-2xl font-bold text-green-400">{validation.validRows}</div>
                        <div className="text-xs text-gray-400">Valid Rows</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl">
                        <div className="text-2xl font-bold text-red-400">{validation.invalidRows}</div>
                        <div className="text-xs text-gray-400">Invalid Rows</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl">
                        <div className="text-2xl font-bold text-yellow-400">{validation.warnings?.length || 0}</div>
                        <div className="text-xs text-gray-400">Warnings</div>
                    </div>
                </div>
            </div>

            {/* Errors */}
            {validation.errors && validation.errors.length > 0 && (
                <div className="space-y-3">
                    <h4 className="text-white font-semibold flex items-center gap-2">
                        <AlertCircle size={18} className="text-red-400" />
                        Errors ({validation.errors.length})
                    </h4>
                    {validation.errors.map((error, index) => (
                        <div
                            key={index}
                            className={`p-4 rounded-xl border ${getSeverityColor(error.severity)}`}
                        >
                            <div className="flex items-start gap-3">
                                {getSeverityIcon(error.severity)}
                                <div className="flex-1">
                                    <p className="text-white font-medium">{error.message}</p>
                                    <p className="text-sm text-gray-400 mt-1">Type: {error.type}</p>

                                    {/* Invalid Rows Details */}
                                    {error.type === 'invalid_rows' && error.details && (
                                        <div className="mt-4 space-y-2">
                                            <p className="text-sm text-gray-300 font-medium">
                                                Sample Invalid Rows (showing {Math.min(10, error.details.length)} of {validation.invalidRows}):
                                            </p>
                                            {error.details.map((row, idx) => {
                                                const isExpanded = expandedRows.has(row.rowNumber);
                                                return (
                                                    <div
                                                        key={idx}
                                                        className="bg-white/5 border border-white/10 rounded-lg overflow-hidden"
                                                    >
                                                        <button
                                                            onClick={() => toggleRow(row.rowNumber)}
                                                            className="w-full p-3 flex items-center justify-between hover:bg-white/5 transition-colors"
                                                        >
                                                            <span className="text-sm text-gray-300">
                                                                Row {row.rowNumber} - {row.errors.length} error(s)
                                                            </span>
                                                            {isExpanded ? (
                                                                <ChevronUp size={16} className="text-gray-400" />
                                                            ) : (
                                                                <ChevronDown size={16} className="text-gray-400" />
                                                            )}
                                                        </button>
                                                        {isExpanded && (
                                                            <div className="p-3 border-t border-white/10 bg-black/20">
                                                                <div className="space-y-2">
                                                                    {row.errors.map((err, errIdx) => (
                                                                        <div key={errIdx} className="text-xs">
                                                                            <span className="text-red-400 font-medium">
                                                                                {err.field}:
                                                                            </span>
                                                                            <span className="text-gray-300 ml-2">
                                                                                {err.message}
                                                                            </span>
                                                                            {err.value && (
                                                                                <span className="text-gray-500 ml-2">
                                                                                    (value: "{err.value}")
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Warnings */}
            {validation.warnings && validation.warnings.length > 0 && (
                <div className="space-y-3">
                    <h4 className="text-white font-semibold flex items-center gap-2">
                        <Info size={18} className="text-yellow-400" />
                        Warnings ({validation.warnings.length})
                    </h4>
                    {validation.warnings.map((warning, index) => (
                        <div
                            key={index}
                            className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl"
                        >
                            <Info size={20} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-yellow-300 font-medium">{warning.message}</p>
                                <p className="text-sm text-yellow-400/80 mt-1">Type: {warning.type}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Data Preview */}
            {validation.data && validation.data.length > 0 && validation.isValid && (
                <div className="space-y-3">
                    <h4 className="text-white font-semibold flex items-center gap-2">
                        <CheckCircle size={18} className="text-green-400" />
                        Data Preview (First 5 Rows)
                    </h4>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-white/10">
                                    {validation.headers.map((header, idx) => (
                                        <th key={idx} className="text-left p-3 text-gray-400 font-medium whitespace-nowrap">
                                            {header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {validation.data.map((row, rowIdx) => (
                                    <tr key={rowIdx} className="border-b border-white/5 hover:bg-white/5">
                                        {validation.headers.map((header, cellIdx) => (
                                            <td key={cellIdx} className="p-3 text-gray-300 whitespace-nowrap">
                                                {row[header] || '-'}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
