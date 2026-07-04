import React, { useState, useEffect } from 'react'
import {
    DollarSign, TrendingDown, TrendingUp, Lightbulb, Download, Target,
    Zap, Calendar, Package, Users, BarChart3, LineChart as LineChartIcon,
    RefreshCw, AlertCircle, CheckCircle, Award, Calculator, Sliders,
    FileText, Send, ChevronDown, ChevronUp, Info, TrendingUpIcon
} from 'lucide-react'
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
    PolarRadiusAxis, Radar, PieChart, Pie, Cell, Area, AreaChart
} from 'recharts'
import { useCurrency } from '../../../src/context/CurrencyContext'

export default function RateOptimization() {
    const { formatAmountFrom } = useCurrency()
    const [selectedVendor, setSelectedVendor] = useState(null)
    const [scenarioVolume, setScenarioVolume] = useState(300)
    const [scenarioVendorMix, setScenarioVendorMix] = useState({
        'Acme Corp': 40,
        'TechSupply': 30,
        'GlobalParts': 20,
        'QuickShip': 10
    })
    const [showScenarioTool, setShowScenarioTool] = useState(false)
    const [activeInsight, setActiveInsight] = useState(null)

    // Enhanced historical data (12 months)
    const historicalRates = [
        { month: 'Jan', currentVendor: 142, marketAvg: 139, forecast: null },
        { month: 'Feb', currentVendor: 145, marketAvg: 140, forecast: null },
        { month: 'Mar', currentVendor: 143, marketAvg: 138, forecast: null },
        { month: 'Apr', currentVendor: 147, marketAvg: 141, forecast: null },
        { month: 'May', currentVendor: 145, marketAvg: 138, forecast: null },
        { month: 'Jun', currentVendor: 148, marketAvg: 140, forecast: null },
        { month: 'Jul', currentVendor: 142, marketAvg: 139, forecast: null },
        { month: 'Aug', currentVendor: 150, marketAvg: 141, forecast: null },
        { month: 'Sep', currentVendor: 147, marketAvg: 140, forecast: null },
        { month: 'Oct', currentVendor: 145, marketAvg: 138, forecast: null },
        { month: 'Nov', currentVendor: 143, marketAvg: 137, forecast: null },
        { month: 'Dec', currentVendor: 145, marketAvg: 138, forecast: null },
        // Forecast
        { month: 'Jan+', currentVendor: null, marketAvg: null, forecast: 147 },
        { month: 'Feb+', currentVendor: null, marketAvg: null, forecast: 149 },
        { month: 'Mar+', currentVendor: null, marketAvg: null, forecast: 151 },
        { month: 'Apr+', currentVendor: null, marketAvg: null, forecast: 148 },
        { month: 'May+', currentVendor: null, marketAvg: null, forecast: 146 },
        { month: 'Jun+', currentVendor: null, marketAvg: null, forecast: 144 }
    ]

    // Enhanced vendor data with multi-factor scoring
    const vendorData = [
        {
            vendor: 'TechSupply Inc',
            rate: 118,
            market: 118,
            variance: 0,
            quality: 95,
            delivery: 92,
            reliability: 98,
            support: 90,
            totalScore: 93.8,
            volumeDiscounts: [
                { quantity: '100-299', discount: 0 },
                { quantity: '300-499', discount: 5 },
                { quantity: '500+', discount: 12 }
            ],
            contractExpiry: '2025-08-15',
            recommended: true
        },
        {
            vendor: 'QuickShip Co',
            rate: 121,
            market: 118,
            variance: 2.5,
            quality: 88,
            delivery: 95,
            reliability: 90,
            support: 85,
            totalScore: 89.5,
            volumeDiscounts: [
                { quantity: '100-299', discount: 0 },
                { quantity: '300-499', discount: 3 },
                { quantity: '500+', discount: 8 }
            ],
            contractExpiry: '2025-12-01',
            recommended: false
        },
        {
            vendor: 'Acme Corp',
            rate: 125,
            market: 118,
            variance: 5.9,
            quality: 90,
            delivery: 88,
            reliability: 85,
            support: 92,
            totalScore: 88.8,
            volumeDiscounts: [
                { quantity: '100-299', discount: 0 },
                { quantity: '300-499', discount: 4 },
                { quantity: '500+', discount: 10 }
            ],
            contractExpiry: '2025-02-28',
            recommended: false
        },
        {
            vendor: 'GlobalParts Ltd',
            rate: 132,
            market: 118,
            variance: 11.9,
            quality: 92,
            delivery: 80,
            reliability: 82,
            support: 88,
            totalScore: 85.5,
            volumeDiscounts: [
                { quantity: '100-299', discount: 0 },
                { quantity: '300-499', discount: 2 },
                { quantity: '500+', discount: 6 }
            ],
            contractExpiry: '2025-06-30',
            recommended: false
        }
    ]

    // AI-powered insights with priority and confidence
    const insights = [
        {
            id: 1,
            title: 'Primary Vendor Switch',
            description: 'Migrate 60% of orders from GlobalParts to TechSupply',
            impact: 'high',
            effort: 'medium',
            savings: 14200,
            savingsPercent: 9.8,
            confidence: 95,
            timeline: '2-3 months',
            risk: 'low',
            icon: Zap,
            actions: ['Request quotes', 'Quality assessment', 'Pilot transition']
        },
        {
            id: 2,
            title: 'Volume Consolidation',
            description: 'Increase order volumes to unlock tier-3 discounts',
            impact: 'high',
            effort: 'low',
            savings: 8500,
            savingsPercent: 5.9,
            confidence: 90,
            timeline: '1 month',
            risk: 'low',
            icon: Package,
            actions: ['Adjust order frequency', 'Warehouse capacity check']
        },
        {
            id: 3,
            title: 'Contract Renegotiation',
            description: 'Renegotiate Acme Corp contract before renewal',
            impact: 'medium',
            effort: 'medium',
            savings: 6800,
            savingsPercent: 4.7,
            confidence: 75,
            timeline: '1-2 months',
            risk: 'medium',
            icon: FileText,
            actions: ['Prepare benchmark data', 'Schedule meeting', 'Alternative quotes']
        },
        {
            id: 4,
            title: 'Seasonal Timing',
            description: 'Shift Q2 orders to Q1 for off-peak pricing',
            impact: 'low',
            effort: 'low',
            savings: 3200,
            savingsPercent: 2.2,
            confidence: 80,
            timeline: '2-4 weeks',
            risk: 'low',
            icon: Calendar,
            actions: ['Adjust procurement calendar', 'Confirm vendor capacity']
        },
        {
            id: 5,
            title: 'Multi-Vendor Strategy',
            description: 'Diversify spend across top 2 vendors for leverage',
            impact: 'medium',
            effort: 'high',
            savings: 5600,
            savingsPercent: 3.9,
            confidence: 70,
            timeline: '3-4 months',
            risk: 'medium',
            icon: Users,
            actions: ['Split order strategy', 'Dual onboarding', 'Risk mitigation plan']
        },
        {
            id: 6,
            title: 'Payment Terms Optimization',
            description: 'Negotiate early payment discounts (2% net 10 days)',
            impact: 'low',
            effort: 'low',
            savings: 2900,
            savingsPercent: 2.0,
            confidence: 85,
            timeline: '2-3 weeks',
            risk: 'low',
            icon: DollarSign,
            actions: ['Cash flow analysis', 'Propose terms', 'Update contracts']
        }
    ]

    // Spend distribution
    const spendDistribution = [
        { name: 'Acme Corp', value: 40, color: '#ffffff' },
        { name: 'TechSupply', value: 25, color: '#cccccc' },
        { name: 'GlobalParts', value: 25, color: '#999999' },
        { name: 'QuickShip', value: 10, color: '#666666' }
    ]

    // Calculate scenario costs
    const calculateScenarioCost = () => {
        const baseRate = 118 // TechSupply optimal rate
        const volumeDiscount = scenarioVolume >= 500 ? 12 : scenarioVolume >= 300 ? 5 : 0
        const effectiveRate = baseRate * (1 - volumeDiscount / 100)
        return (effectiveRate * scenarioVolume).toFixed(0)
    }

    const currentCost = 145000
    const optimizedCost = 128000
    const potentialSavings = currentCost - optimizedCost
    const savingsPercent = ((potentialSavings / currentCost) * 100).toFixed(1)
    const ytdSavings = 42300

    // Scroll reveal animation
    useEffect(() => {
        const cards = document.querySelectorAll('.glass-card')
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('reveal')
                    }
                })
            },
            { threshold: 0.1 }
        )

        cards.forEach((card) => observer.observe(card))
        return () => observer.disconnect()
    }, [])

    const getImpactColor = (impact) => {
        switch (impact) {
            case 'high': return 'text-green-400'
            case 'medium': return 'text-yellow-400'
            case 'low': return 'text-blue-400'
            default: return 'text-gray-400'
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">💰 Service Rate Optimization</h1>
                    <p className="text-gray-400 text-sm">AI-powered pricing intelligence and cost-saving recommendations</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-2">
                        <RefreshCw size={16} />
                        Refresh Data
                    </button>
                </div>
            </div>

            {/* Enhanced KPI Dashboard */}
            <div className="grid grid-cols-6 gap-4">
                <div className="glass-card reveal col-span-1 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <BarChart3 className="text-white/60" size={24} />
                        <TrendingUp className="text-red-400" size={16} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">${(currentCost / 1000).toFixed(0)}K</div>
                    <div className="text-sm text-gray-400">Current Cost</div>
                    <div className="text-xs text-gray-500 mt-1">Monthly</div>
                </div>
                <div className="glass-card reveal col-span-1 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <Lightbulb className="text-white/60" size={24} />
                        <TrendingDown className="text-green-400" size={16} />
                    </div>
                    <div className="text-3xl font-bold text-green-400 mb-1">${(potentialSavings / 1000).toFixed(0)}K</div>
                    <div className="text-sm text-gray-400">Potential Savings</div>
                    <div className="text-xs text-green-400 mt-1">↓ {savingsPercent}%</div>
                </div>
                <div className="glass-card reveal col-span-1 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <Target className="text-white/60" size={24} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">${(optimizedCost / 1000).toFixed(0)}K</div>
                    <div className="text-sm text-gray-400">Optimized Target</div>
                    <div className="text-xs text-gray-500 mt-1">Best case</div>
                </div>
                <div className="glass-card reveal col-span-1 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <DollarSign className="text-white/60" size={24} />
                        <CheckCircle className="text-green-400" size={16} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">${(ytdSavings / 1000).toFixed(0)}K</div>
                    <div className="text-sm text-gray-400">YTD Savings</div>
                    <div className="text-xs text-green-400 mt-1">+{((ytdSavings / currentCost / 12) * 100).toFixed(1)}%</div>
                </div>
                <div className="glass-card reveal col-span-1 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <Award className="text-white/60" size={24} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{((potentialSavings / currentCost) * 100).toFixed(0)}%</div>
                    <div className="text-sm text-gray-400">ROI Impact</div>
                    <div className="text-xs text-gray-500 mt-1">If optimized</div>
                </div>
                <div className="glass-card reveal col-span-1 hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <Zap className="text-white/60" size={24} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{insights.length}</div>
                    <div className="text-sm text-gray-400">Opportunities</div>
                    <div className="text-xs text-gray-500 mt-1">Active</div>
                </div>
            </div>

            {/* Historical Trends with Forecast */}
            <div className="glass-card reveal">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold text-lg">Rate Trends & 6-Month Forecast</h3>
                    <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-white rounded-full"></div>
                            <span className="text-gray-400">Current Vendor</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
                            <span className="text-gray-400">Market Average</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                            <span className="text-gray-400">Forecast</span>
                        </div>
                    </div>
                </div>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={historicalRates}>
                            <defs>
                                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" style={{ fontSize: '12px' }} />
                            <YAxis stroke="rgba(255,255,255,0.5)" style={{ fontSize: '12px' }} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(0,0,0,0.9)',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    borderRadius: '8px',
                                    color: '#fff'
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="forecast"
                                stroke="#60a5fa"
                                strokeWidth={2}
                                fill="url(#colorForecast)"
                                strokeDasharray="5 5"
                                animationDuration={1500}
                            />
                            <Line
                                type="monotone"
                                dataKey="currentVendor"
                                stroke="#ffffff"
                                strokeWidth={2}
                                dot={{ fill: '#ffffff', r: 3 }}
                                animationDuration={1500}
                            />
                            <Line
                                type="monotone"
                                dataKey="marketAvg"
                                stroke="#666666"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                dot={{ fill: '#666666', r: 3 }}
                                animationDuration={1500}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Vendor Comparison Matrix */}
            <div className="glass-card reveal">
                <h3 className="text-white font-semibold text-lg mb-4">Vendor Performance Matrix</h3>
                <div className="grid grid-cols-2 gap-4">
                    {vendorData.map((vendor, idx) => (
                        <div
                            key={idx}
                            className={`border rounded-xl p-5 transition-all cursor-pointer ${selectedVendor === vendor.vendor
                                    ? 'bg-white/10 border-white/30'
                                    : 'bg-white/5 border-white/15 hover:bg-white/8 hover:border-white/25'
                                } ${vendor.recommended ? 'ring-2 ring-green-500/50' : ''}`}
                            onClick={() => setSelectedVendor(selectedVendor === vendor.vendor ? null : vendor.vendor)}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h4 className="text-white font-semibold text-lg flex items-center gap-2">
                                        {vendor.vendor}
                                        {vendor.recommended && (
                                            <span className="px-2 py-0.5 bg-green-500/20 text-green-300 text-xs rounded-full">
                                                Recommended
                                            </span>
                                        )}
                                    </h4>
                                    <p className="text-sm text-gray-400 mt-1">Contract expires: {vendor.contractExpiry}</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-white">{formatAmountFrom(vendor.rate, 'USD')}</div>
                                    <div className={`text-xs ${vendor.variance > 5 ? 'text-red-400' : vendor.variance > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
                                        {vendor.variance > 0 ? '+' : ''}{vendor.variance}% vs market
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                {/* Radar Chart */}
                                <div className="h-40">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RadarChart data={[
                                            { factor: 'Price', value: 100 - vendor.variance, fullMark: 100 },
                                            { factor: 'Quality', value: vendor.quality, fullMark: 100 },
                                            { factor: 'Delivery', value: vendor.delivery, fullMark: 100 },
                                            { factor: 'Reliability', value: vendor.reliability, fullMark: 100 },
                                            { factor: 'Support', value: vendor.support, fullMark: 100 }
                                        ]}>
                                            <PolarGrid stroke="rgba(255,255,255,0.2)" />
                                            <PolarAngleAxis dataKey="factor" stroke="rgba(255,255,255,0.5)" style={{ fontSize: '10px' }} />
                                            <PolarRadiusAxis stroke="rgba(255,255,255,0.3)" style={{ fontSize: '10px' }} />
                                            <Radar dataKey="value" stroke="#ffffff" fill="#ffffff" fillOpacity={0.3} />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Score Breakdown */}
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-400">Overall Score</span>
                                        <span className="text-white font-bold">{vendor.totalScore}/100</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-400">Quality</span>
                                        <span className="text-white">{vendor.quality}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-400">Delivery</span>
                                        <span className="text-white">{vendor.delivery}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-400">Reliability</span>
                                        <span className="text-white">{vendor.reliability}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-400">Support</span>
                                        <span className="text-white">{vendor.support}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Volume Discounts */}
                            {selectedVendor === vendor.vendor && (
                                <div className="mt-4 pt-4 border-t border-white/15 animate-fadeIn">
                                    <h5 className="text-white text-sm font-semibold mb-2">Volume Discount Tiers</h5>
                                    <div className="space-y-2">
                                        {vendor.volumeDiscounts.map((tier, tidx) => (
                                            <div key={tidx} className="flex items-center justify-between text-sm">
                                                <span className="text-gray-400">{tier.quantity} units</span>
                                                <span className="text-green-400 font-medium">{tier.discount}% discount</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* AI-Powered Insights */}
            <div className="glass-card reveal">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                        <Lightbulb size={20} />
                        AI-Powered Cost Optimization Insights
                    </h3>
                    <div className="text-sm text-gray-400">
                        Potential: <span className="text-green-400 font-semibold">${(insights.reduce((sum, i) => sum + i.savings, 0) / 1000).toFixed(1)}K/mo</span>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    {insights.map((insight) => {
                        const Icon = insight.icon
                        const isExpanded = activeInsight === insight.id

                        return (
                            <div
                                key={insight.id}
                                className={`border rounded-xl p-4 transition-all cursor-pointer ${insight.impact === 'high' ? 'ring-1 ring-green-500/30' : ''
                                    } ${isExpanded
                                        ? 'bg-white/10 border-white/30 col-span-3'
                                        : 'bg-white/5 border-white/15 hover:bg-white/8 hover:border-white/25'
                                    }`}
                                onClick={() => setActiveInsight(isExpanded ? null : insight.id)}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-start gap-3">
                                        <div className={`p-2 rounded-lg ${insight.impact === 'high' ? 'bg-green-500/20' :
                                                insight.impact === 'medium' ? 'bg-yellow-500/20' :
                                                    'bg-blue-500/20'
                                            }`}>
                                            <Icon size={20} className={getImpactColor(insight.impact)} />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-white font-semibold">{insight.title}</h4>
                                            <p className="text-sm text-gray-400 mt-1">{insight.description}</p>
                                        </div>
                                    </div>
                                    {isExpanded ? <ChevronUp size={16} className="text-white" /> : <ChevronDown size={16} className="text-white" />}
                                </div>

                                <div className="grid grid-cols-4 gap-3 text-sm">
                                    <div>
                                        <div className="text-gray-400 text-xs mb-1">Savings</div>
                                        <div className="text-green-400 font-bold">${(insight.savings / 1000).toFixed(1)}K</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-400 text-xs mb-1">Impact</div>
                                        <div className={`font-medium capitalize ${getImpactColor(insight.impact)}`}>{insight.impact}</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-400 text-xs mb-1">Confidence</div>
                                        <div className="text-white font-medium">{insight.confidence}%</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-400 text-xs mb-1">Timeline</div>
                                        <div className="text-white font-medium">{insight.timeline}</div>
                                    </div>
                                </div>

                                {isExpanded && (
                                    <div className="mt-4 pt-4 border-t border-white/15 animate-fadeIn">
                                        <h5 className="text-white text-sm font-semibold mb-2">Recommended Actions</h5>
                                        <div className="space-y-2 mb-4">
                                            {insight.actions.map((action, aidx) => (
                                                <div key={aidx} className="flex items-center gap-2 text-sm text-gray-300">
                                                    <CheckCircle size={14} className="text-green-400" />
                                                    {action}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white text-sm font-medium transition-all">
                                                Start Implementation
                                            </button>
                                            <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white text-sm font-medium transition-all">
                                                Share with Team
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Scenario Modeling Tool */}
            <div className="glass-card reveal">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                        <Calculator size={20} />
                        What-If Scenario Modeling
                    </h3>
                    <button
                        onClick={() => setShowScenarioTool(!showScenarioTool)}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white text-sm transition-all"
                    >
                        {showScenarioTool ? 'Hide' : 'Show'} Tool
                    </button>
                </div>

                {showScenarioTool && (
                    <div className="space-y-4 animate-fadeIn">
                        <div className="grid grid-cols-2 gap-6">
                            {/* Volume Slider */}
                            <div>
                                <label className="text-sm text-gray-400 mb-2 block">Order Volume (units/month)</label>
                                <input
                                    type="range"
                                    min="100"
                                    max="1000"
                                    step="50"
                                    value={scenarioVolume}
                                    onChange={(e) => setScenarioVolume(Number(e.target.value))}
                                    className="w-full"
                                />
                                <div className="flex items-center justify-between text-sm mt-2">
                                    <span className="text-gray-400">100</span>
                                    <span className="text-white font-bold">{scenarioVolume} units</span>
                                    <span className="text-gray-400">1000</span>
                                </div>
                            </div>

                            {/* Cost Calculation */}
                            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                                <div className="text-sm text-gray-400 mb-2">Estimated Monthly Cost</div>
                                <div className="text-3xl font-bold text-white mb-2">{formatAmountFrom(Number(calculateScenarioCost()), 'USD')}</div>
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-gray-400">Discount Applied:</span>
                                    <span className="text-green-400 font-medium">
                                        {scenarioVolume >= 500 ? '12%' : scenarioVolume >= 300 ? '5%' : '0%'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Comparison */}
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div>
                                    <div className="text-sm text-gray-400 mb-1">Current Cost</div>
                                    <div className="text-2xl font-bold text-white">{formatAmountFrom(currentCost, 'USD')}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-400 mb-1">Scenario Cost</div>
                                    <div className="text-2xl font-bold text-blue-400">{formatAmountFrom(Number(calculateScenarioCost()), 'USD')}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-400 mb-1">Difference</div>
                                    <div className={`text-2xl font-bold ${Number(calculateScenarioCost()) < currentCost ? 'text-green-400' : 'text-red-400'}`}>
                                        {Number(calculateScenarioCost()) < currentCost ? '-' : '+'}
                                        {formatAmountFrom(Math.abs(currentCost - Number(calculateScenarioCost())), 'USD')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Spend Distribution & Analytics */}
            <div className="grid grid-cols-2 gap-6">
                {/* Spend Distribution */}
                <div className="glass-card reveal">
                    <h3 className="text-white font-semibold text-lg mb-4">Current Spend Distribution</h3>
                    <div className="h-64 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={spendDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                    animationDuration={1500}
                                >
                                    {spendDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(0,0,0,0.9)',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        borderRadius: '8px',
                                        color: '#fff'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-2">
                        {spendDistribution.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="text-gray-300">{item.name}</span>
                                </div>
                                <span className="text-white font-medium">{item.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Negotiation Assistant */}
                <div className="glass-card reveal">
                    <h3 className="text-white font-semibold text-lg mb-4">Negotiation Assistant</h3>
                    <div className="space-y-4">
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <FileText size={16} className="text-blue-400" />
                                <span className="text-white font-medium">Acme Corp - Contract Renewal</span>
                            </div>
                            <div className="text-sm text-gray-400 mb-3">Expires in 2 months</div>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-400">Current Rate</span>
                                    <span className="text-white font-medium">$125/unit</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-400">Market Rate</span>
                                    <span className="text-white font-medium">$118/unit</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-400">Target Rate</span>
                                    <span className="text-green-400 font-bold">$115/unit</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                            <h4 className="text-white font-medium mb-2 flex items-center gap-2">
                                <Info size={16} />
                                Negotiation Leverage
                            </h4>
                            <ul className="space-y-1 text-sm text-gray-300">
                                <li>• 5.9% above market average</li>
                                <li>• Alternative quotes available</li>
                                <li>• 3-year partnership history</li>
                                <li>• High volume commitment</li>
                            </ul>
                        </div>

                        <div className="flex items-center gap-2">
                            <button className="flex-1 px-4 py-2 bg-white text-black hover:bg-gray-200 rounded-lg text-sm font-medium transition-all">
                                <Send size={14} className="inline mr-2" />
                                Request Meeting
                            </button>
                            <button className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white text-sm font-medium transition-all">
                                Download Brief
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Center */}
            <div className="glass-card reveal">
                <h3 className="text-white font-semibold text-lg mb-4">Action Center</h3>
                <div className="flex items-center gap-3">
                    <button className="px-6 py-3 bg-white text-black hover:bg-gray-200 rounded-lg text-sm font-bold transition-all flex items-center gap-2">
                        <Download size={16} />
                        Generate Full Report
                    </button>
                    <button className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-2">
                        <Send size={16} />
                        Share with Stakeholders
                    </button>
                    <button className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-2">
                        <AlertCircle size={16} />
                        Set Price Alerts
                    </button>
                    <button className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-2">
                        <Target size={16} />
                        Request Quotes
                    </button>
                </div>
            </div>
        </div>
    )
}
