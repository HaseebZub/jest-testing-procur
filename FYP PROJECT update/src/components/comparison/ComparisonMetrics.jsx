import React, { useState } from 'react';

// ── Weighted composite score (same formula as back-end) ──────────────────────
// All inputs normalised to 0–100 so the score is always in 0–100 range
function compositeScore(d) {
    const priceScore  = Math.max(0, Math.min(100, 100 - ((d.price - 100) / 2)));   // lower price → higher score
    const riskScore   = Math.max(0, Math.min(100, 100 - d.risk));                   // lower risk  → higher score
    const delivScore  = Math.max(0, Math.min(100, 100 - (d.delivery - 1) * 5));    // lower days  → higher score
    return (
        priceScore              * 0.20 +
        riskScore               * 0.20 +
        (d.onTime      ?? 0)    * 0.25 +
        (d.quality     ?? 0)    * 0.20 +
        (d.contractCompliance ?? 0) * 0.15
    );
}

const MEDAL = ['\uD83E\uDD47', '\uD83E\uDD48', '\uD83E\uDD49'];
const CRITERIA = [
    { key: 'onTime',            label: 'On-Time %',    best: 'max',  format: v => `${v}%`,          weight: '25%' },
    { key: 'quality',           label: 'Quality',      best: 'max',  format: v => `${v}/100`,       weight: '20%' },
    { key: 'risk',              label: 'Risk',         best: 'min',  format: v => v,                weight: '20%' },
    { key: 'price',             label: 'Price Index',  best: 'min',  format: v => v,                weight: '20%' },
    { key: 'contractCompliance',label: 'Compliance',   best: 'max',  format: v => `${v}%`,          weight: '15%' },
];

