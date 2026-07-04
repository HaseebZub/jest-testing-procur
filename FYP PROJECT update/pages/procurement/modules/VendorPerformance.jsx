import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Star, TrendingUp, TrendingDown, Package, DollarSign, Clock, AlertTriangle, CheckCircle, XCircle, Ban, Flag } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import VendorTransactionHistory from '../../../src/components/vendor/VendorTransactionHistory';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function VendorPerformance() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [vendor, setVendor] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showBlockModal, setShowBlockModal] = useState(false);
    const [showRiskModal, setShowRiskModal] = useState(false);
    const { formatAmount, chartFormatter } = useCurrency();

    useEffect(() => {
        fetchVendorDetails();
    }, [id]);

    const fetchVendorDetails = async () => {
        try {
            setIsLoading(true);
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');

            const response = await fetch(`${API_BASE}/vendors/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error('Failed to fetch vendor');

            const data = await response.json();
            setVendor({
                id: data.id,
                name: data.company_name || data.name,
                category: data.category || 'General',
                riskScore: data.risk_level || 'low',
                aiRating: 4.2,
                onTimeDelivery: data.delivery_rating || 0,
                invoiceAccuracy: 88,
                contractCompliance: 90,
                totalSpend: 250000,
                totalOrders: 42,
                score: data.performance_score || 0,
                delivery: data.delivery_rating || 0,
                quality: data.quality_rating || 0,
                email: data.email,
                phone: data.phone,
                status: data.status
            });
            setIsLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setIsLoading(false);
        }
    };

    // Mock trend data
    const deliveryTrend = [
        { month: 'Jan', value: 85 }, { month: 'Feb', value: 88 }, { month: 'Mar', value: 82 },
        { month: 'Apr', value: 90 }, { month: 'May', value: 87 }, { month: 'Jun', value: 92 }
    ];

    const priceTrend = [
        { month: 'Jan', value: 120 }, { month: 'Feb', value: 125 }, { month: 'Mar', value: 122 },
        { month: 'Apr', value: 128 }, { month: 'May', value: 130 }, { month: 'Jun', value: 127 }
    ];

    const riskTrend = [
        { month: 'Jan', value: 25 }, { month: 'Feb', value: 22 }, { month: 'Mar', value: 28 },
        { month: 'Apr', value: 20 }, { month: 'May', value: 18 }, { month: 'Jun', value: 15 }
    ];

    const spendTrend = [
        { month: 'Jan', value: 35000 }, { month: 'Feb', value: 42000 }, { month: 'Mar', value: 38000 },
        { month: 'Apr', value: 45000 }, { month: 'May', value: 48000 }, { month: 'Jun', value: 52000 }
    ];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
                    <p className="text-gray-400">Loading vendor details...</p>
                </div>
            </div>
        );
    }

    if (!vendor) {
        return (
            <div className="text-center py-12">
                <AlertTriangle size={48} className="mx-auto mb-4 text-red-500" />
                <h3 className="text-xl font-bold text-white mb-2">Vendor Not Found</h3>
                <button onClick={() => navigate('/procurement/analytics')} className="btn-primary mt-4">
                    Back to Vendor Analytics
                </button>
            </div>
        );
    }

    const getRiskColor = (risk) => {
        if (risk === 'high') return 'bg-red-500/20 text-red-400 border-red-500/30';
        if (risk === 'medium') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    };

    return (
        <div className="space-y-8">
            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
                <ArrowLeft size={20} />
                Back to Vendor Analytics
            </button>

            {/* Vendor Header */}
            <div className="glass-card p-8">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="flex items-center gap-4 mb-4">
                            <h1 className="text-4xl font-bold text-white">{vendor.name}</h1>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getRiskColor(vendor.riskScore)}`}>
                                {vendor.riskScore.toUpperCase()} RISK
                            </span>
                        </div>
                        <div className="flex items-center gap-6 text-sm text-gray-400">
                            <span>Category: <span className="text-white font-medium">{vendor.category}</span></span>
                            <span>•</span>
                            <span>Vendor ID: <span className="text-white font-medium">#{vendor.id.toString().padStart(4, '0')}</span></span>
                            <span>•</span>
                            <div className="flex items-center gap-1">
                                <Star size={16} className="text-yellow-400 fill-yellow-400" />
                                <span className="text-white font-medium">{vendor.aiRating}</span>
                                <span>AI Rating</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowRiskModal(true)}
                            className="px-4 py-2 rounded-xl bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/20 transition-all flex items-center gap-2"
                        >
                            <Flag size={18} />
                            Mark High Risk
                        </button>
                        <button
                            onClick={() => setShowBlockModal(true)}
                            className="px-4 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-all flex items-center gap-2"
                        >
                            <Ban size={18} />
                            Block Vendor
                        </button>
                    </div>
                </div>
            </div>

            {/* Performance KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">On-time Delivery</span>
                        <CheckCircle size={20} className="text-emerald-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{vendor.onTimeDelivery}%</div>
                    <div className="flex items-center gap-1 text-xs text-emerald-400">
                        <TrendingUp size={14} />
                        <span>+5% from last month</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Avg Delivery Delay</span>
                        <Clock size={20} className="text-yellow-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">2.3 days</div>
                    <div className="flex items-center gap-1 text-xs text-yellow-400">
                        <TrendingDown size={14} />
                        <span>-0.5 days improvement</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Invoice Accuracy</span>
                        <CheckCircle size={20} className="text-blue-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{vendor.invoiceAccuracy}%</div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                        <span>Consistent</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Contract Compliance</span>
                        <Shield size={20} className="text-purple-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{vendor.contractCompliance}%</div>
                    <div className="flex items-center gap-1 text-xs text-emerald-400">
                        <TrendingUp size={14} />
                        <span>+2% improvement</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Total Spend</span>
                        <DollarSign size={20} className="text-emerald-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{formatAmount(vendor.totalSpend, { compact: true })}</div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                        <span>Last 6 months</span>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Total Orders</span>
                        <Package size={20} className="text-blue-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{vendor.totalOrders}</div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                        <span>Completed orders</span>
                    </div>
                </div>
            </div>

            {/* Trend Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TrendChart title="Delivery Performance" data={deliveryTrend} color="#10b981" />
                <TrendChart title="Price Variation" data={priceTrend} color="#3b82f6" />
                <TrendChart title="Risk Score Trend" data={riskTrend} color="#f59e0b" />
                <TrendChart title="Monthly Spend" data={spendTrend} color="#8b5cf6" format="currency" />
            </div>

            {/* Risk Breakdown Panel */}
            <div className="glass-card p-6">
                <h3 className="text-xl font-bold text-white mb-6">Risk Breakdown</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium text-gray-300">Overall Risk Score</span>
                            <span className="text-2xl font-bold text-white">{vendor.riskScore === 'high' ? '75' : vendor.riskScore === 'medium' ? '45' : '20'}/100</span>
                        </div>
                        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div
                                className={`h-full ${vendor.riskScore === 'high' ? 'bg-red-500' : vendor.riskScore === 'medium' ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                                style={{ width: `${vendor.riskScore === 'high' ? '75' : vendor.riskScore === 'medium' ? '45' : '20'}%` }}
                            />
                        </div>
                    </div>
                    <div className="space-y-3">
                        <RiskFactor label="Late Deliveries" value={15} />
                        <RiskFactor label="Price Inflation" value={8} />
                        <RiskFactor label="Invoice Issues" value={12} />
                        <RiskFactor label="Contract Breaches" value={5} />
                    </div>
                </div>
            </div>

            {/* AI Recommendation Box */}
            <div className="glass-card p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30">
                <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-500/20 rounded-xl">
                        <Star size={24} className="text-blue-400" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-bold text-white mb-2">AI Recommendations</h3>
                        <ul className="space-y-2 text-sm text-gray-300">
                            <li className="flex items-start gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <span>Consider renegotiating pricing - current rates are 8% above market average</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <span>Monitor next 3 deliveries closely - recent delay pattern detected</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <span>Overall performance is good - maintain current order volume</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Transaction History */}
            <VendorTransactionHistory vendorId={vendor.id} />

            {/* Block Vendor Modal */}
            {showBlockModal && (
                <BlockVendorModal
                    vendor={vendor}
                    onClose={() => setShowBlockModal(false)}
                />
            )}

            {/* Mark High Risk Modal */}
            {showRiskModal && (
                <MarkRiskModal
                    vendor={vendor}
                    onClose={() => setShowRiskModal(false)}
                />
            )}
        </div>
    );
}

// Trend Chart Component
const TrendChart = ({ title, data, color, format = 'number' }) => (
    <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                <Tooltip
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                    formatter={(value) => format === 'currency' ? chartFormatter(value) : value}
                />
                <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ fill: color }} />
            </LineChart>
        </ResponsiveContainer>
    </div>
);

// Risk Factor Component
const RiskFactor = ({ label, value }) => (
    <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">{label}</span>
        <div className="flex items-center gap-2">
            <div className="w-24 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div
                    className={`h-full ${value > 10 ? 'bg-red-500' : value > 5 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                    style={{ width: `${value * 5}%` }}
                />
            </div>
            <span className="text-xs text-white font-medium w-8">{value}%</span>
        </div>
    </div>
);

// Block Vendor Modal
const BlockVendorModal = ({ vendor, onClose }) => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-red-500/20 rounded-xl">
                    <Ban size={24} className="text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Block Vendor</h3>
            </div>
            <p className="text-gray-300 mb-6">
                Are you sure you want to block <span className="font-bold text-white">{vendor.name}</span>?
                This will prevent any new orders from being placed with this vendor.
            </p>
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-400 mb-2">Reason for blocking</label>
                <textarea
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50"
                    rows="3"
                    placeholder="Enter reason..."
                />
            </div>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all">
                    Cancel
                </button>
                <button className="flex-1 px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-all">
                    Block Vendor
                </button>
            </div>
        </div>
    </div>
);

// Mark High Risk Modal
const MarkRiskModal = ({ vendor, onClose }) => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-yellow-500/20 rounded-xl">
                    <Flag size={24} className="text-yellow-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Mark as High Risk</h3>
            </div>
            <p className="text-gray-300 mb-6">
                Mark <span className="font-bold text-white">{vendor.name}</span> as high risk?
                This will trigger additional monitoring and approval requirements.
            </p>
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-400 mb-2">Risk reason</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-yellow-500/50">
                    <option>Late deliveries</option>
                    <option>Price inconsistency</option>
                    <option>Quality issues</option>
                    <option>Contract breach</option>
                    <option>Other</option>
                </select>
            </div>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all">
                    Cancel
                </button>
                <button className="flex-1 px-4 py-2 rounded-xl bg-yellow-500 text-black hover:bg-yellow-600 transition-all font-bold">
                    Mark as High Risk
                </button>
            </div>
        </div>
    </div>
);
