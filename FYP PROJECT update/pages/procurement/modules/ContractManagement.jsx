import React, { useState, useEffect } from 'react';
import {
    FileSignature, TrendingUp, AlertTriangle, RefreshCw, DollarSign,
    Clock, CheckCircle, Plus, Search, Filter, Eye,
    Edit, Trash2, ChevronRight, Calendar, Building2,
    Shield, Download, X, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import axios from 'axios';
import { useCurrency } from '../../../src/context/CurrencyContext';

// Status Colors
const statusColors = {
    'active': { bg: 'rgba(34,197,94,0.15)', text: '#22c55e', border: 'rgba(34,197,94,0.3)' },
    'expiring_soon': { bg: 'rgba(251,191,36,0.15)', text: '#fbbf24', border: 'rgba(251,191,36,0.3)' },
    'terminated': { bg: 'rgba(239,68,68,0.15)', text: '#ef4444', border: 'rgba(239,68,68,0.3)' },
    'pending_approval': { bg: 'rgba(168,85,247,0.15)', text: '#a855f7', border: 'rgba(168,85,247,0.3)' },
};

const approvalStatusColors = {
    'pending': { bg: 'rgba(168,85,247,0.15)', text: '#a855f7' },
    'approved': { bg: 'rgba(34,197,94,0.15)', text: '#22c55e' },
    'rejected': { bg: 'rgba(239,68,68,0.15)', text: '#ef4444' }
};

// Sparkline Component
function Sparkline({ data, color = '#60a5fa' }) {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const w = 60, h = 24;
    const pts = data.map((v, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = h - ((v - min) / range) * h;
        return `${x},${y}`;
    }).join(' ');
    return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
            <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" />
        </svg>
    );
}

