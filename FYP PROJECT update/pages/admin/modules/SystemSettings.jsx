import React, { useState, useEffect } from 'react';
import {
    Settings, Shield, Bell, Database, Globe, Lock, Mail, Clock,
    Save, RefreshCw, Eye, EyeOff, AlertTriangle, CheckCircle,
    Server, Cloud, Key, FileText, Calendar, Zap, HardDrive, Palette, Moon, Sun
} from 'lucide-react';
import apiClient from '../../../src/services/apiClient';
import { useCurrency } from '../../../src/context/CurrencyContext';
import { useTheme } from '../../../src/context/ThemeContext';

export default function SystemSettings() {
    const [activeTab, setActiveTab] = useState('appearance');
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [showApiKey, setShowApiKey] = useState(false);
    const [loading, setLoading] = useState(true);
    const { setCurrency, setExchangeRate, currency: activeCurrency, exchangeRate: activeRate } = useCurrency();
    const { theme, setTheme } = useTheme();

    // General Settings
    const [generalSettings, setGeneralSettings] = useState({
        companyName: 'Enterprise Corp',
        systemEmail: 'system@enterprise.com',
        timezone: 'UTC+5:00',
        dateFormat: 'YYYY-MM-DD',
        currency: 'PKR',
        language: 'en',
        theme: 'dark'
    });

    // Security Settings
    const [securitySettings, setSecuritySettings] = useState({
        passwordMinLength: 10,
        passwordRequireUppercase: true,
        passwordRequireNumbers: true,
        passwordRequireSymbols: true,
        sessionTimeout: 30,
        maxLoginAttempts: 5,
        mfaEnabled: true,
        mfaMethod: 'email',
        ipWhitelistEnabled: false,
        ipWhitelist: ''
    });

    // Notification Settings
    const [notificationSettings, setNotificationSettings] = useState({
        emailNotifications: true,
        smsNotifications: false,
        rfqAlerts: true,
        contractAlerts: true,
        invoiceAlerts: true,
        riskAlerts: true,
        systemAlerts: true,
        digestFrequency: 'daily'
    });

    // Integration Settings
    const [integrationSettings, setIntegrationSettings] = useState({
        erpEnabled: true,
        erpEndpoint: 'https://erp.enterprise.com/api',
        erpApiKey: 'sk_live_xxxxxxxxxxxxxxxxxxxxx',
        syncFrequency: '15',
        lastSync: '2024-12-06 10:45:00',
        autoSync: true,
        webhookUrl: 'https://api.procurement.com/webhooks',
        webhookSecret: 'whsec_xxxxxxxxxxxxxxxxxxxxx'
    });

    // Data Management Settings
    const [dataSettings, setDataSettings] = useState({
        retentionPeriod: '365',
        autoBackup: true,
        backupFrequency: 'daily',
        backupRetention: '30',
        lastBackup: '2024-12-06 03:00:00',
        compressionEnabled: true,
        encryptionEnabled: true
    });

    const tabs = [
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'general', label: 'General', icon: Settings },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        // Integration tab is intentionally hidden from UI for now.
        // { id: 'integration', label: 'Integration', icon: Cloud },
        { id: 'data', label: 'Data Management', icon: Database }
    ];

    // Load saved settings from backend on mount
    useEffect(() => {
        const loadSettings = async () => {
            try {
                const res = await apiClient.get('/admin/system-settings');
                const saved = res.data?.settings || {};
                if (saved.general) setGeneralSettings(prev => ({ ...prev, ...saved.general }));
                if (saved.security) setSecuritySettings(prev => ({ ...prev, ...saved.security }));
                if (saved.notifications) setNotificationSettings(prev => ({ ...prev, ...saved.notifications }));
                if (saved.integration) setIntegrationSettings(prev => ({ ...prev, ...saved.integration }));
                if (saved.data) setDataSettings(prev => ({ ...prev, ...saved.data }));
                if (saved.general?.theme) {
                    setTheme(saved.general.theme);
                }
                // Sync currency with CurrencyContext
                if (saved.general?.currency) setCurrency(saved.general.currency);
                if (saved.general?.exchangeRate) setExchangeRate(saved.general.exchangeRate);
            } catch (err) {
                console.error('Failed to load system settings:', err);
            } finally {
                setLoading(false);
            }
        };
        loadSettings();
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        setSaveSuccess(false);
        try {
            await apiClient.put('/admin/system-settings', {
                settings: {
                    general: generalSettings,
                    security: securitySettings,
                    notifications: notificationSettings,
                    integration: integrationSettings,
                    data: dataSettings
                }
            });
            // Sync currency preference globally
            setCurrency(generalSettings.currency);
            setTheme(generalSettings.theme || 'dark');
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (err) {
            console.error('Failed to save settings:', err);
            alert('Failed to save settings: ' + (err.response?.data?.error || err.message));
        } finally {
            setIsSaving(false);
        }
    };

    const renderGeneralSettings = () => (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Company Name</label>
                    <input
                        type="text"
                        value={generalSettings.companyName}
                        onChange={(e) => setGeneralSettings({...generalSettings, companyName: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    />
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">System Email</label>
                    <input
                        type="email"
                        value={generalSettings.systemEmail}
                        onChange={(e) => setGeneralSettings({...generalSettings, systemEmail: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    />
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Timezone</label>
                    <select
                        value={generalSettings.timezone}
                        onChange={(e) => setGeneralSettings({...generalSettings, timezone: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        <option value="UTC+5:00">Pakistan Standard Time (UTC+5:00)</option>
                        <option value="UTC+0:00">UTC (UTC+0:00)</option>
                        <option value="UTC-5:00">Eastern Time (UTC-5:00)</option>
                        <option value="UTC+1:00">Central European (UTC+1:00)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Date Format</label>
                    <select
                        value={generalSettings.dateFormat}
                        onChange={(e) => setGeneralSettings({...generalSettings, dateFormat: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Currency</label>
                    <select
                        value={generalSettings.currency}
                        onChange={(e) => setGeneralSettings({...generalSettings, currency: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        <option value="PKR">PKR - Pakistani Rupee</option>
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="GBP">GBP - British Pound</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Language</label>
                    <select
                        value={generalSettings.language}
                        onChange={(e) => setGeneralSettings({...generalSettings, language: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        <option value="en">English</option>
                        <option value="ur">Urdu</option>
                    </select>
                </div>
            </div>
        </div>
    );

    const renderAppearanceSettings = () => (
        <div className="space-y-6">
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                    <Palette size={18} /> Theme Preferences
                </h3>
                <p className="text-gray-400 text-sm mb-5">Select dashboard appearance mode for admin portal.</p>

                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => {
                            setTheme('dark');
                            setGeneralSettings({ ...generalSettings, theme: 'dark' });
                        }}
                        className={`p-4 rounded-xl border text-left transition-all ${
                            (generalSettings.theme || theme) === 'dark'
                                ? 'border-white/40 bg-white/10'
                                : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                    >
                        <div className="flex items-center gap-2 text-white font-medium mb-1">
                            <Moon size={16} /> Dark Mode
                        </div>
                        <p className="text-xs text-gray-400">Default admin experience</p>
                    </button>

                    <button
                        onClick={() => {
                            setTheme('light');
                            setGeneralSettings({ ...generalSettings, theme: 'light' });
                        }}
                        className={`p-4 rounded-xl border text-left transition-all ${
                            (generalSettings.theme || theme) === 'light'
                                ? 'border-white/40 bg-white/10'
                                : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                    >
                        <div className="flex items-center gap-2 text-white font-medium mb-1">
                            <Sun size={16} /> Light Mode
                        </div>
                        <p className="text-xs text-gray-400">Bright interface for daytime use</p>
                    </button>
                </div>

                <div className="mt-4 text-xs text-gray-500">
                    Current mode: {(generalSettings.theme || theme) === 'dark' ? 'Dark' : 'Light'}
                </div>
            </div>
        </div>
    );

    const renderSecuritySettings = () => (
        <div className="space-y-6">
            {/* Password Policy */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Lock size={18} /> Password Policy
                </h3>
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Minimum Password Length</label>
                        <input
                            type="number"
                            value={securitySettings.passwordMinLength}
                            onChange={(e) => setSecuritySettings({...securitySettings, passwordMinLength: parseInt(e.target.value)})}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                            min="8"
                            max="32"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Max Login Attempts</label>
                        <input
                            type="number"
                            value={securitySettings.maxLoginAttempts}
                            onChange={(e) => setSecuritySettings({...securitySettings, maxLoginAttempts: parseInt(e.target.value)})}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                            min="3"
                            max="10"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-4">
                    <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                        <input 
                            type="checkbox" 
                            checked={securitySettings.passwordRequireUppercase}
                            onChange={(e) => setSecuritySettings({...securitySettings, passwordRequireUppercase: e.target.checked})}
                            className="w-5 h-5 rounded accent-white"
                        />
                        <span className="text-white text-sm">Require Uppercase</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                        <input 
                            type="checkbox" 
                            checked={securitySettings.passwordRequireNumbers}
                            onChange={(e) => setSecuritySettings({...securitySettings, passwordRequireNumbers: e.target.checked})}
                            className="w-5 h-5 rounded accent-white"
                        />
                        <span className="text-white text-sm">Require Numbers</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                        <input 
                            type="checkbox" 
                            checked={securitySettings.passwordRequireSymbols}
                            onChange={(e) => setSecuritySettings({...securitySettings, passwordRequireSymbols: e.target.checked})}
                            className="w-5 h-5 rounded accent-white"
                        />
                        <span className="text-white text-sm">Require Symbols</span>
                    </label>
                </div>
            </div>

            {/* Session Management */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Clock size={18} /> Session Management
                </h3>
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Session Timeout (minutes)</label>
                        <input
                            type="number"
                            value={securitySettings.sessionTimeout}
                            onChange={(e) => setSecuritySettings({...securitySettings, sessionTimeout: parseInt(e.target.value)})}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                            min="5"
                            max="120"
                        />
                    </div>
                </div>
            </div>

            {/* MFA Settings */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Shield size={18} /> Multi-Factor Authentication
                </h3>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-white">Enable MFA</p>
                        <p className="text-gray-400 text-sm">Require additional verification for login</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={securitySettings.mfaEnabled}
                            onChange={(e) => setSecuritySettings({...securitySettings, mfaEnabled: e.target.checked})}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                </div>
                {securitySettings.mfaEnabled && (
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">MFA Method</label>
                        <select
                            value={securitySettings.mfaMethod}
                            onChange={(e) => setSecuritySettings({...securitySettings, mfaMethod: e.target.value})}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                        >
                            <option value="email">Email OTP</option>
                            <option value="sms">SMS OTP</option>
                            <option value="authenticator">Authenticator App</option>
                        </select>
                    </div>
                )}
            </div>

            {/* IP Whitelist */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Globe size={18} /> IP Whitelist
                </h3>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-white">Enable IP Whitelist</p>
                        <p className="text-gray-400 text-sm">Only allow access from specific IP addresses</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={securitySettings.ipWhitelistEnabled}
                            onChange={(e) => setSecuritySettings({...securitySettings, ipWhitelistEnabled: e.target.checked})}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                </div>
                {securitySettings.ipWhitelistEnabled && (
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Whitelisted IPs (one per line)</label>
                        <textarea
                            value={securitySettings.ipWhitelist}
                            onChange={(e) => setSecuritySettings({...securitySettings, ipWhitelist: e.target.value})}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30 h-32"
                            placeholder="192.168.1.0/24&#10;10.0.0.1"
                        />
                    </div>
                )}
            </div>
        </div>
    );

    const renderNotificationSettings = () => (
        <div className="space-y-6">
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Mail size={18} /> Notification Channels
                </h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                        <div className="flex items-center gap-3">
                            <Mail size={18} className="text-gray-400" />
                            <div>
                                <p className="text-white">Email Notifications</p>
                                <p className="text-gray-400 text-sm">Receive notifications via email</p>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={notificationSettings.emailNotifications}
                                onChange={(e) => setNotificationSettings({...notificationSettings, emailNotifications: e.target.checked})}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                        <div className="flex items-center gap-3">
                            <Bell size={18} className="text-gray-400" />
                            <div>
                                <p className="text-white">SMS Notifications</p>
                                <p className="text-gray-400 text-sm">Receive notifications via SMS</p>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={notificationSettings.smsNotifications}
                                onChange={(e) => setNotificationSettings({...notificationSettings, smsNotifications: e.target.checked})}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                        </label>
                    </div>
                </div>
            </div>

            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Zap size={18} /> Alert Types
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    {[
                        { key: 'rfqAlerts', label: 'RFQ Alerts', desc: 'New RFQs and bid notifications' },
                        { key: 'contractAlerts', label: 'Contract Alerts', desc: 'Contract expiry and renewals' },
                        { key: 'invoiceAlerts', label: 'Invoice Alerts', desc: 'Invoice submissions and approvals' },
                        { key: 'riskAlerts', label: 'Risk Alerts', desc: 'Vendor risk notifications' },
                        { key: 'systemAlerts', label: 'System Alerts', desc: 'System status and errors' },
                    ].map((alert) => (
                        <div key={alert.key} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                            <div>
                                <p className="text-white text-sm">{alert.label}</p>
                                <p className="text-gray-500 text-xs">{alert.desc}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={notificationSettings[alert.key]}
                                    onChange={(e) => setNotificationSettings({...notificationSettings, [alert.key]: e.target.checked})}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Calendar size={18} /> Digest Settings
                </h3>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Email Digest Frequency</label>
                    <select
                        value={notificationSettings.digestFrequency}
                        onChange={(e) => setNotificationSettings({...notificationSettings, digestFrequency: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        <option value="realtime">Real-time (No digest)</option>
                        <option value="hourly">Hourly</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                    </select>
                </div>
            </div>
        </div>
    );

    const renderIntegrationSettings = () => (
        <div className="space-y-6">
            {/* ERP Integration */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Server size={18} /> ERP Integration
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${integrationSettings.erpEnabled ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {integrationSettings.erpEnabled ? 'Connected' : 'Disconnected'}
                    </span>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-white">Enable ERP Integration</p>
                        <p className="text-gray-400 text-sm">Sync data with your ERP system</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={integrationSettings.erpEnabled}
                            onChange={(e) => setIntegrationSettings({...integrationSettings, erpEnabled: e.target.checked})}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                </div>

                {integrationSettings.erpEnabled && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">ERP Endpoint URL</label>
                            <input
                                type="url"
                                value={integrationSettings.erpEndpoint}
                                onChange={(e) => setIntegrationSettings({...integrationSettings, erpEndpoint: e.target.value})}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">API Key</label>
                            <div className="relative">
                                <input
                                    type={showApiKey ? 'text' : 'password'}
                                    value={integrationSettings.erpApiKey}
                                    onChange={(e) => setIntegrationSettings({...integrationSettings, erpApiKey: e.target.value})}
                                    className="w-full px-4 py-3 pr-12 bg-white/5 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-white/30"
                                />
                                <button 
                                    onClick={() => setShowApiKey(!showApiKey)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                                >
                                    {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Sync Frequency (minutes)</label>
                                <select
                                    value={integrationSettings.syncFrequency}
                                    onChange={(e) => setIntegrationSettings({...integrationSettings, syncFrequency: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                >
                                    <option value="5">Every 5 minutes</option>
                                    <option value="15">Every 15 minutes</option>
                                    <option value="30">Every 30 minutes</option>
                                    <option value="60">Every hour</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Last Sync</label>
                                <input
                                    type="text"
                                    value={integrationSettings.lastSync}
                                    disabled
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 outline-none"
                                />
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                            <div>
                                <p className="text-white">Auto Sync</p>
                                <p className="text-gray-400 text-sm">Automatically sync data at configured frequency</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={integrationSettings.autoSync}
                                    onChange={(e) => setIntegrationSettings({...integrationSettings, autoSync: e.target.checked})}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                            </label>
                        </div>
                        <button className="btn-secondary flex items-center gap-2">
                            <RefreshCw size={16} /> Sync Now
                        </button>
                    </div>
                )}
            </div>

            {/* Webhook Configuration */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Globe size={18} /> Webhook Configuration
                </h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Webhook URL</label>
                        <input
                            type="url"
                            value={integrationSettings.webhookUrl}
                            onChange={(e) => setIntegrationSettings({...integrationSettings, webhookUrl: e.target.value})}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Webhook Secret</label>
                        <input
                            type="password"
                            value={integrationSettings.webhookSecret}
                            onChange={(e) => setIntegrationSettings({...integrationSettings, webhookSecret: e.target.value})}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-white/30"
                        />
                    </div>
                </div>
            </div>
        </div>
    );

    const renderDataSettings = () => (
        <div className="space-y-6">
            {/* Data Retention */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <FileText size={18} /> Data Retention
                </h3>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Retention Period (days)</label>
                    <select
                        value={dataSettings.retentionPeriod}
                        onChange={(e) => setDataSettings({...dataSettings, retentionPeriod: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        <option value="90">90 days</option>
                        <option value="180">180 days</option>
                        <option value="365">1 year</option>
                        <option value="730">2 years</option>
                        <option value="1825">5 years</option>
                        <option value="forever">Forever</option>
                    </select>
                    <p className="text-gray-500 text-xs mt-2">Audit logs and activity data older than this will be archived</p>
                </div>
            </div>

            {/* Backup Settings */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <HardDrive size={18} /> Backup Settings
                </h3>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-white">Automatic Backups</p>
                        <p className="text-gray-400 text-sm">Enable scheduled automatic backups</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={dataSettings.autoBackup}
                            onChange={(e) => setDataSettings({...dataSettings, autoBackup: e.target.checked})}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                </div>

                {dataSettings.autoBackup && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Backup Frequency</label>
                                <select
                                    value={dataSettings.backupFrequency}
                                    onChange={(e) => setDataSettings({...dataSettings, backupFrequency: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                >
                                    <option value="hourly">Hourly</option>
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Backup Retention (days)</label>
                                <input
                                    type="number"
                                    value={dataSettings.backupRetention}
                                    onChange={(e) => setDataSettings({...dataSettings, backupRetention: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    min="7"
                                    max="365"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Last Backup</label>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                                <CheckCircle size={18} className="text-green-400" />
                                <span className="text-white">{dataSettings.lastBackup}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Security Options */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Shield size={18} /> Data Security
                </h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                        <div>
                            <p className="text-white">Data Compression</p>
                            <p className="text-gray-400 text-sm">Compress backups to save storage</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={dataSettings.compressionEnabled}
                                onChange={(e) => setDataSettings({...dataSettings, compressionEnabled: e.target.checked})}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                        <div>
                            <p className="text-white">Encryption at Rest</p>
                            <p className="text-gray-400 text-sm">Encrypt all stored data</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={dataSettings.encryptionEnabled}
                                onChange={(e) => setDataSettings({...dataSettings, encryptionEnabled: e.target.checked})}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                        </label>
                    </div>
                </div>
            </div>

            {/* Manual Backup */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Database size={18} /> Manual Operations
                </h3>
                <div className="flex gap-4">
                    <button className="btn-secondary flex items-center gap-2">
                        <HardDrive size={16} /> Create Backup Now
                    </button>
                    <button className="btn-secondary flex items-center gap-2 border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10">
                        <AlertTriangle size={16} /> Restore from Backup
                    </button>
                </div>
            </div>
        </div>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'appearance': return renderAppearanceSettings();
            case 'general': return renderGeneralSettings();
            case 'security': return renderSecuritySettings();
            case 'notifications': return renderNotificationSettings();
            // case 'integration': return renderIntegrationSettings();
            case 'data': return renderDataSettings();
            default: return renderGeneralSettings();
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">System Settings</h1>
                    <p className="text-gray-400">Configure system-wide settings and preferences</p>
                </div>
                <div className="flex items-center gap-3">
                    {saveSuccess && (
                        <span className="flex items-center gap-2 text-green-400 text-sm">
                            <CheckCircle size={16} /> Settings saved successfully
                        </span>
                    )}
                    <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className="btn-primary flex items-center gap-2"
                    >
                        {isSaving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                        Save Changes
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="glass-card p-2">
                <div className="flex gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                                activeTab === tab.id 
                                    ? 'bg-white text-black' 
                                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                            }`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            {renderContent()}
        </div>
    );
}
