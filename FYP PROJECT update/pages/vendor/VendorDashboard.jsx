import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, FileText, ShoppingCart, DollarSign,
    FileCheck, Bell, User, Award, Settings, LogOut
} from 'lucide-react';
import { useAuthStore } from '../../src/context/authStore';
import VendorDashboardHome from './modules/VendorDashboardHome';
import RFQsModule from './modules/RFQsModule';
import PurchaseOrdersModule from './modules/PurchaseOrdersModule';
import InvoicesModule from './modules/InvoicesModule';
import ContractsModule from './modules/ContractsModule';
import PerformanceAnalyticsModule from './modules/PerformanceAnalyticsModule';
import NotificationsModule from './modules/NotificationsModule';
import ProfileModule from './modules/ProfileModule';
import VendorChatbot from './modules/VendorChatbot';
import VendorSettingsModal from './modules/VendorSettingsModal';
import ErrorBoundary from '../../src/components/common/ErrorBoundary';
import CurrencyToggle from '../../src/components/common/CurrencyToggle';
import '../../styles/vendor-dashboard.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Main Vendor Dashboard Component
 * Matches Procurement Dashboard structure with modern rounded sidebar
 */
export default function VendorDashboard() {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const [activeModule, setActiveModule] = useState('home');
    const [unreadNotifications, setUnreadNotifications] = useState(0);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [chatbotOpenSignal, setChatbotOpenSignal] = useState(0);

    // Fetch real unread notification count on mount
    useEffect(() => {
        const fetchUnreadCount = async () => {
            try {
                const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
                if (!token) return;
                const res = await fetch(`${API_BASE}/notifications`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    const notifs = Array.isArray(data) ? data : data.notifications || [];
                    setUnreadNotifications(notifs.filter(n => !(n.is_read ?? n.read ?? false)).length);
                }
            } catch { /* badge stays 0 */ }
        };
        fetchUnreadCount();
    }, []);

    // Persist sidebar state in localStorage
    const [isExpanded, setIsExpanded] = useState(() => {
        const saved = localStorage.getItem('vendorSidebarExpanded');
        return saved ? JSON.parse(saved) : true;
    });

    useEffect(() => {
        localStorage.setItem('vendorSidebarExpanded', JSON.stringify(isExpanded));
    }, [isExpanded]);

    // Listen for cross-module navigation events
    useEffect(() => {
        const handler = (e) => {
            if (e.detail?.module) setActiveModule(e.detail.module);
        };
        window.addEventListener('vendor-navigate', handler);
        return () => window.removeEventListener('vendor-navigate', handler);
    }, []);

    const vendorId = user?.id ? `VND-${user.tenant_id}-${user.id}` : 'VND-XXXX';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const openNotificationsFromSettings = () => {
        setActiveModule('notifications');
    };

    const openAccountFromSettings = () => {
        setActiveModule('profile');
    };

    const openHelpFromSettings = () => {
        setChatbotOpenSignal((prev) => prev + 1);
    };

    const modules = [
        { id: 'home', name: 'Dashboard Home', icon: LayoutDashboard, component: VendorDashboardHome },
        { id: 'rfqs', name: 'RFQ / Quotations', icon: FileText, component: RFQsModule },
        { id: 'orders', name: 'Purchase Orders', icon: ShoppingCart, component: PurchaseOrdersModule },
        { id: 'invoices', name: 'Invoices', icon: DollarSign, component: InvoicesModule },
        { id: 'contracts', name: 'Contracts', icon: FileCheck, component: ContractsModule },
        { id: 'performance', name: 'Performance', icon: Award, component: PerformanceAnalyticsModule },
        { id: 'notifications', name: 'Notifications', icon: Bell, component: NotificationsModule, badge: unreadNotifications },
        { id: 'profile', name: 'Profile', icon: User, component: ProfileModule, hidden: true }
    ];

    // Only show non-hidden modules in sidebar, but all are navigable via footer
    const sidebarModules = modules.filter(m => !m.hidden);

    const ActiveComponent = modules.find(m => m.id === activeModule)?.component;
    const ActiveModuleWithProps = activeModule === 'home' && ActiveComponent
        ? () => <ActiveComponent setActiveModule={setActiveModule} />
        : ActiveComponent;

    return (
        <div className="vendor-dashboard">
            {/* Modern Rounded Sidebar */}
            <aside className={`modern-vendor-sidebar ${isExpanded ? 'expanded' : 'collapsed'}`}>
                {/* Logo Section */}
                <div className="modern-vendor-sidebar-header">
                    <div className="vendor-sidebar-logo-modern">
                        <div className="vendor-logo-icon-wrapper" onClick={() => setIsExpanded(!isExpanded)} style={{ cursor: 'pointer' }}>
                            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
                            </svg>
                        </div>
                        {isExpanded && (
                            <div className="vendor-logo-text-wrapper">
                                <span className="vendor-logo-text">Vendor Portal</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation Items */}
                <nav className="modern-vendor-sidebar-nav">
                    {sidebarModules.map((module, index) => {
                        const Icon = module.icon;
                        const isActive = activeModule === module.id;

                        return (
                            <div key={module.id} className="vendor-nav-item-wrapper">
                                <button
                                    className={`modern-vendor-nav-item ${isActive ? 'active' : ''}`}
                                    onClick={() => setActiveModule(module.id)}
                                    title={module.name}
                                >
                                    {/* Icon Column */}
                                    <div className="vendor-nav-icon-container">
                                        <Icon className="vendor-nav-icon" size={22} />
                                        {module.badge > 0 && (
                                            <span className="vendor-icon-badge">{module.badge}</span>
                                        )}
                                    </div>

                                    {/* Label Text (when expanded) */}
                                    {isExpanded && (
                                        <div className="vendor-nav-label-text-wrapper" style={{ marginLeft: '12px' }}>
                                            <span className="vendor-nav-label-text">{module.name}</span>
                                        </div>
                                    )}

                                    {/* Tooltip for collapsed state */}
                                    {!isExpanded && isActive && (
                                        <div className="vendor-nav-label-capsule">
                                            <span className="vendor-nav-label-text">{module.name}</span>
                                        </div>
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </nav>

                {/* Bottom Section: Profile + Settings + Logout */}
                <div className="modern-vendor-sidebar-footer">
                    {/* Settings */}
                    <button className="vendor-footer-btn" title="Settings" onClick={() => setIsSettingsOpen(true)}>
                        <div className="vendor-nav-icon-container">
                            <Settings size={22} className="vendor-nav-icon" />
                        </div>
                    </button>
                    <VendorSettingsModal
                        isOpen={isSettingsOpen}
                        onClose={() => setIsSettingsOpen(false)}
                        onOpenNotifications={openNotificationsFromSettings}
                        onOpenAccount={openAccountFromSettings}
                        onOpenHelp={openHelpFromSettings}
                    />

                    {/* Profile Icon */}
                    <button className="vendor-footer-btn vendor-profile-btn" title="Profile" onClick={() => setActiveModule('profile')}>
                        <div className="vendor-profile-avatar">
                            <User size={20} />
                        </div>
                    </button>

                    {/* Logout */}
                    <button className="vendor-footer-btn vendor-logout-btn" title="Logout" onClick={handleLogout}>
                        <div className="vendor-nav-icon-container">
                            <LogOut size={22} className="vendor-nav-icon" />
                        </div>
                        {isExpanded && <span className="vendor-nav-label">Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className={`modern-vendor-main ${isExpanded ? 'expanded' : 'collapsed'}`}>
                {/* Top Bar with Vendor ID */}
                <div className="vendor-topbar">
                    <div className="vendor-topbar-title">
                        <h1 className="vendor-page-title">
                            {modules.find(m => m.id === activeModule)?.name || 'Dashboard'}
                        </h1>
                    </div>
                    <div className="vendor-topbar-user-info" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <CurrencyToggle />
                        <span className="vendor-user-label">Vendor ID:</span>
                        <span className="vendor-user-id">{vendorId}</span>
                    </div>
                </div>

                {/* Module Content */}
                <div className="module-content-wrapper">
                    <ErrorBoundary>
                        {ActiveModuleWithProps && <ActiveModuleWithProps />}
                    </ErrorBoundary>
                </div>
            </main>

            {/* AI Chatbot */}
            <VendorChatbot currentPage={activeModule} openSignal={chatbotOpenSignal} />
        </div>
    );
}
