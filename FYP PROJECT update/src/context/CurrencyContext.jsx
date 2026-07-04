import React, { createContext, useContext, useState, useCallback } from 'react';

const CURRENCY_CONFIG = {
    PKR: { symbol: '₨', code: 'PKR', locale: 'en-PK', name: 'Pakistani Rupee' },
    USD: { symbol: '$', code: 'USD', locale: 'en-US', name: 'US Dollar' },
    EUR: { symbol: '€', code: 'EUR', locale: 'en-DE', name: 'Euro' },
    GBP: { symbol: '£', code: 'GBP', locale: 'en-GB', name: 'British Pound' },
};

const DEFAULT_CURRENCY = 'PKR';
const DEFAULT_RATE = 280; // 1 USD = 280 PKR

const CurrencyContext = createContext(null);

/**
 * Global Currency Provider — wraps the entire app.
 * All monetary values from the backend are in USD (the DB stores amounts in USD).
 * Default display is PKR — USD amounts are multiplied by exchangeRate.
 * Toggling to USD shows the raw DB values with $ symbol.
 */
export function CurrencyProvider({ children }) {
    const [currency, setCurrencyState] = useState(() => {
        try { return localStorage.getItem('procuresense_currency') || DEFAULT_CURRENCY; }
        catch { return DEFAULT_CURRENCY; }
    });

    const [exchangeRate, setExchangeRateState] = useState(() => {
        try { return Number(localStorage.getItem('procuresense_exchange_rate')) || DEFAULT_RATE; }
        catch { return DEFAULT_RATE; }
    });

    const setCurrency = useCallback((c) => {
        setCurrencyState(c);
        try { localStorage.setItem('procuresense_currency', c); } catch {}
    }, []);

    const setExchangeRate = useCallback((r) => {
        const rate = Number(r) || DEFAULT_RATE;
        setExchangeRateState(rate);
        try { localStorage.setItem('procuresense_exchange_rate', String(rate)); } catch {}
    }, []);

    const toUSD = useCallback((value, sourceCurrency = 'USD') => {
        const v = Number(value) || 0;
        const src = String(sourceCurrency || 'USD').toUpperCase();
        if (src === 'USD') return v;
        if (src === 'PKR') return v / exchangeRate;
        if (src === 'EUR') return v / 0.92;
        if (src === 'GBP') return v / 0.79;
        return v;
    }, [exchangeRate]);

    /**
     * Convert a raw USD value (from the backend) to the active display currency.
     * @param {number} usdValue — raw value in USD (as stored in the DB)
     * @returns {number} converted value for display
     */
    const convert = useCallback((usdValue) => {
        const v = Number(usdValue) || 0;
        if (currency === 'USD') return v;
        // exchangeRate = how many PKR per 1 USD (e.g. 280)
        if (currency === 'PKR') return v * exchangeRate;
        // Approximate cross-rates via USD
        if (currency === 'EUR') return v * 0.92;
        if (currency === 'GBP') return v * 0.79;
        return v;
    }, [currency, exchangeRate]);

    const convertFrom = useCallback((value, sourceCurrency = 'USD') => {
        const usd = toUSD(value, sourceCurrency);
        return convert(usd);
    }, [toUSD, convert]);

    /**
     * Format a raw PKR value as a display string in the active currency.
     * @param {number} pkrValue
     * @param {{ compact?: boolean, decimals?: number }} opts
     * @returns {string}
     */
    const formatAmount = useCallback((pkrValue, opts = {}) => {
        const converted = convert(pkrValue);
        const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.PKR;
        const { compact = false, decimals } = opts;

        if (compact) {
            const abs = Math.abs(converted);
            if (abs >= 1_000_000_000) return `${cfg.symbol}${(converted / 1_000_000_000).toFixed(1)}B`;
            if (abs >= 1_000_000) return `${cfg.symbol}${(converted / 1_000_000).toFixed(1)}M`;
            if (abs >= 1_000) return `${cfg.symbol}${(converted / 1_000).toFixed(1)}K`;
            return `${cfg.symbol}${converted.toFixed(decimals ?? 0)}`;
        }

        const fractionDigits = decimals ?? (currency === 'PKR' ? 0 : 2);
        return `${cfg.symbol}${converted.toLocaleString(undefined, {
            minimumFractionDigits: fractionDigits,
            maximumFractionDigits: fractionDigits,
        })}`;
    }, [convert, currency]);

    const formatAmountFrom = useCallback((value, sourceCurrency = 'USD', opts = {}) => {
        const converted = convertFrom(value, sourceCurrency);
        const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.PKR;
        const { compact = false, decimals } = opts;

        if (compact) {
            const abs = Math.abs(converted);
            if (abs >= 1_000_000_000) return `${cfg.symbol}${(converted / 1_000_000_000).toFixed(1)}B`;
            if (abs >= 1_000_000) return `${cfg.symbol}${(converted / 1_000_000).toFixed(1)}M`;
            if (abs >= 1_000) return `${cfg.symbol}${(converted / 1_000).toFixed(1)}K`;
            return `${cfg.symbol}${converted.toFixed(decimals ?? 0)}`;
        }

        const fractionDigits = decimals ?? (currency === 'PKR' ? 0 : 2);
        return `${cfg.symbol}${converted.toLocaleString(undefined, {
            minimumFractionDigits: fractionDigits,
            maximumFractionDigits: fractionDigits,
        })}`;
    }, [convertFrom, currency]);

    /**
     * Returns just the symbol for the active currency.
     */
    const symbol = CURRENCY_CONFIG[currency]?.symbol || '₨';

    /**
     * Chart/Tooltip formatter — returns formatted string for recharts etc.
     */
    const chartFormatter = useCallback((value) => formatAmount(value), [formatAmount]);

    /**
     * Compact chart axis formatter (e.g. ₨50K, $12K)
     */
    const axisFormatter = useCallback((value) => formatAmount(value, { compact: true }), [formatAmount]);

    const value = {
        currency,
        setCurrency,
        exchangeRate,
        setExchangeRate,
        toUSD,
        convert,
        convertFrom,
        formatAmount,
        formatAmountFrom,
        symbol,
        chartFormatter,
        axisFormatter,
        CURRENCY_CONFIG,
    };

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    );
}

