import React, { useState } from 'react';
import {
    Shield, CheckCircle, XCircle, AlertTriangle, Building2,
    FileSignature, DollarSign, Star, AlertOctagon
} from 'lucide-react';

const policyChecks = {
    vendorSelection: [
        { id: 'blacklist', label: 'Vendor Blacklisted?', description: 'Check against vendor blacklist registry', icon: AlertOctagon },
        { id: 'riskScore', label: 'Risk Score Acceptable?', description: 'Vendor risk score must be below 80', icon: Star },
        { id: 'contractValid', label: 'Valid Contract Exists?', description: 'Active contract must be linked to vendor', icon: FileSignature },
        { id: 'compliance', label: 'Compliance Verified?', description: 'Vendor compliance documents up to date', icon: Shield },
    ],
    poCreation: [
        { id: 'budgetCheck', label: 'Budget Available?', description: 'Department has sufficient remaining budget', icon: DollarSign },
        { id: 'contractValid', label: 'Contract Valid?', description: 'Active contract exists with selected vendor', icon: FileSignature },
        { id: 'vendorNotBlacklisted', label: 'Vendor Not Blacklisted?', description: 'Vendor is in good standing', icon: Building2 },
        { id: 'riskScore', label: 'Risk Score Acceptable?', description: 'Vendor risk below threshold', icon: AlertTriangle },
        { id: 'duplicatePO', label: 'Duplicate PO Check?', description: 'No duplicate PO detected for same items/period', icon: CheckCircle },
    ],
    invoiceApproval: [
        { id: 'threeWayMatch', label: 'Three-Way Match Passed?', description: 'PO → Receipt → Invoice quantities & amounts match', icon: CheckCircle },
        { id: 'dupInvoice', label: 'Duplicate Invoice?', description: 'Invoice number not previously processed', icon: FileSignature },
        { id: 'budgetCheck', label: 'Budget Available?', description: 'Payment won\'t exceed budget ceiling', icon: DollarSign },
        { id: 'contractValid', label: 'Contract Still Active?', description: 'Vendor contract has not expired', icon: Shield },
        { id: 'slaCompliance', label: 'SLA Compliant?', description: 'No open unresolved SLA breach', icon: Star },
    ],
};

// Simulated check results
const mockResults = {
    vendorSelection: {
        blacklist: false,
        riskScore: true,
        contractValid: false,
        compliance: true,
    },
    poCreation: {
        budgetCheck: false,
        contractValid: true,
        vendorNotBlacklisted: true,
        riskScore: true,
        duplicatePO: true,
    },
    invoiceApproval: {
        threeWayMatch: true,
        dupInvoice: true,
        budgetCheck: false,
        contractValid: true,
        slaCompliance: false,
    },
};

const contextLabels = {
    vendorSelection: 'Vendor Selection',
    poCreation: 'PO Creation',
    invoiceApproval: 'Invoice Approval',
};

