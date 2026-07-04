import React, { useState, useRef, useEffect } from 'react';
import { Plus, Sparkles, ArrowRight, Upload, X, CheckCircle, AlertTriangle, FileText, Brain, Star, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ComparisonCard from '../../../src/components/comparison/ComparisonCard';
import ComparisonMetrics from '../../../src/components/comparison/ComparisonMetrics';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
const MAX_CSV_SIZE_BYTES = 5 * 1024 * 1024;

const getAuthToken = () => (
    sessionStorage.getItem('authToken') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('auth_token') ||
    localStorage.getItem('token') ||
    ''
);

// Fallback only used while DB is loading or if fetch fails with 0 vendors
const defaultComparisonData = {};

// ─── Expected CSV columns (case-insensitive) ─────────────────────────────────
const CSV_COLUMNS = ['vendorname', 'vendor_name', 'vendor'];
const SPEND_COLUMNS = ['totalcost', 'total_cost', 'unitprice', 'unit_price'];

// ─── Weighted AI score (lower price/risk is better → invert) ─────────────────
function calcAIScore(d) {
    return (
        (200 - d.price) * 0.20 +   // price (lower = better)
        (100 - d.risk) * 0.20 +   // risk  (lower = better)
        d.onTime * 0.25 +   // on-time %
        d.quality * 0.20 +   // quality
        d.contractCompliance * 0.15     // compliance
    );
}

// ─── CSV Template download (PO format matching the backend) ──────────────────
function downloadTemplate() {
    const header = 'PO_Number,Vendor_Name,Product_Name,Category,Unit_Price,Quantity,Total_Cost,Currency,Contract_ID,Contract_Status,Risk_Score,Order_Date,Delivery_Date';
    const sample = [
        'PO-10001,Vendor_1,Product_A,Electronics,1250.00,10,12500.00,USD,CTR-1001,Active,25,1/6/2025,1/20/2025',
        'PO-10002,Vendor_2,Product_B,Machinery,890.50,25,22262.50,EUR,CTR-1002,Active,40,2/1/2025,2/15/2025',
        'PO-10003,Vendor_1,Product_C,Electronics,1100.00,8,8800.00,USD,CTR-1003,Expired,30,3/3/2025,3/18/2025',
        'PO-10004,Vendor_3,Product_D,Chemicals,450.75,50,22537.50,SAR,CTR-1004,Active,15,4/2/2025,4/10/2025',
    ].join('\n');
    const blob = new Blob([header + '\n' + sample], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vendor_po_template.csv';
    a.click();
}

// ─── Lightweight client validation before backend parsing ────────────────────
function validateCSVText(text) {
    if (!text || !text.trim()) {
        return { error: 'CSV file is empty. Please upload a valid CSV with vendor rows.' };
    }

    const lines = text.trim().split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) {
        return { error: 'CSV must contain a header row and at least one data row.' };
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/[\s\-_]+/g, ''));
    const hasVendor = CSV_COLUMNS.some(col => headers.includes(col.replace(/[\s\-_]+/g, '')));
    if (!hasVendor) {
        return { error: 'CSV is missing vendor column. Expected Vendor_Name or Vendor.' };
    }

    const hasSpendSignal = SPEND_COLUMNS.some(col => headers.includes(col.replace(/[\s\-_]+/g, '')));
    if (!hasSpendSignal) {
        return { error: 'CSV must include spend data columns (Total_Cost or Unit_Price).' };
    }

    const hasAnyDataRow = lines.slice(1).some(line => line.split(',').some(cell => cell.trim().length > 0));
    if (!hasAnyDataRow) {
        return { error: 'CSV has no usable data rows.' };
    }

    return { ok: true };
}

