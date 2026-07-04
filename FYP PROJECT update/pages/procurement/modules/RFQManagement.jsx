import React, { useState, useEffect } from 'react';
import { Plus, FileText, CheckCircle } from 'lucide-react';
// import RFQCreationWizard from '../../../src/components/rfq/RFQCreationWizard';
import RFQCreationWizard from '../../../src/components/rfq/RFQCreationWizardNew';
import BidComparison from '../../../src/components/rfq/BidComparison';
import RFQHistory from '../../../src/components/rfq/RFQHistory';
import RFQDetailView from '../../../src/components/rfq/RFQDetailView';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function RFQManagement() {
    const [view, setView] = useState('dashboard'); // dashboard, create, evaluate, detail
    const [currentRFQ, setCurrentRFQ] = useState(null);
    const [showDetailView, setShowDetailView] = useState(false);
    const [notification, setNotification] = useState(null);
    const [loading, setLoading] = useState(true);
    const [rfqList, setRfqList] = useState([]);

    // Fetch RFQs from backend on component mount
    useEffect(() => {
        fetchRFQs();
    }, []);

    const fetchRFQs = async () => {
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');
            
            if (!token) {
                console.warn('No token found, skipping RFQ fetch');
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
            console.log('Fetched RFQs:', data);
            
            // Transform backend data to frontend format
            const transformedRfqs = data.map(rfq => {
                // Parse items if it's a string
                let items = rfq.items || [];
                if (typeof items === 'string') {
                    try {
                        items = JSON.parse(items);
                    } catch (e) {
                        console.error('Failed to parse items:', e);
                        items = [];
                    }
                }
                
                // Parse attachments if it's a string
                let attachments = rfq.attachments || [];
                if (typeof attachments === 'string') {
                    try {
                        attachments = JSON.parse(attachments);
                    } catch (e) {
                        console.error('Failed to parse attachments:', e);
                        attachments = [];
                    }
                }
                
                return {
                    id: rfq.id,
                    title: rfq.title,
                    status: rfq.status,
                    issuedDate: rfq.created_at?.split('T')[0] || '',
                    bidsCount: rfq.bid_count || 0,
                    priority: rfq.priority,
                    dueDate: rfq.due_date,
                    description: rfq.description,
                    items: Array.isArray(items) ? items : [],
                    attachments: Array.isArray(attachments) ? attachments : [],
                    winner: rfq.winner
                };
            });
            
            setRfqList(transformedRfqs);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching RFQs:', error);
            setLoading(false);
            setNotification({
                type: 'error',
                message: 'Failed to load RFQs from database'
            });
            setTimeout(() => setNotification(null), 5000);
        }
    };

    const handleCreateRFQ = () => {
        console.log('Creating RFQ - changing view to create');
        setView('create');
    };

    const handleRFQComplete = async (formData) => {
        console.log('RFQ Form Data:', formData);
        
        try {
            // Prepare data for backend API
            const rfqData = new FormData();
            rfqData.append('title', formData.title);
            rfqData.append('description', formData.description);
            rfqData.append('dueDate', formData.dueDate);
            rfqData.append('priority', formData.priority);
            rfqData.append('items', JSON.stringify(formData.items));
            
            // Add attachments
            if (formData.attachments && formData.attachments.length > 0) {
                formData.attachments.forEach((file) => {
                    rfqData.append('attachments', file);
                });
            }

            // Get token from localStorage
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');
            
            console.log('🔑 Token check:', {
                authToken: localStorage.getItem('authToken') ? 'exists' : 'missing',
                auth_token: localStorage.getItem('auth_token') ? 'exists' : 'missing',
                token: localStorage.getItem('token') ? 'exists' : 'missing',
                usingToken: token ? token.substring(0, 20) + '...' : 'NO TOKEN',
                user_email: localStorage.getItem('user_email'),
                user_role: localStorage.getItem('user_role')
            });
            
            if (!token) {
                throw new Error('No authentication token found. Please login again.');
            }
            
            // Call backend API
            const response = await fetch(`${API_BASE}/rfqs`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: rfqData
            });

            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Non-JSON response:', text.substring(0, 500));
                throw new Error('Backend server error. Please ensure the backend server is running');
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Failed to create RFQ (Status: ${response.status})`);
            }

            const result = await response.json();
            console.log('API Response:', result);
            
            // Add new RFQ to list with data from backend
            const newRFQ = {
                id: result.rfq.id,
                title: result.rfq.title,
                status: result.rfq.status,
                issuedDate: result.rfq.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
                bidsCount: 0,
                priority: result.rfq.priority,
                dueDate: result.rfq.due_date,
                description: result.rfq.description,
                items: result.rfq.items || formData.items,
                attachments: result.rfq.attachments
            };
            
            setRfqList(prev => [newRFQ, ...prev]);
            setCurrentRFQ(newRFQ);
            setView('dashboard');
            
            // Show success notification
            setNotification({
                type: 'success',
                message: `RFQ "${formData.title}" created successfully and sent to Vendors!`
            });
            setTimeout(() => setNotification(null), 5000); 
            
        } catch (error) {
            console.error('Error creating RFQ:', error);
            setNotification({
                type: 'error',
                message: error.message || 'Failed to create RFQ. Please try again.'
            });
            setTimeout(() => setNotification(null), 5000);
        }
    };

    const handleAward = async (bid) => {
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            if (!token) {
                console.error('No authentication token found');
                return;
            }

            console.log('🏆 Awarding bid:', bid.id);
            const response = await fetch(`${API_BASE}/bids/${bid.id}/approve`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    comments: 'Bid awarded by procurement officer'
                })
            });

            if (!response.ok) {
                throw new Error('Failed to award bid');
            }

            const result = await response.json();
            console.log('✅ Bid awarded successfully:', result);

            // Show success notification
            setNotification({
                type: 'success',
                message: '🎉 Bid awarded successfully!'
            });
            setTimeout(() => setNotification(null), 3000);

            // Refresh RFQs to update status
            await fetchRFQs();
            
            // Stay on evaluate page to see updated status
            // setView('dashboard');
        } catch (error) {
            console.error('❌ Error awarding bid:', error);
            setNotification({
                type: 'error',
                message: '❌ Failed to award bid. Please try again.'
            });
            setTimeout(() => setNotification(null), 3000);
        }
    };

    const handleReject = async (bid) => {
        try {
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
            if (!token) {
                console.error('No authentication token found');
                return;
            }

            console.log('❌ Rejecting bid:', bid.id);
            const response = await fetch(`${API_BASE}/bids/${bid.id}/reject`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    reason: 'Bid rejected by procurement officer'
                })
            });

            if (!response.ok) {
                throw new Error('Failed to reject bid');
            }

            const result = await response.json();
            console.log('Bid rejected successfully:', result);

            // Show success notification
            setNotification({
                type: 'success',
                message: 'Bid rejected successfully!'
            });
            setTimeout(() => setNotification(null), 3000);

            // Refresh RFQs to update status
            await fetchRFQs();
            
            // Stay on evaluate page to see updated status
            // setView('dashboard');
        } catch (error) {
            console.error('❌ Error rejecting bid:', error);
            setNotification({
                type: 'error',
                message: '❌ Failed to reject bid. Please try again.'
            });
            setTimeout(() => setNotification(null), 3000);
        }
    };

    const handleCancel = () => {
        console.log('Cancelling - returning to dashboard');
        setView('dashboard');
    };

    const handleRFQClick = (rfq) => {
        setCurrentRFQ(rfq);
        setShowDetailView(true);
    };

    const handleDetailClose = () => {
        setShowDetailView(false);
        setCurrentRFQ(null);
    };

    const handleRFQUpdate = (updatedRfq) => {
        setRfqList(prev => prev.map(r => r.id === updatedRfq.id ? updatedRfq : r));
        setCurrentRFQ(updatedRfq);
    };

    const handleEvaluateBids = (rfq) => {
        setCurrentRFQ(rfq);
        setShowDetailView(false);
        setView('evaluate');
    };

    console.log('RFQManagement - Current view:', view);

    return (
        <div className="space-y-8" style={{ padding: '24px', minHeight: '600px' }}>
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">RFQ Management</h1>
                    <p className="text-gray-400">Create, manage, and evaluate vendor quotation requests.</p>
                </div>
                {view === 'dashboard' && (
                    <button onClick={handleCreateRFQ} className="btn-primary flex items-center gap-2">
                        <Plus size={18} /> Create New RFQ
                    </button>
                )}
            </div>

            {/* Content Area */}
            <div className="min-h-[500px]">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
                        <div style={{ 
                            border: '4px solid rgba(59, 130, 246, 0.3)', 
                            borderTop: '4px solid #3b82f6',
                            borderRadius: '50%',
                            width: '48px',
                            height: '48px',
                            animation: 'spin 1s linear infinite',
                            margin: '0 auto 16px'
                        }} />
                        <p>Loading RFQs from database...</p>
                    </div>
                ) : view === 'dashboard' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
                        {/* Stats */}
                        <div className="glass-card p-6 text-center">
                            <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-3">
                                <FileText size={24} className="text-blue-400" />
                            </div>
                            <h3 className="text-3xl font-bold text-white mb-1">{rfqList.length}</h3>
                            <p className="text-sm text-gray-400">Total RFQs Issued</p>
                        </div>
                        <div className="glass-card p-6 text-center">
                            <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto mb-3">
                                <FileText size={24} className="text-amber-400" />
                            </div>
                            <h3 className="text-3xl font-bold text-white mb-1">
                                {rfqList.filter(r => {
                                    const status = (r.status || '').toLowerCase();
                                    return status === 'open' || status === 'pending' || status === 'bids received';
                                }).length}
                            </h3>
                            <p className="text-sm text-gray-400">Pending Evaluation</p>
                        </div>
                        <div className="glass-card p-6 text-center">
                            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-3">
                                <FileText size={24} className="text-emerald-400" />
                            </div>
                            <h3 className="text-3xl font-bold text-white mb-1">
                                {rfqList.filter(r => {
                                    const status = (r.status || '').toLowerCase();
                                    return status === 'awarded' || status === 'completed';
                                }).length}
                            </h3>
                            <p className="text-sm text-gray-400">Successfully Awarded</p>
                        </div>

                        {/* Awarded Bids Section */}
                        {rfqList.filter(r => {
                            const status = (r.status || '').toLowerCase();
                            return status === 'awarded' || status === 'completed';
                        }).length > 0 && (
                            <div className="col-span-3">
                                <div className="glass-card p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                            <FileText size={20} className="text-emerald-400" />
                                        </div>
                                        <h3 className="text-xl font-bold text-white">Awarded Bids</h3>
                                    </div>
                                    <div className="space-y-3">
                                        {rfqList
                                            .filter(r => {
                                                const status = (r.status || '').toLowerCase();
                                                return status === 'awarded' || status === 'completed';
                                            })
                                            .map((rfq) => (
                                                <div 
                                                    key={rfq.id}
                                                    className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all cursor-pointer"
                                                    onClick={() => handleRFQClick(rfq)}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-bold text-white text-lg">{rfq.title}</h4>
                                                            <p className="text-sm text-gray-400 mt-1">{rfq.id}</p>
                                                            <div className="flex items-center gap-4 mt-2 text-sm">
                                                                <span className="text-gray-400">Issued: {rfq.issuedDate}</span>
                                                                {rfq.winner && (
                                                                    <span className="text-emerald-400 font-semibold">
                                                                        🏆 Winner: {rfq.winner}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 text-sm font-bold">
                                                            <CheckCircle size={16} /> Awarded
                                                        </span>
                                                    </div>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* History */}
                        <div className="col-span-3">
                            <RFQHistory rfqList={rfqList} onRFQClick={handleRFQClick} />
                        </div>
                    </div>
                ) : view === 'create' ? (
                    <RFQCreationWizard onComplete={handleRFQComplete} onCancel={handleCancel} />
                ) : view === 'evaluate' ? (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="glass-card p-6">
                            <h2 className="text-2xl font-bold text-white mb-2">
                                Evaluate Bids - {currentRFQ?.title}
                            </h2>
                            <p className="text-gray-400">Review and compare vendor bids for this RFQ</p>
                        </div>
                        <BidComparison rfq={currentRFQ} onAward={handleAward} onReject={handleReject} />
                    </div>
                ) : null}
            </div>

            {/* RFQ Detail Modal */}
            {showDetailView && currentRFQ && (
                <RFQDetailView
                    rfq={currentRFQ}
                    onClose={handleDetailClose}
                    onUpdate={handleRFQUpdate}
                    onEvaluate={handleEvaluateBids}
                    isAwarded={['awarded', 'completed'].includes((currentRFQ.status || '').toLowerCase())}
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
                    zIndex: 9999,
                    animation: 'slideIn 0.3s ease-out',
                    minWidth: '300px',
                    fontWeight: '500'
                }}>
                    <span style={{ fontSize: '20px' }}>
                        {notification.type === 'success' ? '✅' : '❌'}
                    </span>
                    <span>{notification.message}</span>
                    <button
                        onClick={() => setNotification(null)}
                        style={{
                            marginLeft: 'auto',
                            background: 'transparent',
                            border: 'none',
                            color: '#ffffff',
                            cursor: 'pointer',
                            fontSize: '20px',
                            padding: '0',
                            lineHeight: '1'
                        }}
                    >
                        ×
                    </button>
                </div>
            )}
        </div>
    );
}
