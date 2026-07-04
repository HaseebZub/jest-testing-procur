import React, { useState, useEffect } from 'react';
import DocumentUploader from './DocumentUploader';
import MatchingTable from './MatchingTable';
import { matchingService } from '../../services/matchingService';
import { RefreshCw, CheckCircle2, AlertOctagon } from 'lucide-react';

const InvoiceMatchingModule = () => {
    const [documents, setDocuments] = useState({
        po: null,
        invoice: null,
        grn: null
    });
    const [loading, setLoading] = useState({
        po: false,
        invoice: false,
        grn: false
    });
    const [matchResults, setMatchResults] = useState(null);

    const handleUpload = async (file, type) => {
        const key = type.toLowerCase();
        setLoading(prev => ({ ...prev, [key]: true }));

        try {
            const data = await matchingService.extractData(file, type);
            setDocuments(prev => ({ ...prev, [key]: data }));
        } catch (error) {
            console.error(`Error extracting ${type} data:`, error);
        } finally {
            setLoading(prev => ({ ...prev, [key]: false }));
        }
    };

    useEffect(() => {
        if (documents.po && documents.invoice) {
            const results = matchingService.matchDocuments(documents.po, documents.invoice, documents.grn);
            setMatchResults(results);
        }
    }, [documents]);

    const resetModule = () => {
        setDocuments({ po: null, invoice: null, grn: null });
        setMatchResults(null);
    };

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white">3-Way Matching</h2>
                    <p className="text-gray-400 mt-1">Automated PO ↔ Invoice ↔ GRN verification</p>
                </div>
                <button
                    onClick={resetModule}
                    className="flex items-center px-4 py-2 text-sm font-medium text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset
                </button>
            </div>

            {/* Upload Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <DocumentUploader
                    title="1. Purchase Order (PO)"
                    type="PO"
                    onUpload={handleUpload}
                    data={documents.po}
                    isLoading={loading.po}
                />
                <DocumentUploader
                    title="2. Goods Received Note (GRN)"
                    type="GRN"
                    onUpload={handleUpload}
                    data={documents.grn}
                    isLoading={loading.grn}
                />
                <DocumentUploader
                    title="3. Vendor Invoice"
                    type="INVOICE"
                    onUpload={handleUpload}
                    data={documents.invoice}
                    isLoading={loading.invoice}
                />
            </div>

            {/* Results Section */}
            {matchResults && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-white flex items-center">
                            Matching Results
                            {matchResults.summary.matchStatus === 'PASSED' ? (
                                <span className="ml-3 px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-xs font-medium border border-green-500/20 flex items-center">
                                    <CheckCircle2 className="w-3 h-3 mr-1" /> Match Verified
                                </span>
                            ) : (
                                <span className="ml-3 px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400 text-xs font-medium border border-yellow-500/20 flex items-center">
                                    <AlertOctagon className="w-3 h-3 mr-1" /> Discrepancies Found
                                </span>
                            )}
                        </h3>
                    </div>

                    <MatchingTable results={matchResults} />

                    {/* Action Footer */}
                    <div className="mt-6 flex justify-end space-x-4">
                        <button className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
                            Report Issue
                        </button>
                        <button className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${matchResults.summary.matchStatus === 'PASSED'
                                ? 'bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/20'
                                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                            }`}>
                            Approve for Payment
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvoiceMatchingModule;