/**
 * Hook to use currency context in any component.
 */
export function useCurrency() {
    const ctx = useContext(CurrencyContext);
    if (!ctx) {
        // Fallback for components rendered outside CurrencyProvider (shouldn't happen)
        // Fallback: PKR default, multiply USD values by rate
        return {
            currency: DEFAULT_CURRENCY,
            setCurrency: () => {},
            exchangeRate: DEFAULT_RATE,
            setExchangeRate: () => {},
            toUSD: (v) => Number(v || 0),
            convert: (v) => Number(v || 0) * DEFAULT_RATE,
            convertFrom: (v, sourceCurrency = 'USD') => {
                const n = Number(v || 0);
                const src = String(sourceCurrency || 'USD').toUpperCase();
                if (src === 'USD') return n * DEFAULT_RATE;
                if (src === 'PKR') return n;
                if (src === 'EUR') return (n / 0.92) * DEFAULT_RATE;
                if (src === 'GBP') return (n / 0.79) * DEFAULT_RATE;
                return n * DEFAULT_RATE;
            },
            formatAmount: (v) => `₨${(Number(v || 0) * DEFAULT_RATE).toLocaleString()}`,
            formatAmountFrom: (v, sourceCurrency = 'USD') => {
                const n = Number(v || 0);
                const src = String(sourceCurrency || 'USD').toUpperCase();
                if (src === 'PKR') return `₨${n.toLocaleString()}`;
                if (src === 'EUR') return `₨${((n / 0.92) * DEFAULT_RATE).toLocaleString()}`;
                if (src === 'GBP') return `₨${((n / 0.79) * DEFAULT_RATE).toLocaleString()}`;
                return `₨${(n * DEFAULT_RATE).toLocaleString()}`;
            },
            symbol: '₨',
            chartFormatter: (v) => `₨${(Number(v || 0) * DEFAULT_RATE).toLocaleString()}`,
            axisFormatter: (v) => `₨${((Number(v || 0) * DEFAULT_RATE) / 1000).toFixed(0)}K`,
            CURRENCY_CONFIG,
        };
    }
    return ctx;
}

export default CurrencyContext;
