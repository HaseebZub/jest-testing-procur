import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Palette, Bell, User, HelpCircle, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../../src/context/ThemeContext';
import '../../../styles/vendor-settings-modal.css';

export default function VendorSettingsModal({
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

    const tabs = [
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'account', label: 'Account', icon: User },
        { id: 'help', label: 'Help', icon: HelpCircle },
    ];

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

    return createPortal((
        <>
            <div className="vendor-settings-backdrop" onClick={onClose} />

            <div className="vendor-settings-modal" role="dialog" aria-modal="true" aria-label="Vendor Settings">
                <div className="vendor-settings-header">
                    <h2>Settings</h2>
                    <button className="vendor-settings-close" onClick={onClose} aria-label="Close settings">
                        <X size={18} />
                    </button>
                </div>

                <div className="vendor-settings-layout">
                    <div className="vendor-settings-tabs">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    className={`vendor-settings-tab ${isActive ? 'active' : ''}`}
                                    onClick={() => handleTabClick(tab.id)}
                                >
                                    <Icon size={16} />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="vendor-settings-panel">
                        {activeTab === 'appearance' && (
                            <div className="vendor-settings-card">
                                <h3>Appearance</h3>
                                <p>Select your preferred theme. Default is dark mode.</p>

                                <div className="vendor-theme-options">
                                    <button
                                        className={`vendor-theme-option ${theme === 'dark' ? 'selected' : ''}`}
                                        onClick={() => setTheme('dark')}
                                    >
                                        <Moon size={16} />
                                        <span>Dark</span>
                                    </button>

                                    <button
                                        className={`vendor-theme-option ${theme === 'light' ? 'selected' : ''}`}
                                        onClick={() => setTheme('light')}
                                    >
                                        <Sun size={16} />
                                        <span>Light</span>
                                    </button>
                                </div>

                                <div className="vendor-theme-status">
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
