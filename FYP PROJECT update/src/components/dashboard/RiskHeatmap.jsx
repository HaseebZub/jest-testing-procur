import React from 'react';

const RiskHeatmap = () => {
    // Mock Data for Risk Heatmap
    // x: Probability, y: Impact, value: Number of Vendors
    const data = [
        { id: 1, x: 'Low', y: 'Low', value: 12, color: 'bg-emerald-500/20 text-emerald-400' },
        { id: 2, x: 'Med', y: 'Low', value: 5, color: 'bg-emerald-500/40 text-emerald-300' },
        { id: 3, x: 'High', y: 'Low', value: 2, color: 'bg-yellow-500/40 text-yellow-300' },
        { id: 4, x: 'Low', y: 'Med', value: 8, color: 'bg-emerald-500/40 text-emerald-300' },
        { id: 5, x: 'Med', y: 'Med', value: 6, color: 'bg-yellow-500/40 text-yellow-300' },
        { id: 6, x: 'High', y: 'Med', value: 4, color: 'bg-orange-500/40 text-orange-300' },
        { id: 7, x: 'Low', y: 'High', value: 1, color: 'bg-yellow-500/40 text-yellow-300' },
        { id: 8, x: 'Med', y: 'High', value: 3, color: 'bg-orange-500/40 text-orange-300' },
        { id: 9, x: 'High', y: 'High', value: 2, color: 'bg-red-500/40 text-red-300' },
    ];

    return (
        <div className="glass-card h-full">
            <div className="widget-header">
                <h3 className="widget-title">Vendor Risk Heatmap</h3>
                <button className="btn-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="1" />
                        <circle cx="19" cy="12" r="1" />
                        <circle cx="5" cy="12" r="1" />
                    </svg>
                </button>
            </div>

            <div className="relative h-[250px] w-full flex flex-col justify-between p-2">
                {/* Y-Axis Label */}
                <div className="absolute -left-8 top-1/2 -translate-y-1/2 -rotate-90 text-xs text-gray-500 font-bold tracking-wider">
                    IMPACT
                </div>

                <div className="flex-1 grid grid-cols-3 gap-2 mb-2 ml-4">
                    {/* High Impact Row */}
                    {data.slice(6, 9).map((item) => (
                        <div key={item.id} className={`rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 cursor-pointer ${item.color}`}>
                            <span className="text-2xl font-bold">{item.value}</span>
                        </div>
                    ))}

                    {/* Medium Impact Row */}
                    {data.slice(3, 6).map((item) => (
                        <div key={item.id} className={`rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 cursor-pointer ${item.color}`}>
                            <span className="text-2xl font-bold">{item.value}</span>
                        </div>
                    ))}

                    {/* Low Impact Row */}
                    {data.slice(0, 3).map((item) => (
                        <div key={item.id} className={`rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 cursor-pointer ${item.color}`}>
                            <span className="text-2xl font-bold">{item.value}</span>
                        </div>
                    ))}
                </div>

                {/* X-Axis Labels */}
                <div className="grid grid-cols-3 ml-4 text-center text-xs text-gray-500 font-bold tracking-wider">
                    <div>LOW</div>
                    <div>MED</div>
                    <div>HIGH</div>
                </div>

                {/* X-Axis Main Label */}
                <div className="text-center text-xs text-gray-500 font-bold tracking-wider mt-2 ml-4">
                    PROBABILITY
                </div>
            </div>
        </div>
    );
};

export default RiskHeatmap;
