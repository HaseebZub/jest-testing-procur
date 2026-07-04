import React, { useState, useEffect, useRef } from 'react';
import {
    User, Mail, Shield, Building2, Phone, Calendar, Save, Key,
    Loader2, CheckCircle, AlertTriangle, Eye, EyeOff, Edit2,
    Briefcase, Globe, CreditCard, FileText, Lock, X
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const roleBadge = {
    admin: { label: 'Administrator', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
    procurement_officer: { label: 'Procurement Officer', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    vendor: { label: 'Vendor', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
};

// Toast notification component
function Toast({ message, type = 'success', onClose }) {
    useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, [onClose]);
    const colors = { success: 'bg-green-500/10 border-green-500/30 text-green-400', error: 'bg-red-500/10 border-red-500/30 text-red-400', warning: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400' };
    const icons = { success: <CheckCircle size={16} />, error: <AlertTriangle size={16} />, warning: <AlertTriangle size={16} /> };
    return (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl border shadow-xl backdrop-blur-md animate-in slide-in-from-right duration-300 ${colors[type]}`}>
            {icons[type]} <span className="text-sm font-medium">{message}</span>
            <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100"><X size={14} /></button>
        </div>
    );
}

export default function UserProfile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [activeSection, setActiveSection] = useState('general');
    const [toast, setToast] = useState(null);

    // General fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [department, setDepartment] = useState('');
    const [phone, setPhone] = useState('');

    // Vendor-specific fields
    const [companyName, setCompanyName] = useState('');
    const [taxId, setTaxId] = useState('');
    const [bankName, setBankName] = useState('');
    const [bankAccount, setBankAccount] = useState('');
    const [iban, setIban] = useState('');

    // Admin-specific fields
    const [accessLevel, setAccessLevel] = useState('full');

    // Password change
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);

    const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    const showToast = (message, type = 'success') => setToast({ message, type });

    // Password validation
    const passwordChecks = {
        length: newPassword.length >= 8,
        symbol: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword),
        match: newPassword && newPassword === confirmPassword,
    };
    const passwordValid = passwordChecks.length && passwordChecks.symbol && passwordChecks.match;

    // ─── Fetch profile ─────────────────────────────────────────────────────────
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
                if (!res.ok) throw new Error('Failed to fetch profile');
                const data = await res.json();
                setProfile(data);
                setName(data.name || '');
                setEmail(data.email || '');
                setDepartment(data.department || '');
                setPhone(data.phone || '');
                // Vendor fields
                setCompanyName(data.company_name || '');
                setTaxId(data.tax_id || '');
                setBankName(data.bank_name || '');
                setBankAccount(data.bank_account || '');
                setIban(data.iban || '');
                // Admin fields
                setAccessLevel(data.access_level || 'full');
            } catch (err) {
                showToast(err.message, 'error');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [token]);

    // ─── Save profile ──────────────────────────────────────────────────────────
    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const body = { name, email, department, phone };
            // Add role-specific fields
            if (profile?.role === 'vendor') {
                body.company_name = companyName;
                body.tax_id = taxId;
                body.bank_name = bankName;
                body.bank_account = bankAccount;
                body.iban = iban;
            }
            if (profile?.role === 'admin') {
                body.access_level = accessLevel;
            }
            const res = await fetch(`${API}/auth/profile`, {
                method: 'PUT',
                headers,
                body: JSON.stringify(body)
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to update profile');
            setProfile(data.user);
            showToast('Profile updated successfully');
            setEditMode(false);
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    // ─── Change password ───────────────────────────────────────────────────────
    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!passwordChecks.length) {
            showToast('Password must be at least 8 characters', 'error');
            return;
        }
        if (!passwordChecks.symbol) {
            showToast('Password must contain at least one special character (!@#$%^&*)', 'error');
            return;
        }
        if (!passwordChecks.match) {
            showToast('Passwords do not match', 'error');
            return;
        }

        setPasswordSaving(true);
        try {
            const res = await fetch(`${API}/auth/password`, {
                method: 'PUT',
                headers,
                body: JSON.stringify({ currentPassword, newPassword })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to change password');
            showToast('Password changed successfully');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setActiveSection('general');
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setPasswordSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20 text-gray-400 gap-3">
                <Loader2 size={24} className="animate-spin" /> Loading profile...
            </div>
        );
    }

    const badge = roleBadge[profile?.role] || roleBadge.vendor;

    // Generate unique user ID based on role
    const rolePrefix = { admin: 'ADM', procurement_officer: 'PCO', vendor: 'VND' };
    const userUniqueId = profile?.id ? `${rolePrefix[profile.role] || 'USR'}-${profile.tenant_id}-${profile.id}` : '—';

    const sidebarItems = [
        { id: 'general', label: 'General', icon: <User size={16} /> },
        { id: 'security', label: 'Security', icon: <Lock size={16} /> },
        { id: 'role-data', label: profile?.role === 'admin' ? 'Admin Settings' : profile?.role === 'vendor' ? 'Company Info' : 'Department', icon: <Briefcase size={16} /> },
    ];

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Toast */}
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">User Profile</h1>
                    <p className="text-gray-400">View and manage your account settings</p>
                </div>
                {!editMode && activeSection === 'general' && (
                    <button onClick={() => setEditMode(true)} className="btn-secondary flex items-center gap-2">
                        <Edit2 size={16} /> Edit Profile
                    </button>
                )}
            </div>

            {/* Profile banner */}
            <div className="glass-card flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-500/20">
                    {(profile?.name || '?').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                    <h2 className="text-xl font-bold text-white">{profile?.name}</h2>
                    <p className="text-gray-400 text-sm">{profile?.email}</p>
                    <p className="text-blue-400 text-xs font-mono mt-1">ID: {userUniqueId}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.color}`}>
                    <Shield size={12} /> {badge.label}
                </span>
                <div className="text-right text-xs text-gray-500">
                    <p>Member since</p>
                    <p className="text-gray-300">{profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : 'N/A'}</p>
                </div>
            </div>

            {/* Sidebar + Content */}
            <div className="grid grid-cols-12 gap-6">
                {/* Sidebar */}
                <div className="col-span-3 space-y-1">
                    {sidebarItems.map(item => (
                        <button key={item.id} onClick={() => setActiveSection(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                                activeSection === item.id ? 'bg-white/10 text-white border border-white/10' : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent'
                            }`}>
                            {item.icon} {item.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="col-span-9">
                    {/* General Section */}
                    {activeSection === 'general' && (
                        <div className="glass-card">
                            <h3 className="text-lg font-bold text-white mb-6">General Information</h3>
                            <form onSubmit={handleSaveProfile} className="space-y-5">
                                <div className="grid grid-cols-2 gap-5">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><Shield size={12} className="inline mr-1" /> User ID</label>
                                        <input type="text" value={userUniqueId} disabled
                                            className="w-full px-4 py-3 rounded-xl border text-blue-400 font-mono bg-white/[0.02] border-white/5 cursor-default outline-none" />
                                        <p className="text-gray-600 text-xs mt-1">System-generated unique identifier (non-editable)</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><User size={12} className="inline mr-1" /> Full Name</label>
                                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={!editMode}
                                            className={`w-full px-4 py-3 rounded-xl border text-white outline-none transition-colors ${editMode ? 'bg-white/5 border-white/20 focus:border-blue-500' : 'bg-white/[0.02] border-white/5 cursor-default'}`} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><Mail size={12} className="inline mr-1" /> Email</label>
                                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!editMode}
                                            className={`w-full px-4 py-3 rounded-xl border text-white outline-none transition-colors ${editMode ? 'bg-white/5 border-white/20 focus:border-blue-500' : 'bg-white/[0.02] border-white/5 cursor-default'}`} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><Building2 size={12} className="inline mr-1" /> Department</label>
                                        <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)}
                                            disabled={!editMode || profile?.role === 'procurement_officer'} placeholder="e.g. IT, Procurement"
                                            className={`w-full px-4 py-3 rounded-xl border text-white placeholder-gray-600 outline-none transition-colors ${editMode && profile?.role !== 'procurement_officer' ? 'bg-white/5 border-white/20 focus:border-blue-500' : 'bg-white/[0.02] border-white/5 cursor-default'}`} />
                                        {profile?.role === 'procurement_officer' && <p className="text-gray-600 text-xs mt-1">Department is read-only for officers</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><Phone size={12} className="inline mr-1" /> Phone</label>
                                        <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={!editMode} placeholder="+92 300 1234567"
                                            className={`w-full px-4 py-3 rounded-xl border text-white placeholder-gray-600 outline-none transition-colors ${editMode ? 'bg-white/5 border-white/20 focus:border-blue-500' : 'bg-white/[0.02] border-white/5 cursor-default'}`} />
                                    </div>
                                </div>
                                {editMode && (
                                    <div className="flex gap-3 pt-4 border-t border-white/10">
                                        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                                            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {saving ? 'Saving...' : 'Save Changes'}
                                        </button>
                                        <button type="button" onClick={() => { setEditMode(false); setName(profile?.name || ''); setEmail(profile?.email || ''); setDepartment(profile?.department || ''); setPhone(profile?.phone || ''); }} className="btn-secondary">Cancel</button>
                                    </div>
                                )}
                            </form>
                        </div>
                    )}

                    {/* Security Section */}
                    {activeSection === 'security' && (
                        <div className="glass-card">
                            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Key size={20} /> Security Settings</h3>
                            <form onSubmit={handleChangePassword} className="space-y-5 max-w-md">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Current Password</label>
                                    <div className="relative">
                                        <input type={showCurrent ? 'text' : 'password'} value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)} required
                                            className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/20 text-white outline-none focus:border-blue-500 transition-colors" />
                                        <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                                            {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">New Password</label>
                                    <div className="relative">
                                        <input type={showNew ? 'text' : 'password'} value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)} required
                                            className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/20 text-white outline-none focus:border-blue-500 transition-colors" />
                                        <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                                            {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {/* Password requirement checklist */}
                                    <div className="mt-2 space-y-1">
                                        <p className={`text-xs flex items-center gap-1 ${passwordChecks.length ? 'text-green-400' : 'text-gray-500'}`}>
                                            {passwordChecks.length ? <CheckCircle size={12} /> : <span className="w-3 h-3 rounded-full border border-gray-600 inline-block" />} Minimum 8 characters
                                        </p>
                                        <p className={`text-xs flex items-center gap-1 ${passwordChecks.symbol ? 'text-green-400' : 'text-gray-500'}`}>
                                            {passwordChecks.symbol ? <CheckCircle size={12} /> : <span className="w-3 h-3 rounded-full border border-gray-600 inline-block" />} At least one special character (!@#$%^&*)
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Confirm New Password</label>
                                    <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white outline-none focus:border-blue-500 transition-colors" />
                                    {confirmPassword && (
                                        <p className={`text-xs mt-1 flex items-center gap-1 ${passwordChecks.match ? 'text-green-400' : 'text-red-400'}`}>
                                            {passwordChecks.match ? <><CheckCircle size={12} /> Passwords match</> : <><AlertTriangle size={12} /> Passwords do not match</>}
                                        </p>
                                    )}
                                </div>
                                <div className="flex gap-3 pt-3">
                                    <button type="submit" disabled={passwordSaving || !passwordValid} className="btn-primary flex items-center gap-2 disabled:opacity-50">
                                        {passwordSaving ? <Loader2 size={16} className="animate-spin" /> : <Key size={16} />} {passwordSaving ? 'Changing...' : 'Update Password'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Role-specific Data Section */}
                    {activeSection === 'role-data' && (
                        <div className="glass-card">
                            {/* ADMIN: Access Level + Last Login IP */}
                            {profile?.role === 'admin' && (
                                <>
                                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Shield size={20} className="text-red-400" /> Admin Settings</h3>
                                    <div className="space-y-5 max-w-md">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Access Level</label>
                                            <select value={accessLevel} onChange={(e) => setAccessLevel(e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white outline-none focus:border-blue-500">
                                                <option value="full">Full Access</option>
                                                <option value="read_only">Read Only</option>
                                                <option value="restricted">Restricted</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Last Login IP</label>
                                            <div className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/5 text-gray-300 font-mono text-sm">
                                                {profile?.last_login_ip || '127.0.0.1'}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tenant ID</label>
                                            <div className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/5 text-gray-300 font-mono text-sm">
                                                {profile?.tenant_id || 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* PROCUREMENT OFFICER: Department + Digital Signature */}
                            {profile?.role === 'procurement_officer' && (
                                <>
                                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Briefcase size={20} className="text-blue-400" /> Department Info</h3>
                                    <div className="space-y-5 max-w-md">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Department (Read-only)</label>
                                            <div className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/5 text-gray-300">
                                                {department || 'Not assigned'}
                                            </div>
                                            <p className="text-gray-600 text-xs mt-1">Contact admin to change department assignment</p>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><FileText size={12} className="inline mr-1" /> Digital Signature</label>
                                            <div className="px-4 py-6 rounded-xl bg-white/[0.02] border-2 border-dashed border-white/10 text-center">
                                                <p className="text-gray-500 text-sm">Upload signature image (PNG, max 500KB)</p>
                                                <input type="file" accept="image/png"
                                                    className="mt-2 text-xs text-gray-400 file:mr-3 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:bg-white/10 file:text-white file:text-xs file:cursor-pointer" />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* VENDOR: Company Name, Tax ID, Bank Details */}
                            {profile?.role === 'vendor' && (
                                <>
                                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Building2 size={20} className="text-green-400" /> Company & Banking</h3>
                                    <form onSubmit={handleSaveProfile} className="space-y-5">
                                        <div className="grid grid-cols-2 gap-5">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><Building2 size={12} className="inline mr-1" /> Company Name</label>
                                                <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Your Company Ltd."
                                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-gray-600 outline-none focus:border-blue-500" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><FileText size={12} className="inline mr-1" /> Tax ID / NTN</label>
                                                <input type="text" value={taxId} onChange={(e) => setTaxId(e.target.value)} placeholder="e.g. 1234567-8"
                                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-gray-600 outline-none focus:border-blue-500" />
                                            </div>
                                        </div>
                                        <div className="border-t border-white/10 pt-5">
                                            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2"><CreditCard size={14} /> Banking Details</p>
                                            <div className="grid grid-cols-2 gap-5">
                                                <div>
                                                    <label className="block text-xs text-gray-500 mb-2">Bank Name</label>
                                                    <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. HBL, MCB"
                                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-gray-600 outline-none focus:border-blue-500" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs text-gray-500 mb-2">Account Number</label>
                                                    <input type="text" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} placeholder="Account number"
                                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-gray-600 outline-none focus:border-blue-500" />
                                                </div>
                                                <div className="col-span-2">
                                                    <label className="block text-xs text-gray-500 mb-2"><Globe size={12} className="inline mr-1" /> IBAN</label>
                                                    <input type="text" value={iban} onChange={(e) => setIban(e.target.value)} placeholder="PK00XXXX0000000000000000"
                                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-gray-600 outline-none focus:border-blue-500 font-mono" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-3 pt-4 border-t border-white/10">
                                            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                                                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {saving ? 'Saving...' : 'Save Company Info'}
                                            </button>
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>
                    )}
                </div>            </div>
        </div>    );
}
