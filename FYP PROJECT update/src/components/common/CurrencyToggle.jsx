import React from 'react';
import { useCurrency } from '../../context/CurrencyContext';

/**
 * Compact currency toggle for the topbar.
 * Shows a pill-shaped switcher: PKR | USD
 */
export default function CurrencyToggle() {
    const { currency, setCurrency, CURRENCY_CONFIG } = useCurrency();

    const currencies = ['PKR', 'USD'];

    return (
        <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.06)',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '2px',
            gap: '2px',
        }}>
            {currencies.map((c) => {
                const isActive = currency === c;
                const cfg = CURRENCY_CONFIG[c];
                return (
                    <button
                        key={c}
                        onClick={() => setCurrency(c)}
                        title={`Switch to ${cfg?.name || c}`}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 10px',
                            borderRadius: '8px',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 700,
                            letterSpacing: '0.02em',
                            transition: 'all 0.2s ease',
                            background: isActive
                                ? 'rgba(255,255,255,0.15)'
                                : 'transparent',
                            color: isActive
                                ? '#fff'
                                : 'rgba(255,255,255,0.4)',
                            boxShadow: isActive
                                ? '0 1px 4px rgba(0,0,0,0.3)'
                                : 'none',
                        }}
                    >
                        <span style={{ fontSize: '13px' }}>{cfg?.symbol}</span>
                        {c}
                    </button>
                );
            })}
        </div>
    );
}