const ComparisonMetrics = ({ vendors, data }) => {
    const [sortKey, setSortKey] = useState('score');
    const [sortDir, setSortDir] = useState('desc');

    if (!vendors || vendors.length === 0) return null;

    // Build row objects
    const rows = vendors.map((vendor, i) => {
        const d = data[vendor] || {};
        return { vendor, score: compositeScore(d), ...d };
    });

    // Sort
    const sorted = [...rows].sort((a, b) => {
        const av = a[sortKey] ?? 0;
        const bv = b[sortKey] ?? 0;
        return sortDir === 'desc' ? bv - av : av - bv;
    });

    // Score range for bar normalisation
    const scores = sorted.map(r => r.score);
    const maxScore = Math.max(...scores, 1);

    // Per-criterion range for bar normalisation
    const critRanges = {};
    CRITERIA.forEach(c => {
        const vals = rows.map(r => r[c.key] ?? 0);
        critRanges[c.key] = { min: Math.min(...vals), max: Math.max(...vals, 0.001) };
    });

    const toggleSort = (key) => {
        if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
        else { setSortKey(key); setSortDir(key === 'risk' || key === 'price' ? 'asc' : 'desc'); }
    };

    const arrow = (key) => {
        if (sortKey !== key) return <span style={{ opacity: 0.25 }}>↕</span>;
        return sortDir === 'desc' ? '↓' : '↑';
    };

    return (
        <div className="glass-card flex flex-col" style={{ minHeight: 340 }}>
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-white">Weighted Ranking Board</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Score = 25% On-Time &bull; 20% Quality &bull; 20% Risk &bull; 20% Price &bull; 15% Compliance
                    </p>
                </div>
                <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/25">
                    {vendors.length} vendors
                </span>
            </div>

            {/* Scrollable table */}
            <div style={{ overflowY: 'auto', maxHeight: 420 }} className="custom-scrollbar">
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                    <colgroup>
                        <col style={{ width: 32 }} />
                        <col style={{ width: '22%' }} />
                        <col style={{ width: '20%' }} />
                        {CRITERIA.map(c => <col key={c.key} style={{ width: `${Math.floor(58 / CRITERIA.length)}%` }} />)}
                    </colgroup>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.04)', position: 'sticky', top: 0, zIndex: 1 }}>
                            <th style={{ padding: '10px 6px', textAlign: 'center', fontSize: 11, color: '#6b7280', fontWeight: 700 }}>#</th>
                            <th
                                onClick={() => toggleSort('vendor')}
                                style={{ padding: '10px 8px', textAlign: 'left', fontSize: 11, color: '#6b7280', fontWeight: 700, cursor: 'pointer', userSelect: 'none' }}
                            >
                                VENDOR {arrow('vendor')}
                            </th>
                            <th
                                onClick={() => toggleSort('score')}
                                style={{ padding: '10px 8px', textAlign: 'left', fontSize: 11, color: '#3b82f6', fontWeight: 700, cursor: 'pointer', userSelect: 'none' }}
                            >
                                SCORE {arrow('score')}
                            </th>
                            {CRITERIA.map(c => (
                                <th
                                    key={c.key}
                                    onClick={() => toggleSort(c.key)}
                                    style={{ padding: '10px 6px', textAlign: 'center', fontSize: 10, color: '#6b7280', fontWeight: 700, cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
                                >
                                    {c.label} {arrow(c.key)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((row, idx) => {
                            const barPct = (row.score / maxScore) * 100;
                            const isTop  = idx === 0;
                            return (
                                <tr
                                    key={row.vendor}
                                    style={{
                                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                                        background: isTop ? 'rgba(251,191,36,0.05)' : 'transparent',
                                        transition: 'background 0.15s',
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = isTop ? 'rgba(251,191,36,0.09)' : 'rgba(255,255,255,0.03)'}
                                    onMouseLeave={e => e.currentTarget.style.background = isTop ? 'rgba(251,191,36,0.05)' : 'transparent'}
                                >
                                    {/* Rank */}
                                    <td style={{ padding: '10px 6px', textAlign: 'center', fontSize: 14 }}>
                                        {idx < 3 ? MEDAL[idx] : <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 700 }}>{idx + 1}</span>}
                                    </td>

                                    {/* Vendor name */}
                                    <td style={{ padding: '10px 8px' }}>
                                        <span style={{
                                            fontSize: 12, fontWeight: 700,
                                            color: isTop ? '#fbbf24' : '#e2e8f0',
                                            display: 'block', overflow: 'hidden',
                                            textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                        }}>{row.vendor}</span>
                                    </td>

                                    {/* Composite score bar */}
                                    <td style={{ padding: '10px 8px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                            <span style={{ fontSize: 12, fontWeight: 800, color: isTop ? '#fbbf24' : '#fff' }}>
                                                {row.score.toFixed(1)}
                                            </span>
                                            <div style={{ height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                                                <div style={{
                                                    height: '100%', width: `${barPct}%`, borderRadius: 3,
                                                    background: isTop
                                                        ? 'linear-gradient(90deg,#f59e0b,#fbbf24)'
                                                        : idx === 1
                                                            ? 'linear-gradient(90deg,#9ca3af,#d1d5db)'
                                                            : idx === 2
                                                                ? 'linear-gradient(90deg,#b45309,#d97706)'
                                                                : 'linear-gradient(90deg,#2563eb,#3b82f6)',
                                                    transition: 'width 0.4s ease',
                                                }} />
                                            </div>
                                        </div>
                                    </td>

                                    {/* Per-criterion cells */}
                                    {CRITERIA.map(c => {
                                        const val = row[c.key] ?? 0;
                                        const range = critRanges[c.key];
                                        const pct = range.max === range.min ? 100
                                            : c.best === 'max'
                                                ? ((val - range.min) / (range.max - range.min)) * 100
                                                : ((range.max - val) / (range.max - range.min)) * 100;
                                        const isColBest = c.best === 'max'
                                            ? val === range.max
                                            : val === range.min;
                                        return (
                                            <td key={c.key} style={{ padding: '10px 6px', textAlign: 'center' }}>
                                                <span style={{
                                                    fontSize: 11, fontWeight: 600,
                                                    color: isColBest ? '#34d399' : '#9ca3af',
                                                    display: 'block', marginBottom: 3,
                                                }}>
                                                    {c.format(val)}
                                                </span>
                                                <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.07)', overflow: 'hidden', margin: '0 4px' }}>
                                                    <div style={{
                                                        height: '100%',
                                                        width: `${pct}%`,
                                                        background: isColBest ? '#34d399' : 'rgba(99,102,241,0.6)',
                                                        borderRadius: 2,
                                                        transition: 'width 0.4s ease',
                                                    }} />
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ComparisonMetrics;