// KPI Card
function KpiCard({ icon: Icon, label, value, sub, change, positive, sparkData, color, onClick }) {
    return (
        <div
            onClick={onClick}
            className="glass-card p-5 cursor-pointer hover:scale-105 transition-all duration-200"
            style={{ borderLeft: `3px solid ${color || '#60a5fa'}` }}
        >
            <div className="flex items-start justify-between mb-2">
                <div className="p-2 rounded-lg" style={{ background: `${color || '#60a5fa'}20` }}>
                    <Icon size={18} style={{ color: color || '#60a5fa' }} />
                </div>
                {sparkData && <Sparkline data={sparkData} color={color || '#60a5fa'} />}
            </div>
            <div className="text-2xl font-bold text-white mb-1">{value}</div>
            <div className="text-xs text-gray-400 mb-2">{label}</div>
            {change !== undefined && (
                <div className={`flex items-center gap-1 text-xs font-medium ${positive ? 'text-green-400' : 'text-red-400'}`}>
                    {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {change}% vs last quarter
                </div>
            )}
            {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
        </div>
    );
}

// Contract Detail Panel
function ContractDetailPanel({ contract, onClose, onRenew, formatAmountFrom }) {
    const [activeTab, setActiveTab] = useState('summary');
    const tabs = ['summary', 'terms'];

    const displayStatus = contract.display_status || contract.status;
    const sc = statusColors[displayStatus.toLowerCase()] || statusColors['active'];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)' }}>
            <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10"
                style={{ background: '#0d1117' }}>
                {/* Header */}
                <div className="flex items-start justify-between p-6 border-b border-white/10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="font-mono text-blue-400 font-bold text-lg">#{contract.id}</span>
                            <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: sc.bg, color: sc.text, border: `1px solid ${sc.border}` }}>
                                {displayStatus.toUpperCase()}
                            </span>
                        </div>
                        <h2 className="text-2xl font-bold text-white">{contract.title}</h2>
                        <p className="text-gray-400 text-sm">{contract.vendor_name}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-4 gap-0 border-b border-white/10 divide-x divide-white/10">
                    {[
                        { label: 'Total Value', value: formatAmountFrom(contract.value, contract.currency) },
                        { label: 'Start Date', value: new Date(contract.start_date).toLocaleDateString() },
                        { label: 'End Date', value: new Date(contract.end_date).toLocaleDateString() },
                        { label: 'Days Remaining', value: contract.days_remaining >= 0 ? `${Math.floor(contract.days_remaining)} days` : 'Expired' },
                    ].map(item => (
                        <div key={item.label} className="p-4 text-center">
                            <div className="text-sm font-semibold text-white">{item.value}</div>
                            <div className="text-xs text-gray-400 mt-1">{item.label}</div>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="flex border-b border-white/10 px-6 gap-1">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-3 text-sm font-medium transition-colors capitalize border-b-2 ${activeTab === tab
                                ? 'text-blue-400 border-blue-400'
                                : 'text-gray-400 border-transparent hover:text-white'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="p-6">
                    {activeTab === 'summary' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { label: 'Contract ID', value: contract.id },
                                    { label: 'Vendor', value: contract.vendor_name },
                                    { label: 'Vendor Email', value: contract.vendor_email },
                                    { label: 'Created By', value: contract.created_by_name },
                                    { label: 'Start Date', value: new Date(contract.start_date).toLocaleDateString() },
                                    { label: 'End Date', value: new Date(contract.end_date).toLocaleDateString() },
                                    { label: 'Total Value', value: formatAmountFrom(contract.value, contract.currency) },
                                    { label: 'Approval Status', value: contract.approval_status },
                                ].map(f => (
                                    <div key={f.label} className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
                                        <div className="text-xs text-gray-400">{f.label}</div>
                                        <div className="text-white font-medium mt-1">{f.value}</div>
                                    </div>
                                ))}
                            </div>
                            {contract.description && (
                                <div className="p-4 rounded-xl border border-white/10" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                    <h4 className="text-blue-400 font-semibold mb-2 text-sm">Description</h4>
                                    <p className="text-gray-300 text-sm">{contract.description}</p>
                                </div>
                            )}
                            <div className="flex gap-3 mt-4">
                                {contract.approval_status === 'approved' && contract.display_status === 'active' && contract.days_remaining < 30 && contract.days_remaining > 0 && (
                                    <button 
                                        onClick={() => onRenew(contract)}
                                        className="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 text-sm hover:bg-green-500/30 transition-colors flex items-center gap-2"
                                    >
                                        <RefreshCw size={14} /> Renew Contract
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'terms' && (
                        <div className="space-y-4">
                            <div className="p-4 rounded-xl border border-white/10" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                <h4 className="text-blue-400 font-semibold mb-3 text-sm">Contract Terms</h4>
                                <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                                    {contract.terms || 'No terms specified'}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// New Contract Modal
function NewContractModal({ onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        vendorName: '',
        vendorId: null,
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        value: '',
        currency: 'PKR',
        customTerms: ''
    });
    const [clauses, setClauses] = useState({
        paymentTerms: false,
        penaltyClause: false,
        deliveryObligations: false,
        confidentiality: false,
        warrantyGuarantee: false,
        terminationClause: false
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [vendorList, setVendorList] = useState([]);

    useEffect(() => {
        const fetchVendors = async () => {
            try {
                const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
                const res = await axios.get('/api/vendors', { headers: { Authorization: `Bearer ${token}` } });
                setVendorList(Array.isArray(res.data) ? res.data : []);
            } catch { /* ignore */ }
        };
        fetchVendors();
    }, []);

    const clauseDefinitions = [
        { key: 'paymentTerms', label: 'Payment Terms', description: 'Net-30 payment cycle; invoices due within 30 days of delivery confirmation.', critical: true, icon: '💰' },
        { key: 'penaltyClause', label: 'Penalty Clause', description: 'Late delivery penalty of 1% per day of contract value, max 10%.', critical: true, icon: '⚠️' },
        { key: 'deliveryObligations', label: 'Delivery Obligations', description: 'Vendor must deliver goods/services within agreed timelines and specifications.', critical: true, icon: '📦' },
        { key: 'confidentiality', label: 'Confidentiality & NDA', description: 'All proprietary information shared remains confidential for 3 years post-termination.', critical: false, icon: '🔒' },
        { key: 'warrantyGuarantee', label: 'Warranty & Guarantee', description: 'Minimum 12-month warranty on all delivered goods; defects replaced at vendor cost.', critical: false, icon: '🛡️' },
        { key: 'terminationClause', label: 'Termination Clause', description: 'Either party may terminate with 30 days written notice; breach allows immediate termination.', critical: false, icon: '🚪' }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleClauseToggle = (key) => {
        setClauses(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const buildTermsString = () => {
        const selectedClauses = clauseDefinitions
            .filter(c => clauses[c.key])
            .map(c => `${c.label}: ${c.description}`);
        const parts = [];
        if (selectedClauses.length > 0) parts.push(selectedClauses.join('\n'));
        if (formData.customTerms.trim()) parts.push(`Additional Terms: ${formData.customTerms.trim()}`);
        return parts.join('\n\n');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Validate critical clauses
        const missingCritical = clauseDefinitions
            .filter(c => c.critical && !clauses[c.key])
            .map(c => c.label);
        if (missingCritical.length > 0) {
            setError(`Please accept these required clauses: ${missingCritical.join(', ')}`);
            setLoading(false);
            return;
        }

        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const payload = {
                ...formData,
                terms: buildTermsString()
            };
            delete payload.customTerms;
            if (!payload.vendorId) delete payload.vendorId;
            const response = await axios.post('/api/contracts', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setLoading(false);
            onSuccess(response.data.contract);
            onClose();
        } catch (err) {
            setLoading(false);
            setError(err.response?.data?.error || 'Failed to create contract');
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.8)' }}>
            <div className="flex min-h-full items-center justify-center p-4">
            <div className="glass-card p-6 w-full max-w-2xl my-4">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white">Create New Contract</h3>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-gray-400"><X size={18} /></button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Vendor Dropdown */}
                        <div>
                            <label className="text-xs text-gray-400 mb-1 block font-semibold">Vendor *</label>
                            <select
                                name="vendorName"
                                value={formData.vendorName}
                                onChange={(e) => {
                                    const selected = vendorList.find(v => v.company_name === e.target.value);
                                    setFormData(prev => ({
                                        ...prev,
                                        vendorName: e.target.value,
                                        vendorId: selected ? selected.id : null
                                    }));
                                }}
                                required
                                className="w-full px-3 py-2.5 bg-[#0f0f13] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                            >
                                <option value="">Select a vendor...</option>
                                {vendorList.map(v => (
                                    <option key={v.id} value={v.company_name}>{v.company_name} ({v.email})</option>
                                ))}
                            </select>
                        </div>

                        {/* Currency */}
                        <div>
                            <label className="text-xs text-gray-400 mb-1 block font-semibold">Currency</label>
                            <select 
                                name="currency"
                                value={formData.currency}
                                onChange={handleChange}
                                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                            >
                                <option value="PKR">PKR</option>
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                            </select>
                        </div>
                    </div>

                    {/* Contract Title */}
                    <div>
                        <label className="text-xs text-gray-400 mb-1 block font-semibold">Contract Title *</label>
                        <input 
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g., Annual IT Support Services"
                            required
                            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="text-xs text-gray-400 mb-1 block font-semibold">Description</label>
                        <textarea 
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Contract overview..."
                            rows="3"
                            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 resize-none"
                        />
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-gray-400 mb-1 block font-semibold">Start Date *</label>
                            <input 
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                min={new Date().toISOString().split('T')[0]}
                                required
                                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 mb-1 block font-semibold">End Date *</label>
                            <input 
                                type="date"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                min={formData.startDate || new Date().toISOString().split('T')[0]}
                                required
                                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {/* Value */}
                    <div>
                        <label className="text-xs text-gray-400 mb-1 block font-semibold">Contract Value *</label>
                        <input 
                            type="number"
                            name="value"
                            value={formData.value}
                            onChange={handleChange}
                            placeholder="0.00"
                            step="0.01"
                            required
                            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Terms & Conditions — Structured Clauses */}
                    <div>
                        <label className="text-xs text-gray-400 mb-2 block font-semibold">Terms & Conditions *</label>
                        <p className="text-xs text-gray-500 mb-3">Select the applicable clauses. <span className="text-red-400">★</span> marked clauses are mandatory.</p>
                        <div className="grid grid-cols-2 gap-2.5 mb-3">
                            {clauseDefinitions.map(clause => {
                                const isChecked = clauses[clause.key];
                                return (
                                    <button
                                        key={clause.key}
                                        type="button"
                                        onClick={() => handleClauseToggle(clause.key)}
                                        className={`text-left p-3 rounded-lg border transition-all duration-200 ${
                                            isChecked 
                                                ? 'border-blue-500/50 bg-blue-500/10' 
                                                : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8'
                                        }`}
                                    >
                                        <div className="flex items-start gap-2">
                                            <div className={`mt-0.5 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center text-xs ${
                                                isChecked 
                                                    ? 'bg-blue-500 border-blue-500 text-white' 
                                                    : 'border-gray-500 text-transparent'
                                            }`}>
                                                ✓
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-sm">{clause.icon}</span>
                                                    <span className="text-sm font-medium text-white">{clause.label}</span>
                                                    {clause.critical && <span className="text-red-400 text-xs">★</span>}
                                                </div>
                                                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{clause.description}</p>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        
                        {/* Custom Additional Terms */}
                        <div>
                            <label className="text-xs text-gray-400 mb-1 block font-semibold">Additional Custom Clauses (Optional)</label>
                            <textarea 
                                name="customTerms"
                                value={formData.customTerms}
                                onChange={handleChange}
                                placeholder="Add any additional terms not covered by the standard clauses above..."
                                rows="3"
                                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 resize-none"
                            />
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button 
                            type="button"
                            onClick={onClose} 
                            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 rounded-lg text-white text-sm font-semibold"
                        >
                            {loading ? 'Creating...' : 'Create Contract'}
                        </button>
                    </div>
                </form>
            </div>            </div>        </div>
    );
}

// Renew Contract Modal
function RenewContractModal({ contract, onClose, onSuccess }) {
    const [newEndDate, setNewEndDate] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const response = await axios.post(`/api/contracts/${contract.id}/renew`, 
                { newEndDate },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setLoading(false);
            onSuccess(response.data.contract);
            onClose();
        } catch (err) {
            setLoading(false);
            setError(err.response?.data?.error || 'Failed to renew contract');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)' }}>
            <div className="glass-card p-6 w-full max-w-xl">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white">Renew Contract</h3>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-gray-400"><X size={18} /></button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="p-4 rounded-lg border border-white/10" style={{ background: 'rgba(255,255,255,0.03)' }}>
                        <h4 className="text-sm font-semibold text-white mb-2">{contract.title}</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-400">Current End Date:</span>
                                <div className="text-white font-medium">{new Date(contract.end_date).toLocaleDateString()}</div>
                            </div>
                            <div>
                                <span className="text-gray-400">Days Remaining:</span>
                                <div className="text-yellow-400 font-medium">{Math.floor(contract.days_remaining)} days</div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-gray-400 mb-1 block font-semibold">New End Date *</label>
                        <input 
                            type="date"
                            value={newEndDate}
                            onChange={(e) => setNewEndDate(e.target.value)}
                            min={new Date(contract.end_date).toISOString().split('T')[0]}
                            required
                            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                        />
                        <p className="text-xs text-gray-400 mt-1">Must be after current end date</p>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button 
                            type="button"
                            onClick={onClose} 
                            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 rounded-lg text-white text-sm font-semibold flex items-center gap-2"
                        >
                            {loading ? 'Processing...' : <><RefreshCw size={14} /> Renew Contract</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Main Component
export default function ContractManagement() {
    const { formatAmountFrom } = useCurrency();
    const [contracts, setContracts] = useState([]);
    const [stats, setStats] = useState({
        active_count: 0,
        expiring_soon_count: 0,
        terminated_count: 0,
        pending_approval_count: 0,
        total_active_value: 0,
        total_approved_value: 0
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedContract, setSelectedContract] = useState(null);
    const [showNewModal, setShowNewModal] = useState(false);
    const [showRenewModal, setShowRenewModal] = useState(false);
    const [renewContract, setRenewContract] = useState(null);
    const [loading, setLoading] = useState(false);

    // Fetch contracts and stats with auto-polling
    useEffect(() => {
        fetchContracts();
        fetchStats();

        // Set up auto-refresh every 5 seconds
        const pollingInterval = setInterval(() => {
            fetchContracts();
            fetchStats();
        }, 5000);

        return () => clearInterval(pollingInterval);
    }, []);

    const fetchContracts = async () => {
        try {
            setLoading(true);
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            // Fetch ALL contracts (both pending and approved) for this procurement officer
            const response = await axios.get('/api/contracts', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setContracts(response.data.contracts || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching contracts:', error);
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            const response = await axios.get('/api/contracts/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(response.data.stats || {});
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleNewContractSuccess = () => {
        fetchContracts();
        fetchStats();
    };

    const handleRenewalSuccess = () => {
        fetchContracts();
        fetchStats();
        setSelectedContract(null);
    };

    const handleRenew = (contract) => {
        setRenewContract(contract);
        setShowRenewModal(true);
    };

    // Separate pending and approved contracts
    const pendingContracts = contracts.filter(c => c.approval_status === 'pending');
    const approvedContracts = contracts.filter(c => c.approval_status === 'approved');

    // Calculate KPI data
    const expiringSoonCount = approvedContracts.filter(c => c.display_status === 'expiring_soon').length;
    const activeCount = approvedContracts.filter(c => c.status === 'active').length;
    const totalApprovedCount = approvedContracts.length;

    const kpis = [
        { 
            icon: FileSignature, 
            label: 'Total Approved Contracts', 
            value: totalApprovedCount, 
            change: 12, 
            positive: true, 
            sparkData: [3, 4, 5, 5, 6, 6], 
            color: '#60a5fa' 
        },
        { 
            icon: CheckCircle, 
            label: 'Active Contracts', 
            value: activeCount, 
            change: 8, 
            positive: true, 
            sparkData: [1, 2, 2, 3, 3, 2], 
            color: '#22c55e' 
        },
        { 
            icon: AlertTriangle, 
            label: 'Expiring in 30 Days', 
            value: expiringSoonCount, 
            change: 50, 
            positive: false, 
            sparkData: [0, 1, 1, 2, 2, 2], 
            color: '#f59e0b' 
        },
        { 
            icon: DollarSign, 
            label: 'Total Contract Value', 
            value: formatAmountFrom(stats.total_approved_value || 0, 'USD', { compact: true }), 
            change: 18, 
            positive: true, 
            sparkData: [1.2, 1.4, 1.6, 1.3, 1.7, 1.9], 
            color: '#10b981' 
        },
    ];

    const expiringSoon = approvedContracts
        .filter(c => c.display_status === 'expiring_soon')
        .sort((a, b) => (a.days_remaining || 0) - (b.days_remaining || 0))
        .slice(0, 5);

    const filteredApprovedContracts = approvedContracts.filter(c => {
        const matchSearch = String(c.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.vendor_name || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus =
            filterStatus === 'all' ||
            (filterStatus === 'active' && c.status === 'active') ||
            (filterStatus === 'expiring_soon' && c.display_status === 'expiring_soon') ||
            (filterStatus === 'terminated' && c.status === 'terminated');
        return matchSearch && matchStatus;
    });

    const filteredPendingContracts = pendingContracts.filter(c => {
        const matchSearch = String(c.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.vendor_name || '').toLowerCase().includes(searchTerm.toLowerCase());
        return matchSearch;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">📋 Contract Management</h1>
                    <p className="text-gray-400 text-sm">Manage approved contracts and track expiry dates</p>
                </div>
                <button 
                    onClick={() => setShowNewModal(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-bold flex items-center gap-2"
                >
                    <Plus size={16} /> New Contract
                </button>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-4 gap-4">
                {kpis.map((kpi, i) => (
                    <KpiCard key={i} {...kpi} />
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-12 gap-6">
                {/* Status Summary */}
                <div className="col-span-4 glass-card p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <FileSignature size={16} className="text-blue-400" /> Contract Status
                    </h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Active', count: activeCount, color: '#22c55e' },
                            { label: 'Expiring Soon', count: expiringSoonCount, color: '#f59e0b' },
                            { label: 'Terminated', count: contracts.filter(c => c.status === 'terminated').length, color: '#ef4444' }
                        ].map(item => (
                            <div key={item.label} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                                    <span className="text-sm text-gray-300">{item.label}</span>
                                </div>
                                <span className="text-sm font-semibold text-white">{item.count}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Expiring Soon Panel */}
                <div className="col-span-8 glass-card p-6" style={{ borderLeft: '3px solid #f59e0b' }}>
                    <h3 className="text-yellow-400 font-bold mb-4 flex items-center gap-2 uppercase tracking-wide text-sm">
                        <AlertTriangle size={16} /> ⚡ Expiring Soon — Take Action
                    </h3>
                    <div className="space-y-3">
                        {expiringSoon.length === 0 ? (
                            <p className="text-gray-400 text-sm">No contracts expiring within 30 days.</p>
                        ) : expiringSoon.map(c => {
                            const urgencyColor = (c.days_remaining || 0) <= 14 ? '#ef4444' : '#f97316';
                            return (
                                <div key={c.id} className="flex items-center justify-between p-3 rounded-xl border" style={{ background: 'rgba(255,255,255,0.03)', borderColor: `${urgencyColor}40` }}>
                                    <div className="flex items-center gap-4 flex-1">
                                        <span className="font-mono text-sm font-bold text-blue-400">{c.id}</span>
                                        <div className="flex-1">
                                            <span className="text-white font-medium text-sm">{c.title}</span>
                                            <p className="text-gray-400 text-xs">{c.vendor_name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="px-3 py-1 rounded-full text-xs font-bold border" style={{ color: urgencyColor, borderColor: `${urgencyColor}60`, background: `${urgencyColor}15` }}>
                                            {Math.floor(c.days_remaining || 0)} days left
                                        </span>
                                        <button 
                                            onClick={() => handleRenew(c)}
                                            className="px-3 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg text-xs font-medium hover:bg-green-500/30 transition-colors"
                                        >
                                            Renew
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Pending Contracts Section */}
            {pendingContracts.length > 0 && (
                <div className="glass-card overflow-hidden border-l-4" style={{ borderColor: '#a855f7' }}>
                    <div className="p-4 bg-purple-900/20 border-b border-white/10">
                        <h3 className="text-white font-bold flex items-center gap-2">
                            <Clock size={16} className="text-purple-400" /> 
                            My Pending Contracts ({pendingContracts.length})
                        </h3>
                        <p className="text-xs text-gray-400 mt-1">Waiting for admin approval</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-xs text-gray-400 border-b border-white/10 bg-white/2">
                                    {['Contract ID', 'Title', 'Vendor', 'Start Date', 'End Date', 'Value', 'Actions'].map(h => (
                                        <th key={h} className="px-4 py-3 font-medium">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredPendingContracts.map(c => {
                                    const ac = approvalStatusColors['pending'];
                                    return (
                                        <tr key={c.id} className="hover:bg-white/5 transition-colors group">
                                            <td className="px-4 py-3 font-mono text-blue-400 text-sm font-bold">{c.id}</td>
                                            <td className="px-4 py-3 text-white font-medium text-sm">{c.title}</td>
                                            <td className="px-4 py-3 text-gray-300 text-sm">{c.vendor_name}</td>
                                            <td className="px-4 py-3 text-gray-400 text-sm">{new Date(c.start_date).toLocaleDateString()}</td>
                                            <td className="px-4 py-3 text-gray-400 text-sm">{new Date(c.end_date).toLocaleDateString()}</td>
                                            <td className="px-4 py-3 text-white font-semibold text-sm">{formatAmountFrom(c.value, c.currency)}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={() => setSelectedContract(c)}
                                                        className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" 
                                                        title="View"
                                                    >
                                                        <Eye size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Approved Contracts Table */}
            <div className="glass-card overflow-hidden">
                {/* Toolbar */}
                <div className="p-4 border-b border-white/10 flex items-center gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search contracts..."
                            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-white/30"
                        />
                    </div>
                    <div className="flex gap-1">
                        {['all', 'active', 'expiring_soon', 'terminated'].map(s => (
                            <button 
                                key={s}
                                onClick={() => setFilterStatus(s)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterStatus === s ? 'bg-white text-black' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
                            >
                                {s === 'all' ? 'All' : s.replace('_', ' ').toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs text-gray-400 border-b border-white/10">
                                {['Contract ID', 'Title', 'Vendor', 'Start Date', 'End Date', 'Value', 'Status', 'Actions'].map(h => (
                                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredApprovedContracts.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-4 py-6 text-center text-gray-400">
                                        No approved contracts found
                                    </td>
                                </tr>
                            ) : filteredApprovedContracts.map(c => {
                                const displayStatus = c.display_status || c.status;
                                const sc = statusColors[displayStatus.toLowerCase()] || statusColors['active'];
                                return (
                                    <tr key={c.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-4 py-3 font-mono text-blue-400 text-sm font-bold">{c.id}</td>
                                        <td className="px-4 py-3 text-white font-medium text-sm">{c.title}</td>
                                        <td className="px-4 py-3 text-gray-300 text-sm">{c.vendor_name}</td>
                                        <td className="px-4 py-3 text-gray-400 text-sm">{new Date(c.start_date).toLocaleDateString()}</td>
                                        <td className="px-4 py-3 text-gray-400 text-sm">{new Date(c.end_date).toLocaleDateString()}</td>
                                        <td className="px-4 py-3 text-white font-semibold text-sm">{formatAmountFrom(c.value, c.currency)}</td>
                                        <td className="px-4 py-3">
                                            <span className="px-2.5 py-1 rounded-full text-xs font-medium border" style={{ background: sc.bg, color: sc.text, borderColor: sc.border }}>
                                                {displayStatus.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => setSelectedContract(c)}
                                                    className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" 
                                                    title="View"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modals */}
            {selectedContract && (
                <ContractDetailPanel
                    contract={selectedContract}
                    formatAmountFrom={formatAmountFrom}
                    onClose={() => setSelectedContract(null)}
                    onRenew={handleRenew}
                />
            )}

            {showNewModal && (
                <NewContractModal
                    onClose={() => setShowNewModal(false)}
                    onSuccess={handleNewContractSuccess}
                />
            )}

            {showRenewModal && renewContract && (
                <RenewContractModal
                    contract={renewContract}
                    onClose={() => {
                        setShowRenewModal(false);
                        setRenewContract(null);
                    }}
                    onSuccess={handleRenewalSuccess}
                />
            )}
        </div>
    );
}
