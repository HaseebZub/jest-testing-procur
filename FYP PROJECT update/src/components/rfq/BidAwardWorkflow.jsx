import React from 'react';
import { Award, TrendingUp, DollarSign, Calendar, CheckCircle } from 'lucide-react';

export default function BidAwardWorkflow({ bids, rfqData, onAward, onReject }) {
    const [selectedBid, setSelectedBid] = React.useState(null);
    const [justification, setJustification] = React.useState('');
    const [isAwarding, setIsAwarding] = React.useState(false);

    // Calculate scores for each bid
    const scoreBid = (bid) => {
        const priceScore = (1 - (bid.price / Math.max(...bids.map(b => b.price)))) * 100;
        const deliveryScore = (1 - (bid.deliveryDays / Math.max(...bids.map(b => b.deliveryDays)))) * 100;
        const qualityScore = bid.qualityRating || 80;

        return Math.round((priceScore * 0.5 + deliveryScore * 0.3 + qualityScore * 0.2));
    };

    const rankedBids = [...bids]
        .map(bid => ({ ...bid, score: scoreBid(bid) }))
        .sort((a, b) => b.score - a.score);

    const handleAward = async () => {
        if (!selectedBid || !justification.trim()) {
            alert('Please select a bid and provide justification');
            return;
        }

        setIsAwarding(true);
        try {
            await onAward({
                bidId: selectedBid.id,
                vendorId: selectedBid.vendorId,
                rfqId: rfqData.id,
                awardedAmount: selectedBid.price,
                justification: justification.trim(),
                timestamp: new Date().toISOString()
            });
            alert('Contract awarded successfully!');
        } catch (error) {
            console.error('Award failed:', error);
            alert('Failed to award contract. Please try again.');
        } finally {
            setIsAwarding(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-white mb-2">Bid Evaluation & Award</h2>
                <p className="text-gray-400">Review and award the best proposal</p>
            </div>

            {/* Comparison Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Rank</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Vendor</th>
                                <th className="text-right p-4 text-gray-400 font-medium text-sm">Price</th>
                                <th className="text-right p-4 text-gray-400 font-medium text-sm">Delivery</th>
                                <th className="text-right p-4 text-gray-400 font-medium text-sm">Score</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rankedBids.map((bid, index) => (
                                <tr
                                    key={bid.id}
                                    className={`border-b border-white/5 transition-all ${selectedBid?.id === bid.id
                                            ? 'bg-blue-500/20 border-blue-500/50'
                                            : 'hover:bg-white/5'
                                        }`}
                                >
                                    <td className="p-4">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${index === 0 ? 'bg-yellow-500/20 text-yellow-300' :
                                                index === 1 ? 'bg-gray-400/20 text-gray-300' :
                                                    index === 2 ? 'bg-orange-500/20 text-orange-300' :
                                                        'bg-white/10 text-gray-400'
                                            }`}>
                                            {index + 1}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="text-white font-medium">{bid.vendorName}</div>
                                        <div className="text-xs text-gray-400">ID: {bid.vendorId}</div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="text-white font-mono font-bold">
                                            ${bid.price?.toLocaleString()}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-1 text-white">
                                            <Calendar size={14} className="text-gray-400" />
                                            {bid.deliveryDays} days
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <div className="w-16 h-2 bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${bid.score >= 80 ? 'bg-green-500' :
                                                            bid.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                                        }`}
                                                    style={{ width: `${bid.score}%` }}
                                                />
                                            </div>
                                            <span className="text-white font-bold w-8">{bid.score}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <button
                                            onClick={() => setSelectedBid(bid)}
                                            className={`px-4 py-2 rounded-lg font-medium transition-all ${selectedBid?.id === bid.id
                                                    ? 'bg-blue-500 text-white'
                                                    : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
                                                }`}
                                        >
                                            {selectedBid?.id === bid.id ? 'Selected' : 'Select'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Award Section */}
            {selectedBid && (
                <div className="glass-card p-6 space-y-4">
                    <div className="flex items-center gap-3 mb-4">
                        <Award className="text-yellow-400" size={24} />
                        <h3 className="text-xl font-bold text-white">Award Contract</h3>
                    </div>

                    {/* Selected Bid Details */}
                    <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                        <div className="grid grid-cols-4 gap-4">
                            <div>
                                <div className="text-sm text-gray-400 mb-1">Vendor</div>
                                <div className="text-white font-semibold">{selectedBid.vendorName}</div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-400 mb-1">Bid Amount</div>
                                <div className="text-white font-semibold">${selectedBid.price?.toLocaleString()}</div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-400 mb-1">Delivery</div>
                                <div className="text-white font-semibold">{selectedBid.deliveryDays} days</div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-400 mb-1">Score</div>
                                <div className="text-white font-semibold">{selectedBid.score}/100</div>
                            </div>
                        </div>
                    </div>

                    {/* Award Justification */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">
                            Award Justification <span className="text-red-400">*</span>
                        </label>
                        <textarea
                            value={justification}
                            onChange={(e) => setJustification(e.target.value)}
                            placeholder="Provide reasons for selecting this bid (e.g., best value, quality record, delivery timeline)..."
                            rows={4}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-blue-500/50 resize-none"
                        />
                        <p className="text-xs text-gray-500">{justification.length}/500 characters</p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                        <button
                            onClick={() => setSelectedBid(null)}
                            className="btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleAward}
                            disabled={!justification.trim() || isAwarding}
                            className="btn-primary flex items-center gap-2"
                        >
                            {isAwarding ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={16} />
                                    Award Contract
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* Recommendations */}
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                <div className="flex items-start gap-3">
                    <TrendingUp className="text-green-400 flex-shrink-0 mt-1" size={20} />
                    <div>
                        <p className="text-green-300 font-medium mb-1">AI Recommendation</p>
                        <p className="text-sm text-gray-300">
                            {rankedBids[0]?.vendorName} offers the best overall value with a score of {rankedBids[0]?.score}/100.
                            This bid balances competitive pricing with reliable delivery timeline.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
