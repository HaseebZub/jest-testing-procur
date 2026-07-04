import React, { useState, useEffect, useRef } from 'react';
import { User, Lock, Upload, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../../src/context/authStore';
import { profileAPI } from '../../../src/services/vendorAPIService';

const PHONE_REGEX = /^(\+92|0)[0-9]{9,10}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

function Toast({ msg, type }) {
    if (!msg) return null;
    return (
        <div style={{
            position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
            background: type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
            border: `1px solid ${type === 'success' ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'}`,
            borderRadius: '10px', padding: '12px 18px', color: '#fff', fontSize: '13px',
            display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.4)'
        }}>
            {type === 'success' ? <CheckCircle size={14} style={{ color: '#10b981' }} /> : <AlertCircle size={14} style={{ color: '#ef4444' }} />}
            {msg}
        </div>
    );
}

function FormField({ label, value, onChange, type = 'text', required = false, error, placeholder, hint, showToggle }) {
    const [show, setShow] = useState(false);
    return (
        <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#9a9a9a', fontWeight: '600', marginBottom: '6px', textTransform: 'uppercase' }}>
                {label}{required && <span style={{ color: '#ef4444', marginLeft: '3px' }}>*</span>}
            </label>
            <div style={{ position: 'relative' }}>
                <input
                    type={showToggle ? (show ? 'text' : 'password') : type}
                    value={value} onChange={e => onChange(e.target.value)}
                    placeholder={placeholder}
                    required={required}
                    style={{
                        width: '100%', background: 'rgba(255,255,255,0.05)',
                        border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.12)'}`,
                        borderRadius: '8px', color: '#fff', fontSize: '13px',
                        padding: showToggle ? '9px 36px 9px 12px' : '9px 12px',
                        outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box'
                    }}
                />
                {showToggle && (
                    <button type="button" onClick={() => setShow(!show)} style={{
                        position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer', color: '#6a6a6a', display: 'flex'
                    }}>
                        {show ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                )}
            </div>
            {hint && !error && <div style={{ fontSize: '11px', color: '#6a6a6a', marginTop: '4px' }}>{hint}</div>}
            {error && <div style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}><AlertCircle size={10} />{error}</div>}
        </div>
    );
}

function PasswordStrength({ password }) {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[@$!%*?&]/.test(password)) score++;

    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['', '#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

    if (!password) return null;
    return (
        <div style={{ marginTop: '6px' }}>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                {[1, 2, 3, 4].map(i => (
                    <div key={i} style={{ flex: 1, height: '3px', borderRadius: '2px', background: i <= score ? colors[score] : 'rgba(255,255,255,0.1)', transition: 'all 0.3s' }} />
                ))}
            </div>
            <span style={{ fontSize: '11px', color: colors[score] }}>{labels[score]}</span>
        </div>
    );
}

