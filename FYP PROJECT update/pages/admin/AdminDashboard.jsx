import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../src/context/authStore'
import {
    LayoutDashboard, Shield, Building2, ClipboardList,
    FileSignature, FileCheck, ScrollText, Settings, Bell,
    FileText, LogOut, User, Zap, Activity, ShoppingCart
} from 'lucide-react'
import AdminDashboardHome from './modules/AdminDashboardHome'
import IdentityAccessManagement from './modules/IdentityAccessManagement'
import VendorMasterManagement from './modules/VendorMasterManagement'
import RFQAdministration from './modules/RFQAdministration'
import ContractOversight from './modules/ContractOversight'
import InvoiceOversight from './modules/InvoiceOversight'
import AuditLogs from './modules/AuditLogs'
import SystemSettings from './modules/SystemSettings'
import NotificationAdmin from './modules/NotificationAdmin'
import AdminReports from './modules/AdminReports'
import POApproval from './modules/POApproval'
import UserProfile from '../common/UserProfile'
import ErrorBoundary from '../../src/components/common/ErrorBoundary'
import CurrencyToggle from '../../src/components/common/CurrencyToggle'
import AdminChatbot from './modules/AdminChatbot'
import apiClient from '../../src/services/apiClient'
import '../../styles/procurement-dashboard.css'

