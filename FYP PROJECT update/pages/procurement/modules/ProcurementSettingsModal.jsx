import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Palette, Bell, User, HelpCircle, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../../src/context/ThemeContext';
import '../../../styles/procurement-settings-modal.css';

export default function ProcurementSettingsModal({
    isOpen,
    onClose,
    onOpenNotifications,
    onOpenAccount,
    onOpenHelp,
}) {
    const { theme, setTheme, isDark } = useTheme();
    const [activeTab, setActiveTab] = useState('appearance');

    if (!isOpen) return null;
    if (typeof document === 'undefined') return null;

    const handleTabClick = (tabId) => {
        if (tabId === 'notifications') {
            onOpenNotifications?.();
            onClose?.();
            return;
        }

        if (tabId === 'account') {
            onOpenAccount?.();
            onClose?.();
            return;
        }

        if (tabId === 'help') {
            onOpenHelp?.();
            onClose?.();
            return;
        }

        setActiveTab(tabId);
    };

    const tabs = [
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'account', label: 'Account', icon: User },
        { id: 'help', label: 'Help', icon: HelpCircle },
    ];

    return createPortal((
        <>
            <div className="proc-settings-backdrop" onClick={onClose} />

            <div className="proc-settings-modal" role="dialog" aria-modal="true" aria-label="Procurement Settings">
                <div className="proc-settings-header">
                    <h2>Settings</h2>
                    <button className="proc-settings-close" onClick={onClose} aria-label="Close settings">
                        <X size={18} />
                    </button>
                </div>

                <div className="proc-settings-layout">
                    <div className="proc-settings-tabs">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    className={`proc-settings-tab ${isActive ? 'active' : ''}`}
                                    onClick={() => handleTabClick(tab.id)}
                                >
                                    <Icon size={16} />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="proc-settings-panel">
                        {activeTab === 'appearance' && (
                            <div className="proc-settings-card">
                                <h3>Appearance</h3>
                                <p>Select your preferred theme. Default is dark mode.</p>

                                <div className="proc-theme-options">
                                    <button
                                        className={`proc-theme-option ${theme === 'dark' ? 'selected' : ''}`}
                                        onClick={() => setTheme('dark')}
                                    >
                                        <Moon size={16} />
                                        <span>Dark</span>
                                    </button>

                                    <button
                                        className={`proc-theme-option ${theme === 'light' ? 'selected' : ''}`}
                                        onClick={() => setTheme('light')}
                                    >
                                        <Sun size={16} />
                                        <span>Light</span>
                                    </button>
                                </div>

                                <div className="proc-theme-status">
                                    Current mode: {isDark ? 'Dark' : 'Light'}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    ), document.body);
}
