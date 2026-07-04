import React, { useState } from 'react';
import { X, Palette, Moon, Sun, Bell, Lock, User, HelpCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import ThemeToggle, { ThemeSettingsPanel } from './ThemeToggle';
import './SettingsModal.css';

/**
 * Settings Modal Component
 * Contains theme toggle and other settings
 */
export default function SettingsModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('appearance');
  const { isDark } = useTheme();

  if (!isOpen) return null;

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Lock },
    { id: 'account', label: 'Account', icon: User },
    { id: 'help', label: 'Help', icon: HelpCircle },
  ];

  return (
    <>
      {/* Backdrop */}
      <div className="settings-modal-backdrop" onClick={onClose} />
      
      {/* Modal */}
      <div className="settings-modal">
        {/* Header */}
        <div className="settings-modal-header">
          <h2 className="settings-modal-title">Settings</h2>
          <button className="settings-modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="settings-modal-content">
          {/* Sidebar Tabs */}
          <div className="settings-modal-tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="settings-modal-panel">
            {activeTab === 'appearance' && (
              <div className="settings-panel-content">
                <ThemeSettingsPanel />
                
                {/* Quick Toggle */}
                <div className="settings-quick-toggle">
                  <div className="settings-quick-toggle-info">
                    <div className="settings-quick-toggle-icon">
                      {isDark ? <Moon size={20} /> : <Sun size={20} />}
                    </div>
                    <div className="settings-quick-toggle-text">
                      <span className="settings-quick-toggle-label">Quick Toggle</span>
                      <span className="settings-quick-toggle-desc">
                        Switch between dark and light mode instantly
                      </span>
                    </div>
                  </div>
                  <ThemeToggle showLabel={false} size="large" />
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="settings-panel-content">
                <div className="settings-placeholder">
                  <Bell size={48} className="settings-placeholder-icon" />
                  <h3>Notification Settings</h3>
                  <p>Configure your notification preferences here.</p>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="settings-panel-content">
                <div className="settings-placeholder">
                  <Lock size={48} className="settings-placeholder-icon" />
                  <h3>Privacy Settings</h3>
                  <p>Manage your privacy and security settings here.</p>
                </div>
              </div>
            )}

            {activeTab === 'account' && (
              <div className="settings-panel-content">
                <div className="settings-placeholder">
                  <User size={48} className="settings-placeholder-icon" />
                  <h3>Account Settings</h3>
                  <p>Manage your account information here.</p>
                </div>
              </div>
            )}

            {activeTab === 'help' && (
              <div className="settings-panel-content">
                <div className="settings-placeholder">
                  <HelpCircle size={48} className="settings-placeholder-icon" />
                  <h3>Help & Support</h3>
                  <p>Get help and support for ProcureSense.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Settings Button with Modal
 * Self-contained component that manages its own modal state
 */
export function SettingsButton({ className = '', iconOnly = false, children }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button
        className={`settings-trigger-btn ${className}`}
        onClick={() => setIsModalOpen(true)}
        title="Settings"
      >
        {children}
      </button>
      <SettingsModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