export default function AdminDashboard() {
    const navigate = useNavigate()
    const { user, logout } = useAuthStore()
    const [activeModule, setActiveModule] = useState('home')
    const [unreadAlerts, setUnreadAlerts] = useState(0)
    const [pendingPOs, setPendingPOs] = useState(0)

    // Safety net: if somehow a non-admin token is in store, boot them out
    useEffect(() => {
        if (user && user.role !== 'admin') {
            navigate('/dashboard', { replace: true })
        }
    }, [user])

    // Fetch pending PO count for badge
    useEffect(() => {
        const fetchPendingPOs = async () => {
            try {
                const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken')
                const rawBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
                const apiBase = rawBase.replace(/\/+$/, '').replace(/\/api$/, '')
                const res = await fetch(`${apiBase}/api/pos?status=pending`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
                if (res.ok) {
                    const data = await res.json()
                    setPendingPOs(data.count || 0)
                }
            } catch (_) {}
        }
        fetchPendingPOs()
        // Refresh every 60s
        const interval = setInterval(fetchPendingPOs, 60000)
        return () => clearInterval(interval)
    }, [])

    // Fetch unread notifications for live sidebar badge
    useEffect(() => {
        const fetchUnreadAlerts = async () => {
            try {
                const { data } = await apiClient.get('/notifications?limit=50')
                const notifications = data?.notifications || (Array.isArray(data) ? data : [])
                const unreadCount = notifications.filter(n => !(n.is_read ?? n.read ?? false)).length
                setUnreadAlerts(unreadCount)
            } catch (_) {}
        }

        fetchUnreadAlerts()
        const interval = setInterval(fetchUnreadAlerts, 60000)
        return () => clearInterval(interval)
    }, [])

    // Instant badge sync from Notification module actions (mark read / mark all read)
    useEffect(() => {
        const onUnreadUpdate = (event) => {
            const nextValue = Number(event?.detail?.unreadCount)
            if (Number.isFinite(nextValue)) {
                setUnreadAlerts(nextValue)
            }
        }

        window.addEventListener('admin-notifications-unread', onUnreadUpdate)
        return () => window.removeEventListener('admin-notifications-unread', onUnreadUpdate)
    }, [])

    // Persist sidebar state in localStorage
    const [isExpanded, setIsExpanded] = useState(() => {
        const saved = localStorage.getItem('adminSidebarExpanded')
        return saved ? JSON.parse(saved) : true
    })

    useEffect(() => {
        localStorage.setItem('adminSidebarExpanded', JSON.stringify(isExpanded))
    }, [isExpanded])

    const adminId = user?.id ? `ADM-${user.tenant_id}-${user.id}` : 'ADM-XXXX';

    const modules = [
        { id: 'home', name: 'Admin Dashboard', icon: LayoutDashboard, component: AdminDashboardHome },
        { id: 'iam', name: 'User Management', icon: Shield, component: IdentityAccessManagement },
        { id: 'vendors', name: 'Vendor Master', icon: Building2, component: VendorMasterManagement },
        { id: 'rfq', name: 'RFQ Administration', icon: ClipboardList, component: RFQAdministration },
        { id: 'po-approval', name: 'PO Approvals', icon: ShoppingCart, component: POApproval, badge: pendingPOs },
        { id: 'contracts', name: 'Contract Oversight', icon: FileSignature, component: ContractOversight },
        { id: 'invoices', name: 'Invoice Oversight', icon: FileCheck, component: InvoiceOversight },
        { id: 'audit', name: 'Audit Logs', icon: ScrollText, component: AuditLogs },
        { id: 'notifications', name: 'Notifications', icon: Bell, component: NotificationAdmin, badge: unreadAlerts },
        { id: 'reports', name: 'Reports', icon: FileText, component: AdminReports },
        { id: 'settings', name: 'System Settings', icon: Settings, component: SystemSettings },
        { id: 'profile', name: 'My Profile', icon: User, component: UserProfile, hidden: true },
    ]

    const ActiveComponent = modules.find(m => m.id === activeModule)?.component

    const handleLogout = () => {
        // Clear all auth-related storage
        localStorage.removeItem('authToken')
        localStorage.removeItem('auth-storage')
        localStorage.removeItem('user_email')
        localStorage.removeItem('auth_token')
        localStorage.removeItem('token')
        localStorage.removeItem('userRole')
        // Clear zustand state
        logout()
        // Hard redirect ensures full page reload + React Router re-initializes
        window.location.href = '/login'
    }

    return (
        <div className="procurement-dashboard">
            {/* Modern Rounded Sidebar - Same as Procurement */}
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

                {/* Navigation Items */}
                <nav className="modern-sidebar-nav">
                    {modules.filter(m => !m.hidden).map((module) => {
                        const Icon = module.icon
                        const isActive = activeModule === module.id

                        return (
                            <div key={module.id} className="nav-item-wrapper">
                                <button
                                    className={`modern-nav-item ${isActive ? 'active' : ''}`}
                                    onClick={() => setActiveModule(module.id)}
                                    title={module.name}
                                >
                                    {/* Icon Column */}
                                    <div className="nav-icon-container">
                                        <Icon className="nav-icon" size={22} />
                                        {Number(module.badge || 0) > 0 && (
                                            <span className="icon-badge">{module.badge}</span>
                                        )}
                                    </div>

                                    {/* Label Capsule */}
                                    {isExpanded && (
                                        <div className="nav-label-text-wrapper">
                                            <span className="nav-label-text">{module.name}</span>
                                        </div>
                                    )}

                                    {/* Tooltip for collapsed state */}
                                    {!isExpanded && isActive && (
                                        <div className="nav-label-capsule">
                                            <span className="nav-label-text">{module.name}</span>
                                        </div>
                                    )}
                                </button>
                            </div>
                        )
                    })}
                </nav>

                {/* Bottom Section: Profile + Logout */}
                <div className="modern-sidebar-footer">
                    {/* Profile Icon */}
                    <button className="footer-btn profile-btn" title="Admin Profile" onClick={() => setActiveModule('profile')}>
                        <div className="profile-avatar">
                            <User size={20} />
                        </div>
                    </button>

                    {/* Logout */}
                    <button 
                        className="footer-btn logout-btn" 
                        title="Logout" 
                        onClick={handleLogout}
                        style={{ position: 'relative' }}
                    >
                        <div className="nav-icon-container" style={{ color: '#ef4444' }}>
                            <LogOut size={22} />
                        </div>
                        {isExpanded && (
                            <span style={{ 
                                color: '#ef4444', 
                                fontWeight: '600',
                                fontSize: '14px'
                            }}>
                                Logout
                            </span>
                        )}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className={`modern-procurement-main ${isExpanded ? 'expanded' : 'collapsed'}`}>
                {/* Top Bar with Admin ID */}
                <div className="procurement-topbar">
                    <div className="topbar-title">
                        <h1 className="page-title">
                            {modules.find(m => m.id === activeModule)?.name || 'Admin Dashboard'}
                        </h1>
                    </div>
                    <div className="topbar-user-info" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <CurrencyToggle />
                        <span className="user-label">System Administrator:</span>
                        <span className="user-id">{adminId}</span>
                    </div>
                </div>

                {/* Module Content */}
                <div className="module-content-wrapper">
                    <ErrorBoundary>
                        {ActiveComponent && (
                            <ActiveComponent
                                onNavigateModule={setActiveModule}
                            />
                        )}
                    </ErrorBoundary>
                </div>
            </main>
            <AdminChatbot currentPage={activeModule} />
        </div>
    )
}
