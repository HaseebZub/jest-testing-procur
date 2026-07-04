import React, { useState, useEffect } from 'react'
import { useAuthStore } from '../../src/context/authStore'
import {
    LayoutDashboard, GitCompare,
    Bell, FileText, Settings, LogOut, FileCheck, FileSignature, ClipboardList, User, PieChart,
    Shield, Calculator, TrendingUp
} from 'lucide-react'
import DashboardHome from './modules/DashboardHome'
import VendorAnalytics from './modules/VendorAnalytics'
import VendorComparison from './modules/VendorComparison'
import VendorPerformance from './modules/VendorPerformance'
import ForecastingDashboard from './modules/ForecastingDashboard'
import ProcurementIntelligence from './modules/ProcurementIntelligence'
import InvoiceMatching from './modules/InvoiceMatching'
import ContractManagement from './modules/ContractManagement'
import RFQManagement from './modules/RFQManagement'
import AlertsNotifications from './modules/AlertsNotifications'
import ReportGeneration from './modules/ReportGeneration'
import VendorSelection from './modules/VendorSelection'
import POCreation from './modules/POCreation'
import ApprovalWorkflow from './modules/ApprovalWorkflow'
import UserProfile from '../common/UserProfile'
import ErrorBoundary from '../../src/components/common/ErrorBoundary'
import ProcurementSettingsModal from './modules/ProcurementSettingsModal'
import ProcureChatbot from './modules/ProcureChatbot'
import CurrencyToggle from '../../src/components/common/CurrencyToggle'
import '../../styles/procurement-dashboard.css'

// Grouped sidebar navigation
const navGroups = [
    {
        label: 'Overview',
        items: [
            { id: 'home', name: 'Dashboard Home', icon: LayoutDashboard, component: DashboardHome },
        ]
    },
    {
        label: 'Procurement',
        items: [
            { id: 'rfq', name: 'RFQ Management', icon: ClipboardList, component: RFQManagement },
            { id: 'invoice', name: 'Invoice Matching', icon: FileCheck, component: InvoiceMatching },
        ]
    },
    {
        label: 'Vendor Intelligence',
        items: [
            { id: 'intelligence', name: 'Spend/Risk Analytics', icon: PieChart, component: ProcurementIntelligence },
            { id: 'analytics', name: 'TCO Calculator', icon: Calculator, component: VendorAnalytics },
            { id: 'comparison', name: 'Vendor Comparison', icon: GitCompare, component: VendorComparison },
            { id: 'forecasting', name: 'AI Forecasting', icon: TrendingUp, component: ForecastingDashboard },
        ]
    },
    {
        label: 'Finance & Control',
        items: [
            { id: 'contracts', name: 'Contract Management', icon: FileSignature, component: ContractManagement },
        ]
    },
    {
        label: 'Governance',
        items: [
            { id: 'approvals', name: 'Approval Workflow', icon: Shield, component: ApprovalWorkflow },
        ]
    },
    {
        label: 'Analytics',
        items: [
            { id: 'reports', name: 'Reports', icon: FileText, component: ReportGeneration },
            { id: 'alerts', name: 'Alerts', icon: Bell, component: AlertsNotifications },
        ]
    },
]