// ─── CSV Upload Modal ─────────────────────────────────────────────────────────
function CSVUploadModal({ onClose, onVendorsLoaded }) {
    const [dragOver, setDragOver] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const [uploading, setUploading] = useState(false);
    const [parseResult, setParseResult] = useState(null); // { error } | { data: {vendorName: {...}} }
    const fileRef = useRef();

    const handleFile = async (file) => {
        if (!file) return;

        const fileNameLower = (file.name || '').toLowerCase();
        if (!fileNameLower.endsWith('.csv')) {
            setSelectedFile(null);
            setFileName('');
            setParseResult({ error: 'Only .csv files are allowed.' });
            return;
        }

        if (file.size <= 0) {
            setSelectedFile(null);
            setFileName('');
            setParseResult({ error: 'Uploaded CSV is empty.' });
            return;
        }

        if (file.size > MAX_CSV_SIZE_BYTES) {
            setSelectedFile(null);
            setFileName('');
            setParseResult({ error: 'CSV is too large. Maximum allowed size is 5 MB.' });
            return;
        }

        try {
            const text = await file.text();
            const validation = validateCSVText(text);
            if (validation.error) {
                setSelectedFile(null);
                setFileName('');
                setParseResult({ error: validation.error });
                return;
            }
        } catch (_e) {
            setSelectedFile(null);
            setFileName('');
            setParseResult({ error: 'Unable to read file. Please re-upload a valid CSV.' });
            return;
        }

        setFileName(file.name);
        setSelectedFile(file);
        setParseResult(null);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files[0]);
    };

    const handleImport = async () => {
        if (!selectedFile) return;
        setUploading(true);
        setParseResult(null);
        try {
            const token = getAuthToken();
            const formData = new FormData();
            formData.append('csv', selectedFile);

            const resp = await fetch(`${API_BASE}/api/vendor-comparison/parse-csv`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });
            const json = await resp.json();

            if (!resp.ok) {
                setParseResult({ error: json.error || 'Failed to parse CSV.' });
                setUploading(false);
                return;
            }

            setParseResult({ data: json.vendors, vendorCount: json.vendorCount });
            setUploading(false);
        } catch (err) {
            setParseResult({ error: 'Network error: ' + err.message });
            setUploading(false);
        }
    };

    const handleConfirm = () => {
        if (parseResult?.data) {
            onVendorsLoaded(parseResult.data);
            onClose();
        }
    };

    const vendorList = parseResult?.data ? Object.keys(parseResult.data) : [];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.85)' }}>
            <div className="w-full max-w-2xl rounded-2xl border border-white/10 overflow-hidden" style={{ background: '#0d1117' }}>
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-xl">
                            <Upload size={18} className="text-blue-400" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-lg">Upload Vendor CSV</h3>
                            <p className="text-gray-400 text-xs mt-0.5">Import vendors for AI-powered comparison</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white">
                        <X size={18} />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    {/* Template Download */}
                    <div className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/3">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <FileText size={14} className="text-blue-400" />
                            <span>Need a template? Download our CSV format</span>
                        </div>
                        <button onClick={downloadTemplate}
                            className="px-3 py-1.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg text-xs font-medium hover:bg-blue-500/30 transition-colors">
                            Download Template
                        </button>
                    </div>

                    {/* Drop Zone */}
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => fileRef.current?.click()}
                        className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all"
                        style={{
                            borderColor: dragOver ? '#60a5fa' : 'rgba(255,255,255,0.15)',
                            background: dragOver ? 'rgba(96,165,250,0.07)' : 'rgba(255,255,255,0.02)',
                        }}
                    >
                        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden"
                            onChange={e => handleFile(e.target.files[0])} />
                        <Upload size={32} className="mx-auto mb-3" style={{ color: dragOver ? '#60a5fa' : '#4b5563' }} />
                        {fileName ? (
                            <p className="text-white font-medium">{fileName}</p>
                        ) : (
                            <>
                                <p className="text-white font-medium">Drop your CSV file here</p>
                                <p className="text-gray-400 text-sm mt-1">or click to browse</p>
                            </>
                        )}
                        <p className="text-gray-500 text-xs mt-3">Supported format: PO_Number, Vendor_Name, Product_Name, Category, Unit_Price, Quantity, Total_Cost, Currency, Contract_ID, Contract_Status, Risk_Score, Order_Date, Delivery_Date</p>
                    </div>

                    {/* Parse Result */}
                    {parseResult?.error && (
                        <div className="flex items-center gap-2 p-3 rounded-xl text-sm text-red-300 border border-red-500/30 bg-red-500/10">
                            <AlertTriangle size={14} className="flex-shrink-0" /> {parseResult.error}
                        </div>
                    )}

                    {parseResult?.data && (
                        <div className="p-4 rounded-xl border border-green-500/30 bg-green-500/07">
                            <div className="flex items-center gap-2 mb-3">
                                <CheckCircle size={14} className="text-green-400" />
                                <span className="text-green-400 font-semibold text-sm">{vendorList.length} vendors parsed successfully</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {vendorList.map(v => (
                                    <span key={v} className="px-2 py-0.5 bg-white/10 rounded-lg text-xs text-gray-200">{v}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-1">
                        <button onClick={onClose} className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-medium transition-colors">
                            Cancel
                        </button>
                        {!parseResult?.data ? (
                            <button
                                onClick={handleImport}
                                disabled={!selectedFile || uploading}
                                className="flex-1 py-3 rounded-xl text-white font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-40"
                                style={{ background: selectedFile && !uploading ? '#2563eb' : '#374151' }}
                            >
                                {uploading ? <><Loader2 size={16} className="animate-spin" /> Parsing CSV...</> : <><Brain size={16} /> Parse CSV via Backend</>}
                            </button>
                        ) : (
                            <button
                                onClick={handleConfirm}
                                className="flex-1 py-3 rounded-xl text-white font-bold transition-colors flex items-center justify-center gap-2"
                                style={{ background: '#16a34a' }}
                            >
                                <CheckCircle size={16} /> Load {vendorList.length} Vendors
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── AI Result Banner ─────────────────────────────────────────────────────────
function AIResultBanner({ recommendation, score, vendors, comparisonData, onSelect, reasoning, keyStrengths, rankings }) {
    if (!recommendation) return null;
    const d = comparisonData[recommendation];
    // Use backend rankings if available, else derive from calcAIScore
    const allScores = (rankings && rankings.length > 0)
        ? rankings.map(r => ({ v: r.vendor, s: r.score }))
        : vendors.map(v => ({ v, s: calcAIScore(comparisonData[v]) })).sort((a, b) => b.s - a.s);

    return (
        <div className="glass-card p-6" style={{ borderLeft: '4px solid #a78bfa' }}>
            <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-purple-500/20 rounded-xl"><Brain size={20} className="text-purple-400" /></div>
                <h3 className="text-white font-bold text-lg">AI Best Vendor Recommendation</h3>
            </div>

            <div className="grid grid-cols-12 gap-6">
                {/* Winner card */}
                <div className="col-span-5 p-5 rounded-2xl border-2 border-yellow-500/40" style={{ background: 'rgba(234,179,8,0.07)' }}>
                    <div className="flex items-center gap-2 mb-1">
                        <Star size={16} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-yellow-400 text-xs font-bold uppercase tracking-wider">Top Pick</span>
                    </div>
                    <h4 className="text-2xl font-black text-white mt-2">{recommendation}</h4>
                    <div className="text-5xl font-black mt-3 mb-1" style={{ color: '#a78bfa' }}>
                        {score.toFixed(1)}
                    </div>
                    <div className="text-gray-400 text-xs mb-4">Composite AI Score / 100</div>
                    <div className="space-y-1.5 text-sm">
                        {[
                            { label: 'Price Index', val: d.price, lower: true },
                            { label: 'On-Time Delivery', val: `${d.onTime}%` },
                            { label: 'Quality Score', val: `${d.quality}/100` },
                            { label: 'Risk Score', val: d.risk, lower: true },
                            { label: 'Contract Compliance', val: `${d.contractCompliance}%` },
                        ].map(item => (
                            <div key={item.label} className="flex justify-between text-gray-300">
                                <span className="text-gray-400">{item.label}</span>
                                <span className="font-semibold text-white">{item.val}</span>
                            </div>
                        ))}
                    </div>
                    <button
                        onClick={() => onSelect(recommendation)}
                        className="mt-4 w-full py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 text-black"
                        style={{ background: 'linear-gradient(90deg, #fbbf24, #f59e0b)' }}
                    >
                        Select {recommendation} <ArrowRight size={14} />
                    </button>
                </div>

                {/* Ranking of all */}
                <div className="col-span-7">
                    <h5 className="text-gray-400 text-xs uppercase tracking-wider mb-3 font-semibold">Full Ranking</h5>
                    <div className="space-y-2">
                        {allScores.map((item, i) => {
                            const pct = ((item.s / 300) * 100).toFixed(0);
                            const rankColors = ['#fbbf24', '#9ca3af', '#b45309'];
                            const color = i < 3 ? rankColors[i] : '#4b5563';
                            return (
                                <div key={item.v} className="flex items-center gap-3">
                                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                                        style={{ background: `${color}25`, color }}>
                                        {i + 1}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <span className="text-white text-sm font-medium">{item.v}</span>
                                            <span className="text-xs font-bold" style={{ color: i === 0 ? '#a78bfa' : '#9ca3af' }}>
                                                {item.s.toFixed(1)}
                                            </span>
                                        </div>
                                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                            <div className="h-full rounded-full transition-all"
                                                style={{ width: `${Math.min(100, item.s / 3)}%`, background: i === 0 ? '#a78bfa' : color }} />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Justification — uses Groq AI reasoning when available */}
                    <div className="mt-4 p-4 rounded-xl text-sm text-gray-300 leading-relaxed"
                        style={{ background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.2)' }}>
                        <strong className="text-purple-300">Why {recommendation}?</strong>
                        <p className="mt-1 text-gray-400">
                            {reasoning ||
                                `Scored highest across weighted criteria (Price 20% · Risk 20% · On-Time 25% · Quality 20% · Compliance 15%).${d.onTime >= 90 ? ` Exceptional ${d.onTime}% on-time delivery.` : ''}${d.risk < 30 ? ` Low risk score of ${d.risk}.` : ''}${d.contractCompliance >= 95 ? ` Contract compliance at ${d.contractCompliance}%.` : ''}`
                            }
                        </p>
                        {keyStrengths && keyStrengths.length > 0 && (
                            <ul className="mt-2 space-y-1">
                                {keyStrengths.map((s, i) => (
                                    <li key={i} className="flex items-center gap-1.5 text-xs text-purple-300">
                                        <span className="text-purple-400">•</span> {s}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function VendorComparison() {
    const navigate = useNavigate();
    const [comparisonData, setComparisonData] = useState(defaultComparisonData);
    const [allVendors, setAllVendors] = useState([]);
    const [selectedVendors, setSelectedVendors] = useState([]);
    const [aiRecommendation, setAiRecommendation] = useState(null);
    const [aiScore, setAiScore] = useState(null);
    const [aiReasoning, setAiReasoning] = useState('');
    const [aiKeyStrengths, setAiKeyStrengths] = useState([]);
    const [aiRankings, setAiRankings] = useState([]);
    const [aiError, setAiError] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showCSVModal, setShowCSVModal] = useState(false);
    const [csvSource, setCsvSource] = useState(false);
    const [cardPage, setCardPage] = useState(0);
    const [dbLoading, setDbLoading] = useState(true);
    const CARDS_PER_PAGE = 4;
    const { formatAmount } = useCurrency();

    // Fetch real vendors from DB on mount
    useEffect(() => {
        const fetchVendors = async () => {
            try {
                const token = getAuthToken();
                const res = await fetch(`${API_BASE}/api/vendors/comparison-data`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    const names = Object.keys(data);
                    if (names.length > 0) {
                        setComparisonData(data);
                        setAllVendors(names);
                        setSelectedVendors(names.slice(0, 3));
                    }
                }
            } catch (e) {
                console.error('Failed to load vendors from DB:', e);
            }
            setDbLoading(false);
        };
        fetchVendors();
    }, []);

    const toggleVendor = (vendor) => {
        setSelectedVendors(prev =>
            prev.includes(vendor) ? prev.filter(v => v !== vendor) : [...prev, vendor]
        );
        setAiRecommendation(null);
        setCardPage(0);
    };

    const removeVendor = (vendor) => {
        setSelectedVendors(prev => prev.filter(v => v !== vendor));
        setAiRecommendation(null);
        setCardPage(0);
    };

    const selectAll = () => { setSelectedVendors([...allVendors]); setAiRecommendation(null); setCardPage(0); };
    const deselectAll = () => { setSelectedVendors([]); setAiRecommendation(null); setCardPage(0); };

    const handleAiRecommend = async () => {
        setIsAnalyzing(true);
        setAiError('');
        setAiRecommendation(null);
        try {
            const token = getAuthToken();
            // Build the subset of vendor data for selected vendors
            const selectedData = {};
            selectedVendors.forEach(v => { selectedData[v] = comparisonData[v]; });

            const resp = await fetch(`${API_BASE}/api/vendor-comparison/ai-recommend`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ vendors: selectedData }),
            });
            const json = await resp.json();

            if (!resp.ok) {
                setAiError(json.error || 'AI analysis failed.');
                setIsAnalyzing(false);
                return;
            }

            const rec = json.recommendation;
            setAiRecommendation(rec.recommendedVendor);
            setAiScore(rec.score);
            setAiReasoning(rec.reasoning || '');
            setAiKeyStrengths(rec.keyStrengths || []);
            setAiRankings(rec.rankings || []);
        } catch (err) {
            setAiError('Network error: ' + err.message);
        }
        setIsAnalyzing(false);
    };

    // When CSV vendors are loaded from backend → load ALL vendors, select all by default
    const handleVendorsLoaded = (newData) => {
        const csvVendors = Object.keys(newData);
        setComparisonData(newData);
        setAllVendors(csvVendors);
        setSelectedVendors(csvVendors);
        setAiRecommendation(null);
        setAiReasoning('');
        setAiKeyStrengths([]);
        setAiRankings([]);
        setAiError('');
        setCsvSource(true);
        setCardPage(0);
    };

    const handleSelectVendor = (vendorName) => {
        // Persist real vendor data so VendorSelection & POCreation can consume it
        sessionStorage.setItem('procure_selected_vendor', JSON.stringify({
            vendorName,
            metrics: comparisonData[vendorName] || {},
            aiReasoning: aiReasoning || '',
            aiScore: aiScore || null,
            allVendors: selectedVendors,
        }));
        navigate(`/procurement/vendor-selection/RFQ-2024-001/${vendorName.replace(/\s+/g, '-').toLowerCase()}`);
    };

    // ── Pagination (shared by cards + metrics table) ──────────────────────────
    const totalPages  = Math.ceil(selectedVendors.length / CARDS_PER_PAGE) || 1;
    const safePage    = Math.min(cardPage, totalPages - 1);
    const pageVendors = selectedVendors.slice(safePage * CARDS_PER_PAGE, (safePage + 1) * CARDS_PER_PAGE);

    return (
        <div className="space-y-8" style={{ overflowX: 'hidden', maxWidth: '100%' }}>
            {/* Header */}
            <div className="flex justify-between items-end flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Vendor Comparison</h1>
                    <p className="text-gray-400">Side-by-side analysis to identify the best partners.</p>
                    {csvSource && (
                        <div className="flex items-center gap-1.5 mt-2 text-xs text-green-400">
                            <CheckCircle size={12} /> CSV data loaded — AI analysis auto-applied
                        </div>
                    )}
                </div>
                <div className="flex gap-3 flex-wrap items-center">
                    {/* Upload CSV Button */}
                    <button
                        onClick={() => setShowCSVModal(true)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-blue-500/40 text-blue-400 font-semibold text-sm hover:bg-blue-500/10 transition-all"
                        style={{ background: 'rgba(96,165,250,0.07)' }}
                    >
                        <Upload size={16} /> Upload CSV
                    </button>

                    {selectedVendors.length > 0 && (
                        <span className="text-sm text-gray-400">
                            <span className="text-white font-bold">{selectedVendors.length}</span> of <span className="text-white font-bold">{allVendors.length}</span> vendors selected
                        </span>
                    )}

                    {/* AI Recommend Button */}
                    <button
                        onClick={handleAiRecommend}
                        disabled={isAnalyzing || selectedVendors.length < 2}
                        className={`btn-primary flex items-center gap-2 ${aiRecommendation ? 'bg-blue-600 text-white border-none' : ''} ${isAnalyzing ? 'animate-pulse' : ''}`}
                    >
                        <Sparkles size={18} className={aiRecommendation ? 'text-yellow-300' : 'text-blue-600'} />
                        {isAnalyzing ? 'Analyzing...' : aiRecommendation ? 'Recommendation Ready ✓' : 'AI Recommend Best Fit'}
                    </button>
                </div>
            </div>

            {/* AI Error */}
            {aiError && (
                <div className="flex items-center gap-2 p-4 rounded-xl text-sm text-red-300 border border-red-500/30 bg-red-500/10">
                    <AlertTriangle size={16} className="flex-shrink-0" /> {aiError}
                </div>
            )}

            {/* AI Result Banner (shows when recommendation is ready) */}
            {aiRecommendation && (
                <AIResultBanner
                    recommendation={aiRecommendation}
                    score={aiScore}
                    vendors={selectedVendors}
                    comparisonData={comparisonData}
                    onSelect={handleSelectVendor}
                    reasoning={aiReasoning}
                    keyStrengths={aiKeyStrengths}
                    rankings={aiRankings}
                />
            )}

            {/* ── Vendor Selection Panel ─────────────────────────────────────── */}
            {allVendors.length > 0 && (
                <div className="glass-card p-5" style={{ overflow: 'hidden' }}>
                    {/* Header row */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <h3 className="text-white font-bold text-sm">Select Vendors to Compare</h3>
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                {selectedVendors.length}/{allVendors.length}
                            </span>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={selectAll} className="px-3 py-1 text-xs font-semibold rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30 hover:bg-blue-500/25 transition-colors">
                                Select All
                            </button>
                            <button onClick={deselectAll} className="px-3 py-1 text-xs font-semibold rounded-lg bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 transition-colors">
                                Deselect All
                            </button>
                        </div>
                    </div>

                    {/* Pure vertical scrollable list — single column, never expands width */}
                    <div style={{ maxHeight: 240, overflowY: 'auto', overflowX: 'hidden' }} className="custom-scrollbar">
                        {allVendors.map(vendor => {
                            const isSelected = selectedVendors.includes(vendor);
                            const isWinner = aiRecommendation === vendor;
                            const cat = comparisonData[vendor]?.categories?.[0];
                            return (
                                <button
                                    key={vendor}
                                    onClick={() => toggleVendor(vendor)}
                                    className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg transition-all duration-150 mb-1"
                                    style={{
                                        background: isWinner
                                            ? 'rgba(251,191,36,0.10)'
                                            : isSelected
                                                ? 'rgba(59,130,246,0.12)'
                                                : 'rgba(255,255,255,0.03)',
                                        border: `1px solid ${
                                            isWinner
                                                ? 'rgba(251,191,36,0.4)'
                                                : isSelected
                                                    ? 'rgba(59,130,246,0.35)'
                                                    : 'rgba(255,255,255,0.07)'
                                        }`,
                                        minWidth: 0,
                                    }}
                                >
                                    {/* Checkbox */}
                                    <span
                                        className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
                                        style={{
                                            background: isSelected ? (isWinner ? '#fbbf24' : '#3b82f6') : 'rgba(255,255,255,0.08)',
                                            border: isSelected ? 'none' : '1.5px solid rgba(255,255,255,0.18)',
                                        }}
                                    >
                                        {isSelected && <CheckCircle size={10} style={{ color: isWinner ? '#000' : '#fff' }} />}
                                    </span>

                                    {/* Vendor name — truncates, never pushes layout */}
                                    <span
                                        className="text-sm font-medium flex-1 truncate"
                                        style={{ color: isWinner ? '#fbbf24' : isSelected ? '#93c5fd' : '#9ca3af', minWidth: 0 }}
                                    >
                                        {vendor}
                                    </span>

                                    {/* Category badge */}
                                    {cat && (
                                        <span className="text-xs px-1.5 py-0.5 rounded flex-shrink-0 ml-2" style={{ background: 'rgba(255,255,255,0.06)', color: '#6b7280' }}>
                                            {cat}
                                        </span>
                                    )}

                                    {isWinner && <Star size={11} className="fill-yellow-400 text-yellow-400 flex-shrink-0 ml-1" />}
                                </button>
                            );
                        })}
                    </div>

                    {selectedVendors.length === 0 && (
                        <p className="text-gray-500 text-xs text-center mt-2">Select at least 2 vendors to compare.</p>
                    )}
                </div>
            )}

            {/* ── Comparison Cards — paginated 4 per page ────────────────────── */}
            {selectedVendors.length > 0 && (
                <div>
                    {/* Prev / Next row — only shown when there is more than one page */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm text-gray-400">
                                Showing{' '}
                                <span className="text-white font-semibold">
                                    {safePage * CARDS_PER_PAGE + 1}–{Math.min((safePage + 1) * CARDS_PER_PAGE, selectedVendors.length)}
                                </span>{' '}of{' '}
                                <span className="text-white font-semibold">{selectedVendors.length}</span> vendors
                            </span>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setCardPage(p => Math.max(0, p - 1))}
                                    disabled={safePage === 0}
                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm font-medium text-white"
                                >
                                    <ChevronLeft size={16} /> Prev
                                </button>
                                <span className="text-xs text-gray-500 font-semibold tabular-nums">
                                    {safePage + 1} / {totalPages}
                                </span>
                                <button
                                    onClick={() => setCardPage(p => Math.min(totalPages - 1, p + 1))}
                                    disabled={safePage === totalPages - 1}
                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm font-medium text-white"
                                >
                                    Next <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* 4-column card grid — never exceeds page width */}
                    <div className="grid gap-5" style={{ gridTemplateColumns: `repeat(${Math.min(pageVendors.length, 4)}, 1fr)` }}>
                        {pageVendors.map((vendor, index) => (
                            <div key={vendor} className="min-w-0 fade-up" style={{ animationDelay: `${index * 0.07}s` }}>
                                <ComparisonCard
                                    vendor={vendor}
                                    data={comparisonData[vendor]}
                                    onRemove={removeVendor}
                                    isRecommended={aiRecommendation === vendor}
                                    category={comparisonData[vendor]?.categories?.[0] || undefined}
                                    onSelect={(v) => navigate(`/procurement/vendor-selection/RFQ-2024-001/${v.replace(/\s+/g, '-').toLowerCase()}`)}
                                    onViewProfile={(v) => navigate(`/procurement/vendors/view/${v.replace(/\s+/g, '-').toLowerCase()}`)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty state */}
            {selectedVendors.length === 0 && allVendors.length === 0 && (
                <div
                    onClick={() => setShowCSVModal(true)}
                    className="border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-gray-500 min-h-[300px] hover:border-blue-500/30 hover:bg-blue-500/5 transition-all cursor-pointer group"
                >
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Upload size={28} className="group-hover:text-blue-400" />
                    </div>
                    <p className="font-medium group-hover:text-blue-400">Upload a CSV to get started</p>
                    <p className="text-xs mt-2">Supports PO-format CSV with multiple vendors</p>
                </div>
            )}

            {/* Detailed Metrics Table */}
            {selectedVendors.length > 0 && (
                <div className="space-y-8 fade-up" style={{ animationDelay: '0.4s' }}>
                    <div className="glass-card overflow-hidden">
                        <div className="p-6 border-b border-white/10 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-white">Detailed Metrics Comparison</h3>
                            {totalPages > 1 && (
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setCardPage(p => Math.max(0, p - 1))}
                                        disabled={safePage === 0}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs font-medium text-white"
                                    >
                                        <ChevronLeft size={14} /> Prev
                                    </button>
                                    <span className="text-xs text-gray-500 font-semibold tabular-nums">
                                        {safePage + 1} / {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCardPage(p => Math.min(totalPages - 1, p + 1))}
                                        disabled={safePage === totalPages - 1}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs font-medium text-white"
                                    >
                                        Next <ChevronRight size={14} />
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-white/5">
                                        <th className="text-left py-4 px-6 text-sm font-bold text-gray-400 uppercase tracking-wider">Metric</th>
                                        {pageVendors.map(vendor => (
                                            <th key={vendor} className={`text-center py-4 px-6 text-sm font-bold uppercase tracking-wider ${aiRecommendation === vendor ? 'text-yellow-400' : 'text-white'}`}>
                                                {aiRecommendation === vendor && '🏆 '}
                                                <button
                                                    onClick={() => navigate(`/procurement/vendors/view/${vendor.replace(/\s+/g, '-').toLowerCase()}`)}
                                                    className="hover:text-blue-400 transition-colors hover:underline"
                                                >
                                                    {vendor}
                                                </button>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {[
                                        { label: 'Price Index (Lower is better)', key: 'price', format: v => v, best: 'min' },
                                        { label: 'Delivery Time (Days)', key: 'delivery', format: v => `${v} days`, best: 'min' },
                                        { label: 'On-Time Delivery', key: 'onTime', format: v => `${v}%`, best: 'max' },
                                        { label: 'Invoice Accuracy', key: 'invoiceAccuracy', format: v => `${v}%`, best: 'max' },
                                        { label: 'Quality Score', key: 'quality', format: v => `${v}/100`, best: 'max' },
                                        { label: 'Risk Score (Lower is better)', key: 'risk', format: v => v, best: 'min' },
                                        { label: 'Contract Compliance', key: 'contractCompliance', format: v => `${v}%`, best: 'max' },
                                        { label: 'Total Spend', key: 'totalSpend', format: v => formatAmount(v, { compact: true }), best: 'max' },
                                        {
                                            label: 'AI Score', key: '_ai', format: v => v.toFixed(1), best: 'max',
                                            custom: v => calcAIScore(comparisonData[v])
                                        },
                                    ].map(metric => {
                                        const getVal = v => metric.custom ? metric.custom(v) : comparisonData[v][metric.key];
                                        const values = pageVendors.map(getVal);
                                        const bestValue = metric.best === 'max' ? Math.max(...values) : Math.min(...values);
                                        return (
                                            <tr key={metric.key} className="hover:bg-white/5 transition-colors">
                                                <td className="py-4 px-6 font-medium text-gray-300">{metric.label}</td>
                                                {pageVendors.map(vendor => {
                                                    const val = getVal(vendor);
                                                    const isBest = val === bestValue;
                                                    return (
                                                        <td key={vendor} className={`py-4 px-6 text-center font-bold ${isBest ? 'text-emerald-400 bg-emerald-500/10' : 'text-white'}`}>
                                                            {metric.format(val)}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <ComparisonMetrics vendors={selectedVendors} data={comparisonData} />

                        {/* AI Insight Panel */}
                        <div className="glass-card flex flex-col justify-center">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-blue-600/20 rounded-xl">
                                    <Sparkles size={24} className="text-blue-400" />
                                </div>
                                <h3 className="text-xl font-bold text-white">AI Comparative Insight</h3>
                            </div>

                            {aiRecommendation ? (
                                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30">
                                        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                                            🏆 Top Pick: {aiRecommendation}
                                            <span className="text-xs text-purple-400 font-normal">({aiScore?.toFixed(1)} pts)</span>
                                        </h4>
                                        <p className="text-sm text-gray-300">
                                            {aiReasoning || <>Based on weighted scoring (price, risk, delivery, quality, compliance), <strong>{aiRecommendation}</strong> offers the best overall value.</>}
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <h5 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Key Differentiators</h5>
                                        {(aiKeyStrengths.length > 0 ? aiKeyStrengths.map(s => ({ label: s, desc: '' })) : [
                                            { label: 'Quality Assurance', desc: `${aiRecommendation} leads in quality and consistency.` },
                                            { label: 'Risk Profile', desc: `Low risk score minimises supply chain exposure.` },
                                            { label: 'SLA Reliability', desc: `Contract compliance and on-time delivery above group average.` },
                                        ]).map((item, i) => (
                                            <div key={i} className="flex items-start gap-3">
                                                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                                                <p className="text-sm text-gray-300">{item.desc ? <><strong className="text-white">{item.label}:</strong> {item.desc}</> : item.label}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => handleSelectVendor(aiRecommendation)}
                                        className="w-full py-3 rounded-xl bg-white text-black font-bold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                                    >
                                        Select {aiRecommendation} & Proceed <ArrowRight size={18} />
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 py-12">
                                    <Brain size={32} className="mx-auto mb-3 opacity-30" />
                                    <p className="mb-4 text-sm">Upload a CSV or click "AI Recommend Best Fit" to run AI analysis across selected vendors.</p>
                                    <button onClick={handleAiRecommend} className="px-6 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-colors text-sm">
                                        Run Analysis
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* CSV Upload Modal */}
            {showCSVModal && (
                <CSVUploadModal
                    onClose={() => setShowCSVModal(false)}
                    onVendorsLoaded={handleVendorsLoaded}
                />
            )}
        </div>
    );
}
