import React, { useState } from 'react';
import {
    X, Building2, User, Package, CreditCard, Shield, Sparkles,
    Upload, CheckCircle, AlertCircle, Loader, ChevronRight, ChevronLeft
} from 'lucide-react';

const AddVendorDrawer = ({ isOpen, onClose, onVendorAdded }) => {
    const [currentTab, setCurrentTab] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showAIScoring, setShowAIScoring] = useState(false);
    const [aiScore, setAiScore] = useState(null);
    const [showSuccess, setShowSuccess] = useState(false);

    const [formData, setFormData] = useState({
        // Tab 1: Basic Info
        vendorName: '',
        legalName: '',
        category: '',
        registrationNo: '',
        taxId: '',
        country: '',
        website: '',

        // Tab 2: Contact Info
        contactName: '',
        email: '',
        phone: '',
        role: '',
        street: '',
        city: '',
        state: '',
        zipCode: '',

        // Tab 3: Products & Services
        categories: [],

        // Tab 4: Financial
        bankName: '',
        accountNumber: '',
        currency: 'USD',
        paymentTerms: 'Net 30',
        paymentMethod: '',

        // Tab 5: Compliance
        amlVerified: false,
        gdprCompliant: false,
        backgroundCheck: false,
        documents: []
    });

    const tabs = [
        { id: 0, name: 'Basic Info', icon: Building2 },
        { id: 1, name: 'Contact Info', icon: User },
        { id: 2, name: 'Products & Services', icon: Package },
        { id: 3, name: 'Financial & Payment', icon: CreditCard },
        { id: 4, name: 'Compliance & Risk', icon: Shield },
        { id: 5, name: 'AI Pre-Assessment', icon: Sparkles }
    ];

    const categories = [
        'Raw Materials', 'IT Equipment', 'Logistics', 'Software Services',
        'Office Supplies', 'Manufacturing', 'Consulting', 'Construction'
    ];

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleCategoryToggle = (category) => {
        setFormData(prev => ({
            ...prev,
            categories: prev.categories.includes(category)
                ? prev.categories.filter(c => c !== category)
                : [...prev.categories, category]
        }));
    };

    const generateAIScore = () => {
        setShowAIScoring(true);

        // Simulate AI scoring
        setTimeout(() => {
            const score = Math.floor(Math.random() * 30) + 70; // 70-100
            const reliability = Math.floor(Math.random() * 20) + 80; // 80-100

            setAiScore({
                riskScore: score,
                reliability: reliability,
                status: score >= 85 ? 'Approve' : score >= 70 ? 'Approve with Watch' : 'High Risk',
                benchmark: 'Above Industry Average'
            });
            setShowAIScoring(false);
        }, 2500);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);

        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setShowSuccess(true);

            // Call parent callback
            if (onVendorAdded) {
                onVendorAdded({
                    ...formData,
                    aiScore: aiScore?.riskScore || 0,
                    status: 'pending'
                });
            }

            // Auto close after success
            setTimeout(() => {
                handleClose();
            }, 2000);
        }, 1500);
    };

    const handleClose = () => {
        setCurrentTab(0);
        setFormData({
            vendorName: '', legalName: '', category: '', registrationNo: '', taxId: '',
            country: '', website: '', contactName: '', email: '', phone: '', role: '',
            street: '', city: '', state: '', zipCode: '', categories: [], bankName: '',
            accountNumber: '', currency: 'USD', paymentTerms: 'Net 30', paymentMethod: '',
            amlVerified: false, gdprCompliant: false, backgroundCheck: false, documents: []
        });
        setAiScore(null);
        setShowSuccess(false);
        onClose();
    };

    const canProceed = () => {
        switch (currentTab) {
            case 0:
                return formData.vendorName && formData.category;
            case 1:
                return formData.contactName && formData.email && formData.phone;
            case 2:
                return formData.categories.length > 0;
            case 3:
                return formData.bankName && formData.paymentTerms;
            case 4:
                return true;
            case 5:
                return aiScore !== null;
            default:
                return true;
        }
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
                onClick={handleClose}
            />

            {/* Drawer */}
            <div className="fixed right-0 top-0 h-full w-full md:w-[800px] lg:w-[900px] bg-[var(--glass-bg)] backdrop-blur-xl border-l border-[var(--border-color)] z-50 shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
                {/* Header */}
                <div className="sticky top-0 bg-[var(--glass-bg)] border-b border-[var(--border-color)] p-8 z-10 backdrop-blur-md">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">Add New Vendor</h2>
                            <p className="text-base text-[var(--text-secondary)] mt-1">
                                Complete vendor onboarding workflow
                            </p>
                        </div>
                        <button
                            onClick={handleClose}
                            className="p-3 rounded-xl hover:bg-[var(--hover-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all border border-transparent hover:border-[var(--border-color)]"
                        >
                            <X size={28} />
                        </button>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide py-2">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = currentTab === tab.id;
                            const isCompleted = currentTab > tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setCurrentTab(tab.id)}
                                    className={`flex items-center gap-3 px-5 py-3 rounded-xl whitespace-nowrap transition-all border ${isActive
                                        ? 'bg-blue-600/90 text-white shadow-lg shadow-blue-500/20 border-blue-500'
                                        : isCompleted
                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                            : 'bg-[var(--card-bg)] text-[var(--text-secondary)] border-transparent hover:bg-[var(--hover-bg)] hover:border-[var(--border-color)]'
                                        }`}
                                >
                                    {isCompleted ? (
                                        <CheckCircle size={18} />
                                    ) : (
                                        <Icon size={18} />
                                    )}
                                    <span className="text-sm font-semibold">{tab.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {/* Tab 0: Basic Info */}
                    {currentTab === 0 && (
                        <div className="space-y-6">
                            <div className="glass-card p-6">
                                <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">Company Information</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Vendor Name <span className="text-red-400">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.vendorName}
                                            onChange={(e) => handleInputChange('vendorName', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                            placeholder="Enter vendor name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Legal Company Name
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.legalName}
                                            onChange={(e) => handleInputChange('legalName', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                            placeholder="Legal registered name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Vendor Category <span className="text-red-400">*</span>
                                        </label>
                                        <select
                                            value={formData.category}
                                            onChange={(e) => handleInputChange('category', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                        >
                                            <option value="" className="bg-slate-900 text-white">Select category</option>
                                            {categories.map(cat => (
                                                <option key={cat} value={cat} className="bg-slate-900 text-white">{cat}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                Registration No
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.registrationNo}
                                                onChange={(e) => handleInputChange('registrationNo', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                                placeholder="REG-12345"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                Tax ID / NTN
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.taxId}
                                                onChange={(e) => handleInputChange('taxId', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                                placeholder="TAX-67890"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                Country
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.country}
                                                onChange={(e) => handleInputChange('country', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                                placeholder="United States"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                Website URL
                                            </label>
                                            <input
                                                type="url"
                                                value={formData.website}
                                                onChange={(e) => handleInputChange('website', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                                placeholder="https://example.com"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 1: Contact Info */}
                    {currentTab === 1 && (
                        <div className="space-y-8">
                            <div className="glass-card p-8">
                                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Primary Contact</h3>
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Contact Person Name <span className="text-red-400">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.contactName}
                                            onChange={(e) => handleInputChange('contactName', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                Email <span className="text-red-400">*</span>
                                            </label>
                                            <input
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => handleInputChange('email', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                Phone <span className="text-red-400">*</span>
                                            </label>
                                            <input
                                                type="tel"
                                                value={formData.phone}
                                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                                placeholder="+1 234 567 8900"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Role / Designation
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.role}
                                            onChange={(e) => handleInputChange('role', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                            placeholder="Sales Manager"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="glass-card p-8">
                                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Address</h3>
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Street Address
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.street}
                                            onChange={(e) => handleInputChange('street', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                            placeholder="123 Main Street"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                City
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.city}
                                                onChange={(e) => handleInputChange('city', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                                placeholder="New York"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                State
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.state}
                                                onChange={(e) => handleInputChange('state', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                                placeholder="NY"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Zip Code
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.zipCode}
                                            onChange={(e) => handleInputChange('zipCode', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                            placeholder="10001"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Products & Services */}
                    {currentTab === 2 && (
                        <div className="space-y-8">
                            <div className="glass-card p-8">
                                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4">Products & Services</h3>
                                <p className="text-base text-[var(--text-secondary)] mb-6">
                                    Select all categories that apply <span className="text-red-400">*</span>
                                </p>
                                <div className="grid grid-cols-2 gap-4">
                                    {categories.map((category) => (
                                        <button
                                            key={category}
                                            onClick={() => handleCategoryToggle(category)}
                                            className={`p-5 rounded-2xl border-2 transition-all text-left group ${formData.categories.includes(category)
                                                ? 'border-blue-500 bg-blue-500/10'
                                                : 'border-[var(--border-color)] bg-[var(--card-bg)] hover:border-blue-500/50 hover:bg-[var(--hover-bg)]'
                                                }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.categories.includes(category)
                                                    ? 'border-blue-500 bg-blue-500'
                                                    : 'border-[var(--border-color)] group-hover:border-blue-500/50'
                                                    }`}>
                                                    {formData.categories.includes(category) && (
                                                        <CheckCircle size={16} className="text-white" />
                                                    )}
                                                </div>
                                                <span className={`text-base font-semibold transition-colors ${formData.categories.includes(category)
                                                    ? 'text-blue-400'
                                                    : 'text-[var(--text-primary)]'
                                                    }`}>
                                                    {category}
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 3: Financial & Payment */}
                    {currentTab === 3 && (
                        <div className="space-y-8">
                            <div className="glass-card p-8">
                                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Banking Information</h3>
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Bank Name <span className="text-red-400">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankName}
                                            onChange={(e) => handleInputChange('bankName', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                            placeholder="Bank of America"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Account Number / IBAN
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.accountNumber}
                                            onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-blue-500 transition-all text-base"
                                            placeholder="1234567890"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                Currency
                                            </label>
                                            <select
                                                value={formData.currency}
                                                onChange={(e) => handleInputChange('currency', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500 transition-all text-base appearance-none cursor-pointer"
                                            >
                                                <option value="USD" className="bg-slate-900 text-white">USD</option>
                                                <option value="EUR" className="bg-slate-900 text-white">EUR</option>
                                                <option value="GBP" className="bg-slate-900 text-white">GBP</option>
                                                <option value="PKR" className="bg-slate-900 text-white">PKR</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                                Payment Terms <span className="text-red-400">*</span>
                                            </label>
                                            <select
                                                value={formData.paymentTerms}
                                                onChange={(e) => handleInputChange('paymentTerms', e.target.value)}
                                                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500 transition-all text-base appearance-none cursor-pointer"
                                            >
                                                <option value="Net 30" className="bg-slate-900 text-white">Net 30</option>
                                                <option value="Net 60" className="bg-slate-900 text-white">Net 60</option>
                                                <option value="Net 90" className="bg-slate-900 text-white">Net 90</option>
                                                <option value="Immediate" className="bg-slate-900 text-white">Immediate</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Preferred Payment Method
                                        </label>
                                        <select
                                            value={formData.paymentMethod}
                                            onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                                            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl py-4 px-5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500 transition-all text-base appearance-none cursor-pointer"
                                        >
                                            <option value="" className="bg-slate-900 text-white">Select method</option>
                                            <option value="Wire Transfer" className="bg-slate-900 text-white">Wire Transfer</option>
                                            <option value="ACH" className="bg-slate-900 text-white">ACH</option>
                                            <option value="Check" className="bg-slate-900 text-white">Check</option>
                                            <option value="Credit Card" className="bg-slate-900 text-white">Credit Card</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 4: Compliance & Risk */}
                    {currentTab === 4 && (
                        <div className="space-y-8">
                            <div className="glass-card p-8">
                                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Document Uploads</h3>
                                <div className="space-y-4">
                                    {['ISO Certificate', 'Compliance Docs', 'NDA', 'Insurance'].map((doc) => (
                                        <div key={doc} className="p-5 rounded-xl border-2 border-dashed border-[var(--border-color)] hover:border-blue-500/50 bg-[var(--input-bg)] transition-all cursor-pointer group">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-[var(--card-bg)] rounded-lg group-hover:bg-blue-500/10 transition-colors">
                                                        <Upload size={24} className="text-[var(--text-secondary)] group-hover:text-blue-400" />
                                                    </div>
                                                    <div>
                                                        <span className="block text-base font-medium text-[var(--text-primary)] mb-1">{doc}</span>
                                                        <span className="text-sm text-[var(--text-secondary)]">PDF, DOCX up to 10MB</span>
                                                    </div>
                                                </div>
                                                <button className="px-5 py-2.5 rounded-xl bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all text-sm font-semibold">
                                                    Upload File
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="glass-card p-8">
                                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Compliance Verification</h3>
                                <div className="space-y-4">
                                    {[
                                        { key: 'amlVerified', label: 'AML Verified' },
                                        { key: 'gdprCompliant', label: 'GDPR Compliant' },
                                        { key: 'backgroundCheck', label: 'Background Check Passed' }
                                    ].map((item) => (
                                        <label key={item.key} className="flex items-center gap-4 p-5 rounded-2xl bg-[var(--card-bg)] hover:bg-[var(--hover-bg)] border border-[var(--border-color)] hover:border-blue-500/30 cursor-pointer transition-all">
                                            <input
                                                type="checkbox"
                                                checked={formData[item.key]}
                                                onChange={(e) => handleInputChange(item.key, e.target.checked)}
                                                className="w-6 h-6 rounded border-2 border-[var(--border-color)] checked:bg-blue-500 checked:border-blue-500 transition-all cursor-pointer"
                                            />
                                            <span className="text-base font-medium text-[var(--text-primary)] flex-1">{item.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 5: AI Pre-Assessment */}
                    {currentTab === 5 && (
                        <div className="space-y-6">
                            {!aiScore && !showAIScoring && (
                                <div className="glass-card p-12 text-center border-2 border-dashed border-[var(--border-color)]">
                                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/10">
                                        <Sparkles size={40} className="text-blue-400" />
                                    </div>
                                    <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">AI Risk Pre-Assessment</h3>
                                    <p className="text-sm text-[var(--text-secondary)] mb-6">
                                        Generate an AI-powered risk assessment based on vendor information
                                    </p>
                                    <button
                                        onClick={generateAIScore}
                                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                                    >
                                        Generate AI Assessment
                                    </button>
                                </div>
                            )}

                            {showAIScoring && (
                                <div className="glass-card p-8 text-center">
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
                                        <Loader size={40} className="text-blue-400 animate-spin" />
                                    </div>
                                    <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Analyzing Vendor Data...</h3>
                                    <p className="text-sm text-[var(--text-secondary)]">
                                        AI is processing vendor information and generating risk score
                                    </p>
                                </div>
                            )}

                            {aiScore && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
                                    <div className="glass-card p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30">
                                        <div className="flex items-center gap-3 mb-6">
                                            <Sparkles size={24} className="text-blue-400" />
                                            <h3 className="text-xl font-bold text-[var(--text-primary)]">AI Assessment Complete</h3>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div className="p-4 rounded-xl bg-[var(--card-bg)]">
                                                <div className="text-sm text-[var(--text-secondary)] mb-1">Risk Score</div>
                                                <div className="text-3xl font-bold text-emerald-400">{aiScore.riskScore}/100</div>
                                            </div>
                                            <div className="p-4 rounded-xl bg-[var(--card-bg)]">
                                                <div className="text-sm text-[var(--text-secondary)] mb-1">Reliability</div>
                                                <div className="text-3xl font-bold text-blue-400">{aiScore.reliability}%</div>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--card-bg)]">
                                                <span className="text-sm text-[var(--text-secondary)]">Industry Benchmark</span>
                                                <span className="text-sm font-bold text-[var(--text-primary)]">{aiScore.benchmark}</span>
                                            </div>
                                            <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--card-bg)]">
                                                <span className="text-sm text-[var(--text-secondary)]">Suggested Status</span>
                                                <span className={`text-sm font-bold ${aiScore.status === 'Approve' ? 'text-emerald-400' :
                                                    aiScore.status === 'Approve with Watch' ? 'text-yellow-400' :
                                                        'text-red-400'
                                                    }`}>{aiScore.status}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="sticky bottom-0 bg-[var(--glass-bg)] border-t border-[var(--border-color)] p-8 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-4">
                        <button
                            onClick={() => setCurrentTab(Math.max(0, currentTab - 1))}
                            disabled={currentTab === 0}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--card-bg)] text-[var(--text-primary)] hover:bg-[var(--hover-bg)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            <ChevronLeft size={18} />
                            Previous
                        </button>

                        <div className="flex gap-3">
                            <button
                                onClick={handleClose}
                                className="px-4 py-2 rounded-xl bg-[var(--card-bg)] text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-all"
                            >
                                Cancel
                            </button>

                            {currentTab < 5 ? (
                                <button
                                    onClick={() => setCurrentTab(currentTab + 1)}
                                    disabled={!canProceed()}
                                    className="flex items-center gap-2 px-6 py-2 rounded-xl bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
                                >
                                    Next
                                    <ChevronRight size={18} />
                                </button>
                            ) : (
                                <button
                                    onClick={handleSubmit}
                                    disabled={!canProceed() || isSubmitting}
                                    className="flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 text-white hover:shadow-lg hover:shadow-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader size={18} className="animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle size={18} />
                                            Submit for Approval
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Success Toast */}
                {showSuccess && (
                    <div className="fixed top-6 right-6 z-50 animate-in slide-in-from-top duration-300">
                        <div className="glass-card p-4 bg-emerald-500/20 border-emerald-500/30 flex items-center gap-3 min-w-[300px]">
                            <CheckCircle size={24} className="text-emerald-400" />
                            <div>
                                <div className="font-bold text-white">Vendor Added Successfully!</div>
                                <div className="text-sm text-emerald-300">
                                    {formData.vendorName} • AI Score: {aiScore?.riskScore}/100
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default AddVendorDrawer;