export function ProfileModule() {
    const { user } = useAuthStore();
    const certRef = useRef(null);

    const [profile, setProfile] = useState({
        companyName: '', address: '', contactPerson: '',
        phone: '', email: '', bankDetails: '', taxNumber: ''
    });
    const [profileErrors, setProfileErrors] = useState({});
    const [profileSaving, setProfileSaving] = useState(false);

    const [passwords, setPasswords] = useState({ old: '', newPw: '', confirm: '' });
    const [pwErrors, setPwErrors] = useState({});
    const [pwSaving, setPwSaving] = useState(false);

    const [certFile, setCertFile] = useState(null);
    const [certTitle, setCertTitle] = useState('');
    const [certUploading, setCertUploading] = useState(false);

    const [toast, setToast] = useState({ msg: '', type: 'success' });

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast({ msg: '', type }), 4000);
    };

    // Load profile
    useEffect(() => {
        const load = async () => {
            try {
                const data = await profileAPI.getProfile();
                setProfile({
                    companyName: data.company_name || data.companyName || user?.companyName || '',
                    address: data.address || user?.address || '',
                    contactPerson: data.contact_person || data.contactPerson || user?.name || '',
                    phone: data.phone || user?.phone || '',
                    email: data.email || user?.email || '',
                    bankDetails: data.bank_details || data.bankDetails || user?.bankDetails || '',
                    taxNumber: data.tax_number || data.taxNumber || user?.taxNumber || ''
                });
            } catch {
                if (user) setProfile({
                    companyName: user.companyName || '', address: user.address || '',
                    contactPerson: user.name || '', phone: user.phone || '',
                    email: user.email || '', bankDetails: user.bankDetails || '',
                    taxNumber: user.taxNumber || ''
                });
            }
        };
        load();
    }, [user]);

    const validateProfile = () => {
        const errs = {};
        if (!profile.companyName.trim()) errs.companyName = 'Company name is required';
        if (!profile.email.trim()) errs.email = 'Email is required';
        else if (!EMAIL_REGEX.test(profile.email)) errs.email = 'Invalid email format';
        if (profile.phone && !PHONE_REGEX.test(profile.phone)) errs.phone = 'Format: +92XXXXXXXXXX or 03XXXXXXXXX';
        return errs;
    };

    const saveProfile = async (e) => {
        e.preventDefault();
        const errs = validateProfile();
        setProfileErrors(errs);
        if (Object.keys(errs).length > 0) return;
        setProfileSaving(true);
        try {
            await profileAPI.updateProfile(profile);
            showToast('Profile updated successfully!');
        } catch (err) {
            showToast(err.message || 'Failed to update profile.', 'error');
        } finally {
            setProfileSaving(false);
        }
    };

    const validatePassword = () => {
        const errs = {};
        if (!passwords.old) errs.old = 'Current password is required';
        if (!passwords.newPw) errs.newPw = 'New password is required';
        else if (!PASSWORD_REGEX.test(passwords.newPw)) errs.newPw = 'Min 8 chars, uppercase, number, and symbol required';
        if (passwords.newPw !== passwords.confirm) errs.confirm = 'Passwords do not match';
        return errs;
    };

    const changePassword = async (e) => {
        e.preventDefault();
        const errs = validatePassword();
        setPwErrors(errs);
        if (Object.keys(errs).length > 0) return;
        setPwSaving(true);
        try {
            await profileAPI.changePassword({ old_password: passwords.old, new_password: passwords.newPw });
            showToast('Password changed successfully!');
            setPasswords({ old: '', newPw: '', confirm: '' });
        } catch (err) {
            showToast(err.message || 'Failed to change password.', 'error');
        } finally {
            setPwSaving(false);
        }
    };

    const uploadCertification = async (e) => {
        e.preventDefault();
        if (!certFile) { showToast('Please select a file.', 'error'); return; }
        setCertUploading(true);
        const fd = new FormData();
        fd.append('file', certFile);
        fd.append('title', certTitle || certFile.name);
        try {
            await profileAPI.uploadCertification(fd);
            showToast('Certification uploaded successfully!');
            setCertFile(null); setCertTitle('');
        } catch (err) {
            showToast(err.message || 'Upload failed.', 'error');
        } finally {
            setCertUploading(false);
        }
    };

    const f = (key) => ({
        value: profile[key],
        onChange: (v) => { setProfile(p => ({ ...p, [key]: v })); setProfileErrors(e => ({ ...e, [key]: '' })); },
        error: profileErrors[key]
    });

    return (
        <div className="vendor-module">
            <Toast msg={toast.msg} type={toast.type} />

            <div className="vendor-module-header">
                <div className="vendor-module-title-section">
                    <User size={28} />
                    <div>
                        <h1 className="vendor-module-title">Profile Management</h1>
                        <p className="vendor-module-description">Update company info, change password, and upload certifications</p>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>

                {/* Company Info */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h2 style={{ color: '#fff', fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <User size={16} style={{ color: '#3b82f6' }} /> Company Information
                    </h2>
                    <form onSubmit={saveProfile}>
                        <FormField label="Company Name" required {...f('companyName')} />
                        <FormField label="Address" {...f('address')} />
                        <FormField label="Contact Person" {...f('contactPerson')} />
                        <FormField label="Phone" type="tel" placeholder="+92XXXXXXXXXX" hint="Format: +92XXXXXXXXXX" {...f('phone')} />
                        <FormField label="Email" required type="email" {...f('email')} />
                        <FormField label="Bank Details" hint="Account number / IBAN" {...f('bankDetails')} />
                        <FormField label="Tax Number (NTN)" {...f('taxNumber')} />
                        <button type="submit" disabled={profileSaving} style={{
                            width: '100%', padding: '10px', borderRadius: '8px', border: 'none', cursor: profileSaving ? 'not-allowed' : 'pointer',
                            background: 'linear-gradient(135deg,#3b82f6,#2563eb)', color: '#fff', fontWeight: '700', fontSize: '14px',
                            opacity: profileSaving ? 0.7 : 1
                        }}>
                            {profileSaving ? 'Saving…' : 'Update Profile'}
                        </button>
                    </form>
                </div>

                {/* Security */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h2 style={{ color: '#fff', fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Lock size={16} style={{ color: '#8b5cf6' }} /> Change Password
                    </h2>
                    <form onSubmit={changePassword}>
                        <FormField label="Current Password" showToggle value={passwords.old} onChange={v => { setPasswords(p => ({ ...p, old: v })); setPwErrors(e => ({ ...e, old: '' })); }} error={pwErrors.old} required />
                        <FormField label="New Password" showToggle
                            value={passwords.newPw} onChange={v => { setPasswords(p => ({ ...p, newPw: v })); setPwErrors(e => ({ ...e, newPw: '' })); }} error={pwErrors.newPw} required
                            hint="Min 8 chars, 1 uppercase, 1 number, 1 symbol"
                        />
                        {passwords.newPw && <PasswordStrength password={passwords.newPw} />}
                        <div style={{ margin: '12px 0' }} />
                        <FormField label="Confirm New Password" showToggle
                            value={passwords.confirm} onChange={v => { setPasswords(p => ({ ...p, confirm: v })); setPwErrors(e => ({ ...e, confirm: '' })); }} error={pwErrors.confirm} required
                        />
                        <button type="submit" disabled={pwSaving} style={{
                            width: '100%', padding: '10px', borderRadius: '8px', border: 'none', cursor: pwSaving ? 'not-allowed' : 'pointer',
                            background: 'linear-gradient(135deg,#8b5cf6,#6d28d9)', color: '#fff', fontWeight: '700', fontSize: '14px',
                            opacity: pwSaving ? 0.7 : 1
                        }}>
                            {pwSaving ? 'Changing…' : 'Change Password'}
                        </button>
                    </form>
                </div>

                {/* Certification Upload */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h2 style={{ color: '#fff', fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Upload size={16} style={{ color: '#10b981' }} /> Upload Certification
                    </h2>
                    <form onSubmit={uploadCertification}>
                        <FormField label="Certification Title" value={certTitle} onChange={setCertTitle} placeholder="e.g. ISO 9001:2015" />

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#9a9a9a', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' }}>
                                File (PDF / JPG / PNG, max 10MB)
                            </label>
                            <div
                                onClick={() => certRef.current?.click()}
                                style={{
                                    border: `2px dashed ${certFile ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.12)'}`,
                                    borderRadius: '10px', padding: '24px', textAlign: 'center', cursor: 'pointer',
                                    background: certFile ? 'rgba(16,185,129,0.05)' : 'rgba(255,255,255,0.02)',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Upload size={20} style={{ color: certFile ? '#10b981' : '#6a6a6a', margin: '0 auto 8px' }} />
                                <div style={{ fontSize: '13px', color: certFile ? '#34d399' : '#9a9a9a' }}>
                                    {certFile ? certFile.name : 'Click to select file'}
                                </div>
                                <div style={{ fontSize: '11px', color: '#6a6a6a', marginTop: '4px' }}>PDF, JPG, PNG up to 10MB</div>
                            </div>
                            <input ref={certRef} type="file" accept=".pdf,.jpg,.jpeg,.png" hidden
                                onChange={e => {
                                    const f = e.target.files[0];
                                    if (f && f.size > 10 * 1024 * 1024) { showToast('File too large (max 10MB)', 'error'); return; }
                                    setCertFile(f || null);
                                }}
                            />
                        </div>

                        <button type="submit" disabled={certUploading || !certFile} style={{
                            width: '100%', padding: '10px', borderRadius: '8px', border: 'none',
                            cursor: (certUploading || !certFile) ? 'not-allowed' : 'pointer',
                            background: 'linear-gradient(135deg,#10b981,#059669)', color: '#fff',
                            fontWeight: '700', fontSize: '14px', opacity: (certUploading || !certFile) ? 0.5 : 1
                        }}>
                            {certUploading ? 'Uploading…' : 'Upload Certification'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default ProfileModule;
