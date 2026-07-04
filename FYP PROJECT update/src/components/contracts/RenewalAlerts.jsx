import React from 'react';
import { Bell, Sparkles, Calendar, ThumbsUp, ThumbsDown } from 'lucide-react';

const RenewalAlerts = () => {
    const expiringContracts = [
        { id: 1, vendor: 'Alpha Logistics Pvt Ltd', daysLeft: 13, performance: 91, recommendation: 'renew', reason: 'Strong performance track record' },
        { id: 5, vendor: 'QuickShip Co', daysLeft: 28, performance: 85, recommendation: 'renew', reason: 'Competitive pricing and reliability' },
        { id: 3, vendor: 'GlobalParts Ltd', daysLeft: -11, performance: 68, recommendation: 'renegotiate', reason: 'Below-average performance, consider alternatives' },
    ];

    return (
        <div className="glass-card">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
                    <Bell size={20} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Renewal Alerts</h3>
                    <p className="text-sm text-gray-400">{expiringContracts.length} contracts require attention</p>
                </div>
            </div>

            <div className="space-y-4">
                {expiringContracts.map((contract) => (
                    <div
                        key={contract.id}
                        className={`p-4 rounded-xl border transition-all hover:bg-white/5 ${contract.daysLeft < 0 ? 'bg-red-500/5 border-red-500/20' : contract.daysLeft < 30 ? 'bg-amber-500/5 border-amber-500/20' : 'bg-white/5 border-white/10'}`}
                    >
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <h4 className="text-white font-bold text-sm">{contract.vendor}</h4>
                                <p className={`text-xs mt-1 flex items-center gap-1 ${contract.daysLeft < 0 ? 'text-red-400' : 'text-amber-400'}`}>
                                    <Calendar size={12} />
                                    {contract.daysLeft > 0 ? `Expires in ${contract.daysLeft} days` : `Expired ${Math.abs(contract.daysLeft)} days ago`}
                                </p>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs font-bold ${contract.performance >= 90 ? 'bg-emerald-500/10 text-emerald-400' : contract.performance >= 70 ? 'bg-blue-500/10 text-blue-400' : 'bg-red-500/10 text-red-400'}`}>
                                {contract.performance}% Performance
                            </span>
                        </div>

                        <div className="p-3 rounded-lg bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 mb-3">
                            <div className="flex items-start gap-2">
                                <Sparkles size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                                <div>
                                    <p className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">AI Recommendation: {contract.recommendation === 'renew' ? 'Renew' : 'Renegotiate'}</p>
                                    <p className="text-xs text-gray-300">{contract.reason}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            {contract.recommendation === 'renew' ? (
                                <>
                                    <button className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1">
                                        <ThumbsUp size={12} /> Renew
                                    </button>
                                    <button className="px-4 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 text-xs font-bold transition-colors">
                                        Review
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button className="flex-1 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1">
                                        <ThumbsDown size={12} /> Renegotiate
                                    </button>
                                    <button className="px-4 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 text-xs font-bold transition-colors">
                                        Terminate
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RenewalAlerts;