// Flatten for lookup
const allModules = [
    ...navGroups.flatMap(g => g.items),
    // Hidden workflow modules
    { id: 'vendor-selection', name: 'Vendor Selection', icon: User, component: VendorSelection, hidden: true },
    { id: 'po-creation', name: 'Create Purchase Order', icon: FileSignature, component: POCreation, hidden: true },
    { id: 'profile', name: 'My Profile', icon: User, component: UserProfile, hidden: true },
]

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ProcurementDashboard() {
    const { user } = useAuthStore()
    const [activeModule, setActiveModule] = useState('home')
    const [unreadAlerts, setUnreadAlerts] = useState(0)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)
    const [flowData, setFlowData] = useState(null)
    const [chatbotOpenSignal, setChatbotOpenSignal] = useState(0)
    const [isExpanded, setIsExpanded] = useState(() => {
        const saved = localStorage.getItem('sidebarExpanded')
        return saved ? JSON.parse(saved) : true
    })

    useEffect(() => {
        localStorage.setItem('sidebarExpanded', JSON.stringify(isExpanded))
    }, [isExpanded])

    // Fetch live unread notification count
    useEffect(() => {
        const fetchUnread = async () => {
            try {
                const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');
                if (!token) return;
                const res = await fetch(`${API}/notifications?unreadOnly=true&limit=1`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setUnreadAlerts(data.unreadCount || 0);
                }
            } catch (_) {}
        };
        fetchUnread();
        const interval = setInterval(fetchUnread, 30000);
        return () => clearInterval(interval);
    }, [])

    const procurementOfficerId = user?.id ? `PCO-${user.tenant_id}-${user.id}` : 'PCO-XXXX';

    const handleNavigate = (moduleId, data = null) => {
        if (data) setFlowData(data)
        setActiveModule(moduleId)
    }

    const openNotificationsFromSettings = () => {
        setActiveModule('alerts')
    }

    const openAccountFromSettings = () => {
        setActiveModule('profile')
    }

    const openHelpFromSettings = () => {
        setChatbotOpenSignal((prev) => prev + 1)
    }

    const activeModuleDef = allModules.find(m => m.id === activeModule)
    const ActiveComponent = activeModuleDef?.component

    return (
        <div className="procurement-dashboard">
            {/* Modern Rounded Sidebar */}
            <aside className={`modern-sidebar ${isExpanded ? 'expanded' : 'collapsed'}`}>
                {/* Logo Section */}
                <div className="modern-sidebar-header">
                    <div className="sidebar-logo-modern">
                        <div className="logo-icon-wrapper" onClick={() => setIsExpanded(!isExpanded)} style={{ cursor: 'pointer' }}>
                            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
                            </svg>
                        </div>
                        {isExpanded && (
                            <div className="logo-text-wrapper">
                                <span className="logo-text">ProcureSense</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Grouped Navigation */}
                <nav className="modern-sidebar-nav" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 140px)' }}>
                    {navGroups.map(group => (
                        <div key={group.label}>
                            {/* Group Label */}
                            {isExpanded && (
                                <div style={{
                                    padding: '16px 16px 4px',
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.08em',
                                    color: 'rgba(255,255,255,0.3)',
                                    userSelect: 'none',
                                }}>
                                    {group.label}
                                </div>
                            )}
                            {group.items.map(module => {
                                const Icon = module.icon
                                const isActive = activeModule === module.id
                                return (
                                    <div key={module.id} className="nav-item-wrapper">
                                        <button
                                            className={`modern-nav-item ${isActive ? 'active' : ''}`}
                                            onClick={() => setActiveModule(module.id)}
                                            title={module.name}
                                        >
                                            <div className="nav-icon-container">
                                                <Icon className="nav-icon" size={20} />
                                                {(module.id === 'alerts' ? unreadAlerts : (module.badge || 0)) > 0 && (
                                                    <span className="icon-badge">{module.id === 'alerts' ? unreadAlerts : module.badge}</span>
                                                )}
                                            </div>
                                            {isExpanded && (
                                                <div className="nav-label-text-wrapper">
                                                    <span className="nav-label-text">{module.name}</span>
                                                </div>
                                            )}
                                            {!isExpanded && isActive && (
                                                <div className="nav-label-capsule">
                                                    <span className="nav-label-text">{module.name}</span>
                                                </div>
                                            )}
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    ))}
                </nav>

                {/* Bottom Section */}
                <div className="modern-sidebar-footer">
                    <button className="footer-btn" title="Settings" onClick={() => setIsSettingsOpen(true)}>
                        <div className="nav-icon-container">
                            <Settings size={22} />
                        </div>
                    </button>
                    <ProcurementSettingsModal
                        isOpen={isSettingsOpen}
                        onClose={() => setIsSettingsOpen(false)}
                        onOpenNotifications={openNotificationsFromSettings}
                        onOpenAccount={openAccountFromSettings}
                        onOpenHelp={openHelpFromSettings}
                    />

                    <button className="footer-btn profile-btn" title="Profile" onClick={() => setActiveModule('profile')}>
                        <div className="profile-avatar">
                            <User size={20} />
                        </div>
                    </button>

                    <button
                        className="footer-btn logout-btn"
                        title="Logout"
                        onClick={() => {
                            localStorage.removeItem('authToken');
                            localStorage.removeItem('auth_token');
                            localStorage.removeItem('token');
                            localStorage.removeItem('userRole');
                            window.location.href = '/login';
                        }}
                    >
                        <div className="nav-icon-container" style={{ color: '#ef4444' }}>
                            <LogOut size={22} />
                        </div>
                        {isExpanded && (
                            <span style={{ color: '#ef4444', fontWeight: '600', fontSize: '14px' }}>
                                Logout
                            </span>
                        )}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className={`modern-procurement-main ${isExpanded ? 'expanded' : 'collapsed'}`}>
                {/* Top Bar */}
                <div className="procurement-topbar">
                    <div className="topbar-title">
                        <h1 className="page-title">
                            {allModules.find(m => m.id === activeModule)?.name || 'Dashboard'}
                        </h1>
                    </div>
                    <div className="topbar-user-info" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <CurrencyToggle />
                        <span className="user-label">Procurement Officer ID:</span>
                        <span className="user-id">{procurementOfficerId}</span>
                    </div>
                </div>

                {/* Module Content */}
                <div className="module-content-wrapper">
                    <ErrorBoundary>
                        {ActiveComponent && (
                            <ActiveComponent
                                onNavigate={handleNavigate}
                                {...(flowData || {})}
                                onBack={() => handleNavigate('comparison')}
                                onConfirm={(data) => handleNavigate('po-creation', { ...flowData, ...data })}
                                onComplete={() => {
                                    setFlowData(null)
                                    handleNavigate('approvals')
                                }}
                            />
                        )}
                    </ErrorBoundary>
                </div>
            </main>

            {/* AI Help Desk Chatbot */}
            <ProcureChatbot currentPage={activeModule} openSignal={chatbotOpenSignal} />
        </div>
    )
}