export default function PolicyEngine() {
    const [context, setContext] = useState('poCreation');
    const [isRunning, setIsRunning] = useState(false);
    const [ran, setRan] = useState(false);
    const [revealedCount, setRevealedCount] = useState(0);

    const checks = policyChecks[context];
    const results = mockResults[context];

    const runChecks = () => {
        setIsRunning(true);
        setRan(false);
        setRevealedCount(0);
        let count = 0;
        const interval = setInterval(() => {
            count++;
            setRevealedCount(count);
            if (count >= checks.length) {
                clearInterval(interval);
                setIsRunning(false);
                setRan(true);
            }
        }, 350);
    };

    const allPassed = ran && checks.every(c => results[c.id]);
    const hasFailures = ran && checks.some(c => !results[c.id]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-1">🛡 Policy Validation Engine</h1>
                <p className="text-gray-400 text-sm">Automated pre-submission compliance checks across all procurement stages</p>
            </div>

            {/* Context Selector */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400 mr-2">Check Context:</span>
                    {Object.entries(contextLabels).map(([key, label]) => (
                        <button key={key} onClick={() => { setContext(key); setRan(false); setRevealedCount(0); }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${context === key ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}>
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
                {/* Policy Check Panel */}
                <div className="col-span-8 glass-card p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-white font-semibold">Policy Checks — {contextLabels[context]}</h3>
                        <button
                            onClick={runChecks}
                            disabled={isRunning}
                            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl text-white font-bold text-sm transition-colors flex items-center gap-2"
                        >
                            <Shield size={14} />
                            {isRunning ? 'Running Checks...' : 'Run Policy Checks'}
                        </button>
                    </div>

                    <div className="space-y-4">
                        {checks.map((check, i) => {
                            const isRevealed = revealedCount > i || ran;
                            const passed = results[check.id];
                            const Icon = check.icon;

                            return (
                                <div key={check.id}
                                    className={`p-4 rounded-xl border transition-all duration-500 ${isRevealed
                                        ? passed
                                            ? 'border-green-500/30 bg-green-500/05'
                                            : 'border-red-500/30 bg-red-500/05'
                                        : 'border-white/10 bg-white/02'
                                        }`}
                                    style={{ background: isRevealed ? (passed ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)') : 'rgba(255,255,255,0.02)' }}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 rounded-full flex-shrink-0" style={{
                                            background: isRevealed ? (passed ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)') : 'rgba(255,255,255,0.08)'
                                        }}>
                                            <Icon size={16} style={{ color: isRevealed ? (passed ? '#22c55e' : '#ef4444') : '#9ca3af' }} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-white font-semibold text-sm">{check.label}</h4>
                                                {isRevealed && (
                                                    <div className="flex items-center gap-2">
                                                        {passed
                                                            ? <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-bold">
                                                                <CheckCircle size={12} /> PASSED
                                                            </span>
                                                            : <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-bold">
                                                                <XCircle size={12} /> FAILED
                                                            </span>
                                                        }
                                                    </div>
                                                )}
                                                {isRunning && revealedCount === i && (
                                                    <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                                                )}
                                            </div>
                                            <p className="text-gray-400 text-xs mt-1">{check.description}</p>
                                            {isRevealed && !passed && (
                                                <div className="mt-2 p-2 rounded-lg text-xs text-red-300 flex items-start gap-2" style={{ background: 'rgba(239,68,68,0.1)' }}>
                                                    <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" />
                                                    <span>This check failed. Submission will be blocked until resolved. Contact your administrator or take corrective action.</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Overall Result */}
                    {ran && (
                        <div className={`mt-6 p-5 rounded-xl border-2 flex items-center gap-4 ${allPassed ? 'border-green-500/40 bg-green-500/10' : 'border-red-500/40 bg-red-500/10'}`}>
                            {allPassed
                                ? <CheckCircle size={28} className="text-green-400 flex-shrink-0" />
                                : <XCircle size={28} className="text-red-400 flex-shrink-0" />
                            }
                            <div>
                                <div className={`text-lg font-bold ${allPassed ? 'text-green-400' : 'text-red-400'}`}>
                                    {allPassed ? '✓ All Checks Passed — Submission Allowed' : '✗ Policy Violations Detected — Submission Blocked'}
                                </div>
                                <p className="text-gray-400 text-sm mt-0.5">
                                    {allPassed
                                        ? 'All policy requirements satisfied. You may proceed to submit.'
                                        : `${checks.filter(c => !results[c.id]).length} check(s) failed. Resolve all issues before proceeding.`
                                    }
                                </p>
                            </div>
                            {!allPassed && (
                                <button className="ml-auto px-4 py-2 bg-orange-500/20 border border-orange-500/40 text-orange-400 rounded-lg text-sm font-medium hover:bg-orange-500/30 transition-colors">
                                    Request Override
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Info Panel */}
                <div className="col-span-4 space-y-4">
                    <div className="glass-card p-5">
                        <h4 className="text-white font-semibold mb-3">Policy Rules Summary</h4>
                        <div className="space-y-2 text-sm text-gray-300">
                            <p>Policy checks run automatically before any critical action is finalized.</p>
                            <p className="text-gray-400 text-xs mt-3">Checks enforced across:</p>
                            {['Vendor Selection', 'PO Creation', 'Invoice Approval', 'Contract Renewal'].map(item => (
                                <div key={item} className="flex items-center gap-2 text-xs text-gray-300">
                                    <CheckCircle size={10} className="text-blue-400" /> {item}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="glass-card p-5" style={{ borderLeft: '3px solid #f59e0b' }}>
                        <h4 className="text-yellow-400 font-semibold mb-2 text-sm">Override Policy</h4>
                        <p className="text-gray-400 text-xs">Failed checks can be manually overridden with Finance Director approval and documented justification.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
