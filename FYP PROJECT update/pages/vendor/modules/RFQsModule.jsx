import React, { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import RFQList from '../../../src/components/vendor/rfq/RFQList';
import RFQDetailView from '../../../src/components/vendor/rfq/RFQDetailView';
import QuotationForm from '../../../src/components/vendor/rfq/QuotationForm';
import LoadingSpinner from '../../../src/components/vendor/shared/LoadingSpinner';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const KPISummaryCard = ({ title, value, icon: Icon, trend, trendDirection, color }) => (
    <div className="glass-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: `${color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Icon size={22} style={{ color }} />
            </div>
            {trend !== undefined && trend !== null && (
                <div style={{
                    padding: '4px 10px',
                    borderRadius: '12px',
                    background: trendDirection === 'up' ? 'rgba(76, 175, 80, 0.15)' : trendDirection === 'down' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(156, 163, 175, 0.15)',
                    color: trendDirection === 'up' ? '#4caf50' : trendDirection === 'down' ? '#ef4444' : '#9ca3af',
                    fontSize: '12px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                }}>
                    {trendDirection === 'up' ? <TrendingUp size={12} /> : trendDirection === 'down' ? <TrendingDown size={12} /> : null}
                    {trend > 0 ? `+${trend}` : trend}
                </div>
            )}
        </div>
        <div style={{ fontSize: '32px', fontWeight: '800', color: '#fff', marginBottom: '4px' }}>
            {value}
        </div>
        <div style={{ fontSize: '13px', color: '#9a9a9a', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {title}
        </div>
    </div>
);

/**
 * RFQs Module - Main component for RFQ management
 * Handles RFQ listing, details, and quotation submission
 */
export function RFQsModule() {
    const [rfqs, setRFQs] = useState([]);
    const [selectedRFQ, setSelectedRFQ] = useState(null);
    const [showQuotationForm, setShowQuotationForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState(null);

    // Dashboard statistics state
    const [dashboardStats, setDashboardStats] = useState({
        activeRFQs: { count: 0, trend: 0, trendDirection: 'neutral' },
        submittedQuotes: { count: 0, trend: 0, trendDirection: 'neutral' },
        urgentRFQs: { count: 0 },
        winRate: { value: 'NaN%', trend: 0, trendDirection: 'neutral' }
    });
    const [rfqActivityData, setRfqActivityData] = useState([]);

    // Fetch RFQs and dashboard statistics from backend
    useEffect(() => {
        fetchRFQs();
        fetchDashboardStatistics();
        fetchRFQTrendData();
    }, []);

    const fetchRFQs = async () => {
        try {
            setLoading(true);
            setError(null);
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');

            if (!token) {
                console.warn('No token found');
                setLoading(false);
                return;
            }

            const response = await fetch(`${API_BASE}/rfqs`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch RFQs');
            }

            const data = await response.json();
            console.log('✅ Fetched RFQs for vendor:', data);
            console.log('📊 Total RFQs received:', data.length);
            console.log('🔑 Current user token:', token.substring(0, 20) + '...');

            // Debug: Log first RFQ details
            if (data.length > 0) {
                console.log('🔍 First RFQ raw data:', data[0]);
                console.log('📝 Delivery requirements:', data[0].delivery_requirements);
                console.log('📋 Terms and conditions:', data[0].terms_and_conditions);
                console.log('📦 Items:', data[0].items);
                console.log('📎 Attachments:', data[0].attachments);
            }

            // Transform backend data to vendor format
            const transformedRfqs = data.map(rfq => {
                // Parse items if string
                let items = rfq.items || [];
                if (typeof items === 'string') {
                    try {
                        items = JSON.parse(items);
                    } catch (e) {
                        items = [];
                    }
                }

                // Parse attachments if string
                let attachments = rfq.attachments || [];
                if (typeof attachments === 'string') {
                    try {
                        attachments = JSON.parse(attachments);
                    } catch (e) {
                        attachments = [];
                    }
                }

                // Determine vendor status (check if vendor has submitted bid)
                const vendorStatus = rfq.vendor_bid_status || 'Pending';

                console.log(`📋 RFQ #${rfq.id}: Backend status = "${rfq.vendor_bid_status}", Vendor status = "${vendorStatus}"`);

                return {
                    id: rfq.id,
                    rfqNumber: `RFQ-${rfq.id}`,
                    title: rfq.title,
                    category: rfq.category || 'General',
                    issueDate: rfq.issue_date || rfq.created_at || new Date().toISOString(),
                    dueDate: rfq.due_date?.split('T')[0] || '',
                    status: vendorStatus,
                    urgent: rfq.priority === 'High' || rfq.priority === 'Critical',
                    itemCount: Array.isArray(items) ? items.length : 0,
                    items: Array.isArray(items) ? items.map((item, idx) => ({
                        id: idx + 1,
                        name: item.itemName || item.name || item.item_name || 'Unknown Item',
                        quantity: item.quantity || 0,
                        unit: item.unit || 'units',
                        unitPrice: item.unitPrice || item.unit_price || 0,
                        deliveryDays: item.deliveryDays || item.delivery_days || 0,
                        specifications: item.specifications || item.specs || 'See description'
                    })) : [],
                    deliveryRequirements: rfq.delivery_requirements || 'Standard delivery terms',
                    termsAndConditions: rfq.terms_and_conditions || 'Standard terms apply',
                    description: rfq.description || 'No description provided',
                    attachments: Array.isArray(attachments) ? attachments.map(att => ({
                        name: att.filename || att.name || 'Unknown File',
                        url: att.filepath || att.url || att.path || '',
                        size: att.filesize || att.size || 0,
                        type: att.mimetype || att.type || 'application/octet-stream'
                    })) : []
                };
            });

            setRFQs(transformedRfqs);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching RFQs:', error);
            setError(error.message);
            setLoading(false);
            setRFQs([]);
        }
    };

    // Fetch dashboard statistics
    const fetchDashboardStatistics = async () => {
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');
            if (!token) return;

            const response = await fetch(`${API_BASE}/dashboard/statistics`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                console.log('📊 Dashboard statistics from API:', data);
                setDashboardStats(data);
            } else {
                console.warn('⚠️ Dashboard API failed, will use local calculations');
            }
        } catch (error) {
            console.warn('⚠️ Dashboard API error, will use local calculations:', error.message);
        }
    };

    // Fetch RFQ trend data for graph
    const fetchRFQTrendData = async () => {
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');
            if (!token) return;

            const response = await fetch(`${API_BASE}/dashboard/trend?months=6`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                console.log('📈 RFQ trend data:', data);
                // Transform data for the chart
                const chartData = data.map(item => ({
                    month: item.month,
                    received: item.count,
                    submitted: item.submitted ?? item.bid_count ?? 0
                }));
                setRfqActivityData(chartData);
            }
        } catch (error) {
            console.error('Error fetching RFQ trend data:', error);
        }
    };

    const handleSelectRFQ = (rfq) => {
        console.log('📂 handleSelectRFQ called with:', rfq?.rfqNumber);
        console.log('📂 Setting selectedRFQ to:', rfq);
        setShowQuotationForm(false); // Ensure quotation form is closed
        setSelectedRFQ(rfq);
    };

    const handleCloseDetail = () => {
        console.log('❌ handleCloseDetail called');
        setSelectedRFQ(null);
    };

    const handleSubmitQuote = (rfq) => {
        console.log('📝 handleSubmitQuote called with:', rfq?.rfqNumber);
        setShowQuotationForm(true);
        // Keep selectedRFQ set, don't clear it
    };

    const handleCloseQuotationForm = () => {
        setShowQuotationForm(false);
        setSelectedRFQ(null);
    };

    const handleQuotationSubmit = async (quotationData) => {
        console.log('📤 Submitting quotation to backend:', quotationData);

        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            if (!token) {
                alert('❌ Authentication required. Please login again.');
                return;
            }

            // Use FormData for file uploads
            const formData = new FormData();
            formData.append('rfqId', quotationData.rfqId);
            formData.append('items', JSON.stringify(quotationData.items));
            formData.append('paymentTerms', quotationData.paymentTerms);
            formData.append('notes', quotationData.notes || '');

            // Add file attachments
            if (quotationData.attachments && quotationData.attachments.length > 0) {
                quotationData.attachments.forEach((file) => {
                    formData.append('attachments', file);
                });
                console.log(`📎 Attaching ${quotationData.attachments.length} file(s)`);
            }

            console.log('🔄 Sending to POST /api/bids/submit with FormData');

            const response = await fetch(`${API_BASE}/bids/submit`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                    // Don't set Content-Type - browser will set it with boundary for FormData
                },
                body: formData
            });

            const result = await response.json();
            console.log('📨 Backend response:', result);

            if (!response.ok) {
                throw new Error(result.error || 'Failed to submit quotation');
            }

            // Success - show notification and stay on form
            console.log('✅ Quotation submitted successfully!');
            console.log('💰 Total Amount: Rs.', quotationData.totals.total);
            console.log('📎 Files Uploaded:', quotationData.attachments?.length || 0);

            // Show success notification with RFQ title
            setNotification({
                type: 'success',
                message: `🎉 Your bid for "${selectedRFQ?.title || 'RFQ'}" submitted successfully!`
            });
            setTimeout(() => setNotification(null), 4000);

            // Close form and clear selection
            setShowQuotationForm(false);
            setSelectedRFQ(null);

            // Refresh RFQs to update status
            await fetchRFQs();

        } catch (error) {
            console.error('❌ Error submitting quotation:', error);
            console.error('Error details:', error.message);
            // No alert popup - error is logged in console
        }
    };

    if (loading) {
        return <LoadingSpinner text="Loading RFQs from database..." />;
    }

    if (error) {
        return (
            <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid #ef4444',
                borderRadius: '12px',
                padding: '32px',
                textAlign: 'center',
                color: '#ef4444'
            }}>
                <AlertCircle size={48} style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Failed to load RFQs</h3>
                <p style={{ fontSize: '14px', opacity: 0.8, marginBottom: '16px' }}>{error}</p>
                <button
                    onClick={fetchRFQs}
                    style={{
                        backgroundColor: '#ef4444',
                        color: '#ffffff',
                        padding: '10px 24px',
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px'
                    }}
                >
                    Try Again
                </button>
            </div>
        );
    }

    // Calculate local statistics from rfqs array
    const activeRFQs = rfqs.filter(rfq => rfq.status === 'Pending').length;
    const submittedRFQs = rfqs.filter(rfq => rfq.status !== 'Pending').length;
    const urgentRFQs = rfqs.filter(rfq => rfq.urgent).length;
    const awardedRFQs = rfqs.filter(rfq => rfq.status === 'Awarded').length;
    const winRatePct = submittedRFQs > 0 ? Math.round((awardedRFQs / submittedRFQs) * 100) : 0;

    const displayStats = {
        activeRFQs: { count: activeRFQs, trend: 0, trendDirection: 'neutral' },
        submittedQuotes: { count: submittedRFQs, trend: 0, trendDirection: 'neutral' },
        urgentRFQs: { count: urgentRFQs },
        winRate: { value: `${winRatePct}%`, trend: 0, trendDirection: 'neutral' }
    };

    return (
        <div className="space-y-6">
            {/* KPI Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
                <KPISummaryCard
                    title="Active RFQs"
                    value={displayStats.activeRFQs.count}
                    icon={FileText}
                    trend={displayStats.activeRFQs.trend}
                    trendDirection={displayStats.activeRFQs.trendDirection}
                    color="#3b82f6"
                />
                <KPISummaryCard
                    title="Submitted Quotes"
                    value={displayStats.submittedQuotes.count}
                    icon={CheckCircle}
                    trend={displayStats.submittedQuotes.trend}
                    trendDirection={displayStats.submittedQuotes.trendDirection}
                    color="#4caf50"
                />
                <KPISummaryCard
                    title="Urgent RFQs"
                    value={displayStats.urgentRFQs.count}
                    icon={AlertCircle}
                    color="#ff9800"
                />
                <KPISummaryCard
                    title="Win Rate"
                    value={displayStats.winRate.value}
                    icon={TrendingUp}
                    trend={displayStats.winRate.trend}
                    trendDirection={displayStats.winRate.trendDirection}
                    color="#8b5cf6"
                />
            </div>

            {/* RFQ Activity Chart */}
            <div className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', margin: 0 }}>
                        RFQ Activity Trend
                    </h3>
                    <select style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px',
                        color: '#9a9a9a',
                        padding: '6px 12px',
                        fontSize: '12px',
                        outline: 'none'
                    }}>
                        <option>Last 6 Months</option>
                        <option>Last Year</option>
                    </select>
                </div>
                <div style={{ height: '200px', width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={rfqActivityData}>
                            <defs>
                                <linearGradient id="colorReceived" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorResponded" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4caf50" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#4caf50" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <XAxis
                                dataKey="month"
                                stroke="#64748b"
                                tick={{ fill: '#64748b', fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                stroke="#64748b"
                                tick={{ fill: '#64748b', fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip />
                            <Area type="monotone" dataKey="received" name="RFQs Received" stroke="#3b82f6" fillOpacity={1} fill="url(#colorReceived)" />
                            <Area type="monotone" dataKey="submitted" name="Bids Submitted" stroke="#4caf50" fillOpacity={1} fill="url(#colorResponded)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* RFQ List */}
            <RFQList
                rfqs={rfqs}
                onSelectRFQ={handleSelectRFQ}
            />

            {/* RFQ Detail Modal */}
            {selectedRFQ && !showQuotationForm && (
                <RFQDetailView
                    rfq={selectedRFQ}
                    onClose={handleCloseDetail}
                    onSubmitQuote={handleSubmitQuote}
                />
            )}

            {/* Quotation Form Modal */}
            {showQuotationForm && selectedRFQ && (
                <QuotationForm
                    rfq={selectedRFQ}
                    onClose={handleCloseQuotationForm}
                    onSubmit={handleQuotationSubmit}
                />
            )}

            {/* Notification Toast */}
            {notification && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    backgroundColor: notification.type === 'success' ? '#10b981' : '#ef4444',
                    color: '#ffffff',
                    padding: '16px 24px',
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    zIndex: 10000,
                    fontSize: '15px',
                    fontWeight: '600',
                    maxWidth: '400px',
                    animation: 'slideInRight 0.3s ease-out'
                }}>
                    {notification.type === 'success' ? (
                        <CheckCircle size={24} />
                    ) : (
                        <AlertCircle size={24} />
                    )}
                    <span>{notification.message}</span>
                </div>
            )}
        </div>
    );
}

export default RFQsModule;
