// Results View Component for Invoice Matching
// This file contains the UI for displaying comparison results from Gemini AI

import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, FileText } from 'lucide-react';

export default function ResultsView({ comparison, onApprove, onFlag }) {
    if (!comparison) return null;

    const { comparison: compResult, invoice_a, invoice_b, ai_recommendation } = comparison;
    const recommendation = ai_recommendation; // Backend sends as ai_recommendation

    return (
        <div>
            {/* Match Score Card */}
            <div style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                borderRadius: '16px',
                padding: '32px',
                textAlign: 'center',
                marginBottom: '24px'
            }}>
                <h2 style={{ fontSize: '48px', fontWeight: '800', margin: 0 }}>
                    {compResult.match_score}%
                </h2>
                <p style={{ fontSize: '18px', opacity: 0.9, marginTop: '8px' }}>
                    Overall Match Score
                </p>
            </div>

            {/* Invoice Details */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '16px',
                marginBottom: '24px'
            }}>
                <InvoiceCard title="Invoice A" invoice={invoice_a} />
                <InvoiceCard title="Invoice B" invoice={invoice_b} />
            </div>

            {/* Matching Fields */}
            {Object.keys(compResult.matching_fields).length > 0 && (
                <Section title="✅ Matching Fields" color="#10b981">
                    {Object.entries(compResult.matching_fields).map(([field, data]) => (
                        <FieldRow key={field} type="match">
                            <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>
                                {field.replace(/_/g, ' ')}:
                            </span>
                            <span>{data.value || `${data.valueA}`}</span>
                            {data.similarity && (
                                <span style={{
                                    padding: '2px 8px',
                                    background: 'rgba(16, 185, 129, 0.2)',
                                    borderRadius: '12px',
                                    fontSize: '12px',
                                    color: '#10b981'
                                }}>
                                    {data.similarity}% match
                                </span>
                            )}
                        </FieldRow>
                    ))}
                </Section>
            )}

            {/* Conflicting Fields */}
            {Object.keys(compResult.conflicting_fields).length > 0 && (
                <Section title="⚠️ Conflicting Fields" color="#f59e0b">
                    {Object.entries(compResult.conflicting_fields).map(([field, data]) => (
                        <FieldRow key={field} type="conflict">
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: '600', marginBottom: '8px', textTransform: 'capitalize' }}>
                                    {field.replace(/_/g, ' ')}
                                </div>
                                <div style={{ display: 'flex', gap: '16px', fontSize: '14px' }}>
                                    <div>
                                        <span style={{ color: '#9ca3af' }}>Invoice A: </span>
                                        <span style={{ fontWeight: '600' }}>{data.invoiceA}</span>
                                    </div>
                                    <div>
                                        <span style={{ color: '#9ca3af' }}>Invoice B: </span>
                                        <span style={{ fontWeight: '600' }}>{data.invoiceB}</span>
                                    </div>
                                </div>
                            </div>
                            {data.percentDiff && (
                                <span style={{
                                    padding: '4px 12px',
                                    background: 'rgba(245, 158, 11, 0.2)',
                                    borderRadius: '12px',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    color: '#f59e0b'
                                }}>
                                    {data.percentDiff} diff
                                </span>
                            )}
                        </FieldRow>
                    ))}
                </Section>
            )}

            {/* Missing Fields */}
            {(compResult.missing_fields.missing_in_A.length > 0 ||
                compResult.missing_fields.missing_in_B.length > 0) && (
                    <Section title="❌ Missing Fields" color="#ef4444">
                        {compResult.missing_fields.missing_in_A.length > 0 && (
                            <div style={{ marginBottom: '16px' }}>
                                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#9ca3af' }}>
                                    Missing in Invoice A:
                                </h4>
                                {compResult.missing_fields.missing_in_A.map((item, idx) => (
                                    <FieldRow key={idx} type="missing">
                                        <span style={{ textTransform: 'capitalize' }}>
                                            {item.field.replace(/_/g, ' ')}:
                                        </span>
                                        <span style={{ color: '#9ca3af' }}>{item.value}</span>
                                    </FieldRow>
                                ))}
                            </div>
                        )}
                        {compResult.missing_fields.missing_in_B.length > 0 && (
                            <div>
                                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#9ca3af' }}>
                                    Missing in Invoice B:
                                </h4>
                                {compResult.missing_fields.missing_in_B.map((item, idx) => (
                                    <FieldRow key={idx} type="missing">
                                        <span style={{ textTransform: 'capitalize' }}>
                                            {item.field.replace(/_/g, ' ')}:
                                        </span>
                                        <span style={{ color: '#9ca3af' }}>{item.value}</span>
                                    </FieldRow>
                                ))}
                            </div>
                        )}
                    </Section>
                )}

            {/* Clause Comparison */}
            {compResult.clauses && (
                <Section title="📜 Clause Analysis" color="#8b5cf6">
                    {/* Matching Clauses */}
                    {compResult.clauses.matching_clauses?.length > 0 && (
                        <div style={{ marginBottom: '16px' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#10b981' }}>
                                ✅ Matching Clauses:
                            </h4>
                            {compResult.clauses.matching_clauses.map((clause, idx) => (
                                <div key={idx} style={{
                                    padding: '12px',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    border: '1px solid rgba(16, 185, 129, 0.2)',
                                    borderRadius: '8px',
                                    marginBottom: '8px',
                                    fontSize: '14px'
                                }}>
                                    {clause.clause}
                                    {clause.similarity && (
                                        <span style={{
                                            marginLeft: '8px',
                                            color: '#10b981',
                                            fontSize: '12px'
                                        }}>
                                            ({clause.similarity}% match)
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Conflicting Clauses */}
                    {compResult.clauses.conflicting_clauses?.length > 0 && (
                        <div style={{ marginBottom: '16px' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#f59e0b' }}>
                                ⚠️ Conflicting Clauses:
                            </h4>
                            {compResult.clauses.conflicting_clauses.map((clause, idx) => (
                                <div key={idx} style={{
                                    padding: '12px',
                                    background: 'rgba(245, 158, 11, 0.1)',
                                    border: '1px solid rgba(245, 158, 11, 0.2)',
                                    borderRadius: '8px',
                                    marginBottom: '8px',
                                    fontSize: '14px'
                                }}>
                                    <div style={{ marginBottom: '4px' }}>
                                        <span style={{ color: '#9ca3af' }}>Invoice A: </span>
                                        {clause.invoiceA}
                                    </div>
                                    <div>
                                        <span style={{ color: '#9ca3af' }}>Invoice B: </span>
                                        {clause.invoiceB}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Missing Clauses */}
                    {(compResult.clauses.missing_clauses_in_A?.length > 0 ||
                        compResult.clauses.missing_clauses_in_B?.length > 0) && (
                            <div>
                                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#ef4444' }}>
                                    ❌ Missing Clauses:
                                </h4>
                                {compResult.clauses.missing_clauses_in_A?.length > 0 && (
                                    <div style={{ marginBottom: '8px' }}>
                                        <span style={{ color: '#9ca3af', fontSize: '13px' }}>In Invoice A: </span>
                                        {compResult.clauses.missing_clauses_in_A.map((clause, idx) => (
                                            <div key={idx} style={{
                                                padding: '8px 12px',
                                                background: 'rgba(239, 68, 68, 0.1)',
                                                borderRadius: '6px',
                                                marginTop: '4px',
                                                fontSize: '13px'
                                            }}>
                                                {clause}
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {compResult.clauses.missing_clauses_in_B?.length > 0 && (
                                    <div>
                                        <span style={{ color: '#9ca3af', fontSize: '13px' }}>In Invoice B: </span>
                                        {compResult.clauses.missing_clauses_in_B.map((clause, idx) => (
                                            <div key={idx} style={{
                                                padding: '8px 12px',
                                                background: 'rgba(239, 68, 68, 0.1)',
                                                borderRadius: '6px',
                                                marginTop: '4px',
                                                fontSize: '13px'
                                            }}>
                                                {clause}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                </Section>
            )}

            {/* AI Recommendation */}
            {recommendation && (
                <div style={{
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '12px',
                    padding: '20px',
                    marginBottom: '24px'
                }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        🤖 AI Recommendation
                    </h3>
                    <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
                        <div style={{ marginBottom: '8px' }}>
                            <span style={{ color: '#9ca3af' }}>Action: </span>
                            <span style={{
                                fontWeight: '600',
                                color: recommendation.action === 'approve' ? '#10b981' :
                                    recommendation.action === 'reject' ? '#ef4444' : '#f59e0b'
                            }}>
                                {recommendation.action.toUpperCase()}
                            </span>
                        </div>
                        <div style={{ marginBottom: '8px' }}>
                            <span style={{ color: '#9ca3af' }}>Confidence: </span>
                            <span style={{ fontWeight: '600' }}>{recommendation.confidence}%</span>
                        </div>
                        <div>
                            <span style={{ color: '#9ca3af' }}>Reasoning: </span>
                            <span>{recommendation.reasoning}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '16px' }}>
                <button
                    onClick={onApprove}
                    style={{
                        flex: 1,
                        padding: '16px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '16px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                    }}
                >
                    <CheckCircle size={20} />
                    Approve Comparison
                </button>
                <button
                    onClick={onFlag}
                    style={{
                        flex: 1,
                        padding: '16px',
                        borderRadius: '12px',
                        background: 'rgba(245, 158, 11, 0.2)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        color: '#f59e0b',
                        fontSize: '16px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                    }}
                >
                    <AlertTriangle size={20} />
                    Flag for Review
                </button>
            </div>
        </div>
    );
}

// Helper Components
function InvoiceCard({ title, invoice }) {
    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            padding: '20px'
        }}>
            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#9ca3af', marginBottom: '12px' }}>
                {title}
            </h4>
            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
                <div><span style={{ color: '#9ca3af' }}>Number:</span> {invoice.invoice_number || 'N/A'}</div>
                <div><span style={{ color: '#9ca3af' }}>Vendor:</span> {invoice.vendor_name || 'N/A'}</div>
                <div><span style={{ color: '#9ca3af' }}>Amount:</span> {invoice.currency} {invoice.total_amount?.toLocaleString() || 'N/A'}</div>
                <div><span style={{ color: '#9ca3af' }}>Date:</span> {invoice.invoice_date || 'N/A'}</div>
            </div>
        </div>
    );
}

function Section({ title, color, children }) {
    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '16px'
        }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color }}>
                {title}
            </h3>
            {children}
        </div>
    );
}

function FieldRow({ type, children }) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '12px',
            background: type === 'match' ? 'rgba(16, 185, 129, 0.05)' :
                type === 'conflict' ? 'rgba(245, 158, 11, 0.05)' :
                    'rgba(239, 68, 68, 0.05)',
            borderRadius: '8px',
            marginBottom: '8px',
            fontSize: '14px'
        }}>
            {children}
        </div>
    );
}

// Stat Card Component
function StatCard({ title, value, color }) {
    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            padding: '20px'
        }}>
            <div style={{ fontSize: '32px', fontWeight: '800', color, marginBottom: '8px' }}>
                {value}
            </div>
            <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                {title}
            </div>
        </div>
    );
}

// Table Styles
const tableHeaderStyle = {
    padding: '12px 16px',
    textAlign: 'left',
    fontSize: '13px',
    fontWeight: '600',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
};

const tableCellStyle = {
    padding: '16px',
    fontSize: '14px',
    color: '#ffffff'
};

export { StatCard, tableHeaderStyle, tableCellStyle };
