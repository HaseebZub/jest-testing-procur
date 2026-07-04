import React, { useState, useEffect } from 'react'
import {
    Package, Search, Calendar, TrendingUp, Download, CheckSquare,
    MapPin, Clock, Truck, CheckCircle, AlertTriangle, ChevronDown,
    ChevronUp, Filter, X, FileText, MessageSquare, Edit, Trash2,
    MoreVertical, DollarSign, BarChart3, Users, ArrowUpRight
} from 'lucide-react'
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import { useCurrency } from '../../../src/context/CurrencyContext'

export default function OrderTracking() {
    const { formatAmountFrom } = useCurrency()
    const [filterStatus, setFilterStatus] = useState('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [expandedOrder, setExpandedOrder] = useState(null)
    const [selectedOrders, setSelectedOrders] = useState([])
    const [showBatchActions, setShowBatchActions] = useState(false)
    const [dateRange, setDateRange] = useState({ start: '', end: '' })
    const [costRange, setCostRange] = useState({ min: 0, max: 50000 })
    const [selectedVendors, setSelectedVendors] = useState([])
    const [showFilters, setShowFilters] = useState(false)
    const [sortBy, setSortBy] = useState('orderDate')

    // Enhanced order data with tracking details
    const orders = [
        {
            id: 'PO-2024-001',
            vendor: 'Acme Corp',
            items: 'Electronic Components',
            itemCount: 45,
            orderDate: '2024-11-15',
            expectedDelivery: '2024-12-01',
            actualDelivery: '2024-11-28',
            cost: 12450,
            status: 'delivered',
            sla: 'early',
            tracking: {
                carrier: 'FedEx',
                trackingNumber: 'FX-9876543210',
                currentLocation: 'Delivered',
                timeline: [
                    { stage: 'Order Placed', date: '2024-11-15', time: '09:30 AM', status: 'completed' },
                    { stage: 'Processing', date: '2024-11-16', time: '02:15 PM', status: 'completed' },
                    { stage: 'Shipped', date: '2024-11-18', time: '11:00 AM', status: 'completed' },
                    { stage: 'In Transit', date: '2024-11-20', time: '08:45 AM', status: 'completed' },
                    { stage: 'Delivered', date: '2024-11-28', time: '03:20 PM', status: 'completed' }
                ]
            },
            notes: [
                { author: 'John Doe', date: '2024-11-16', text: 'Order confirmed with vendor' },
                { author: 'System', date: '2024-11-28', text: 'Delivery completed successfully' }
            ]
        },
        {
            id: 'PO-2024-002',
            vendor: 'TechSupply Inc',
            items: 'IT Equipment',
            itemCount: 12,
            orderDate: '2024-11-20',
            expectedDelivery: '2024-12-05',
            actualDelivery: null,
            cost: 8920,
            status: 'in_process',
            sla: 'on_time',
            tracking: {
                carrier: 'DHL',
                trackingNumber: 'DHL-4567891230',
                currentLocation: 'Distribution Center, Chicago',
                timeline: [
                    { stage: 'Order Placed', date: '2024-11-20', time: '10:00 AM', status: 'completed' },
                    { stage: 'Processing', date: '2024-11-21', time: '03:30 PM', status: 'completed' },
                    { stage: 'Shipped', date: '2024-11-23', time: '09:15 AM', status: 'completed' },
                    { stage: 'In Transit', date: '2024-11-25', time: '07:00 AM', status: 'active' },
                    { stage: 'Delivered', date: null, time: null, status: 'pending' }
                ]
            },
            notes: [
                { author: 'Jane Smith', date: '2024-11-22', text: 'Priority shipping requested' }
            ]
        },
        {
            id: 'PO-2024-003',
            vendor: 'GlobalParts Ltd',
            items: 'Industrial Parts',
            itemCount: 78,
            orderDate: '2024-11-10',
            expectedDelivery: '2024-11-25',
            actualDelivery: null,
            cost: 15600,
            status: 'delayed',
            sla: 'late',
            tracking: {
                carrier: 'UPS',
                trackingNumber: 'UPS-1234567890',
                currentLocation: 'Customs Clearance',
                timeline: [
                    { stage: 'Order Placed', date: '2024-11-10', time: '08:00 AM', status: 'completed' },
                    { stage: 'Processing', date: '2024-11-11', time: '01:00 PM', status: 'completed' },
                    { stage: 'Shipped', date: '2024-11-14', time: '10:30 AM', status: 'completed' },
                    { stage: 'In Transit', date: '2024-11-16', time: '06:00 AM', status: 'delayed' },
                    { stage: 'Delivered', date: null, time: null, status: 'pending' }
                ]
            },
            notes: [
                { author: 'Mike Johnson', date: '2024-11-27', text: 'Customs delay - escalated to vendor' },
                { author: 'Vendor', date: '2024-11-28', text: 'Expected clearance by Dec 3' }
            ]
        },
        {
            id: 'PO-2024-004',
            vendor: 'QuickShip Co',
            items: 'Office Supplies',
            itemCount: 200,
            orderDate: '2024-11-22',
            expectedDelivery: '2024-12-08',
            actualDelivery: null,
            cost: 5200,
            status: 'pending',
            sla: 'on_time',
            tracking: {
                carrier: 'USPS',
                trackingNumber: 'Pending',
                currentLocation: 'Awaiting Processing',
                timeline: [
                    { stage: 'Order Placed', date: '2024-11-22', time: '02:45 PM', status: 'completed' },
                    { stage: 'Processing', date: null, time: null, status: 'pending' },
                    { stage: 'Shipped', date: null, time: null, status: 'pending' },
                    { stage: 'In Transit', date: null, time: null, status: 'pending' },
                    { stage: 'Delivered', date: null, time: null, status: 'pending' }
                ]
            },
            notes: []
        },
        {
            id: 'PO-2024-005',
            vendor: 'Acme Corp',
            items: 'Raw Materials',
            itemCount: 320,
            orderDate: '2024-11-25',
            expectedDelivery: '2024-12-10',
            actualDelivery: null,
            cost: 18900,
            status: 'in_process',
            sla: 'on_time',
            tracking: {
                carrier: 'FedEx',
                trackingNumber: 'FX-7654321098',
                currentLocation: 'Warehouse, Los Angeles',
                timeline: [
                    { stage: 'Order Placed', date: '2024-11-25', time: '11:00 AM', status: 'completed' },
                    { stage: 'Processing', date: '2024-11-26', time: '04:00 PM', status: 'completed' },
                    { stage: 'Shipped', date: '2024-11-28', time: '08:30 AM', status: 'active' },
                    { stage: 'In Transit', date: null, time: null, status: 'pending' },
                    { stage: 'Delivered', date: null, time: null, status: 'pending' }
                ]
            },
            notes: [
                { author: 'Sarah Lee', date: '2024-11-26', text: 'Large order - extra QC required' }
            ]
        }
    ]

    // Analytics data
    const monthlyTrends = [
        { month: 'Jul', orders: 12, cost: 45000 },
        { month: 'Aug', orders: 18, cost: 62000 },
        { month: 'Sep', orders: 15, cost: 54000 },
        { month: 'Oct', orders: 22, cost: 78000 },
        { month: 'Nov', orders: 28, cost: 95000 },
        { month: 'Dec', orders: 5, cost: 61070 }
    ]

    const deliveryPerformance = [
        { name: 'On Time', value: 65, color: '#ffffff' },
        { name: 'Early', value: 20, color: '#999999' },
        { name: 'Delayed', value: 15, color: '#666666' }
    ]

    const vendorStats = [
        { vendor: 'Acme Corp', orders: 8, avgDelivery: 12 },
        { vendor: 'TechSupply Inc', orders: 6, avgDelivery: 14 },
        { vendor: 'GlobalParts Ltd', orders: 5, avgDelivery: 18 },
        { vendor: 'QuickShip Co', orders: 4, avgDelivery: 10 }
    ]

    // Utility functions
    const getStatusBadge = (status) => {
        const badges = {
            delivered: { icon: CheckCircle, text: 'Delivered', class: 'status-delivered' },
            in_process: { icon: Clock, text: 'In Process', class: 'status-in-process' },
            delayed: { icon: AlertTriangle, text: 'Delayed', class: 'status-delayed' },
            pending: { icon: Package, text: 'Pending', class: 'status-pending' }
        }
        return badges[status] || badges.pending
    }

    const getTimelineIcon = (stage, status) => {
        if (status === 'completed') return CheckCircle
        if (status === 'active') return Clock
        if (status === 'delayed') return AlertTriangle
        return Package
    }

    const toggleOrderSelection = (orderId) => {
        setSelectedOrders(prev =>
            prev.includes(orderId)
                ? prev.filter(id => id !== orderId)
                : [...prev, orderId]
        )
    }

    const toggleSelectAll = () => {
        if (selectedOrders.length === filteredOrders.length) {
            setSelectedOrders([])
        } else {
            setSelectedOrders(filteredOrders.map(o => o.id))
        }
    }

    const exportToCSV = () => {
        const ordersToExport = selectedOrders.length > 0
            ? orders.filter(o => selectedOrders.includes(o.id))
            : filteredOrders

        const csvContent = [
            ['PO ID', 'Vendor', 'Items', 'Order Date', 'Expected Delivery', 'Actual Delivery', 'Cost', 'Status'],
            ...ordersToExport.map(o => [
                o.id, o.vendor, o.items, o.orderDate, o.expectedDelivery,
                o.actualDelivery || 'Pending', `$${o.cost}`, o.status
            ])
        ].map(row => row.join(',')).join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `orders_${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
    }

    // Filter logic
    const filteredOrders = orders.filter(order => {
        const matchesStatus = filterStatus === 'all' || order.status === filterStatus
        const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.items.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesVendor = selectedVendors.length === 0 || selectedVendors.includes(order.vendor)
        const matchesCost = order.cost >= costRange.min && order.cost <= costRange.max

        let matchesDate = true
        if (dateRange.start && dateRange.end) {
            matchesDate = order.orderDate >= dateRange.start && order.orderDate <= dateRange.end
        }

        return matchesStatus && matchesSearch && matchesVendor && matchesCost && matchesDate
    })

    // Stats
    const totalExpenditure = orders.reduce((sum, order) => sum + order.cost, 0)
    const delayedCount = orders.filter(o => o.status === 'delayed').length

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

    useEffect(() => {
        setShowBatchActions(selectedOrders.length > 0)
    }, [selectedOrders])

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">📦 Order Tracking & History</h1>
                    <p className="text-gray-400 text-sm">Monitor purchase orders, shipments, and deliveries in real-time</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={exportToCSV}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-2"
                    >
                        <Download size={16} />
                        Export {selectedOrders.length > 0 ? `(${selectedOrders.length})` : 'All'}
                    </button>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`px-4 py-2 border rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${showFilters
                                ? 'bg-white text-black border-white'
                                : 'bg-white/5 hover:bg-white/10 border-white/15 text-white'
                            }`}
                    >
                        <Filter size={16} />
                        Advanced Filters
                    </button>
                </div>
            </div>

            {/* Batch Actions Toolbar */}
            {showBatchActions && (
                <div className="glass-card reveal flex items-center justify-between p-4 bg-white/10 border-white/20">
                    <div className="flex items-center gap-3">
                        <CheckSquare size={18} className="text-white" />
                        <span className="text-white font-medium">{selectedOrders.length} orders selected</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-md text-white text-sm transition-all">
                            Update Status
                        </button>
                        <button
                            onClick={exportToCSV}
                            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-md text-white text-sm transition-all"
                        >
                            Export Selected
                        </button>
                        <button
                            onClick={() => setSelectedOrders([])}
                            className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-md text-red-300 text-sm transition-all"
                        >
                            Clear
                        </button>
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card reveal hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <Package className="text-white/60" size={24} />
                        <TrendingUp className="text-green-400" size={16} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{orders.length}</div>
                    <div className="text-sm text-gray-400">Active Orders</div>
                </div>
                <div className="glass-card reveal hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <DollarSign className="text-white/60" size={24} />
                        <TrendingUp className="text-green-400" size={16} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">${(totalExpenditure / 1000).toFixed(1)}K</div>
                    <div className="text-sm text-gray-400">Total Value</div>
                </div>
                <div className="glass-card reveal hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <CheckCircle className="text-white/60" size={24} />
                        <span className="text-xs text-gray-400">65% OTD</span>
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{orders.filter(o => o.status === 'delivered').length}</div>
                    <div className="text-sm text-gray-400">Delivered</div>
                </div>
                <div className="glass-card reveal hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between mb-3">
                        <AlertTriangle className="text-white/60" size={24} />
                        <span className="text-xs text-red-400">-5 days</span>
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{delayedCount}</div>
                    <div className="text-sm text-gray-400">Delayed</div>
                </div>
            </div>

            {/* Advanced Filters Panel */}
            {showFilters && (
                <div className="glass-card reveal space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-white font-semibold">Advanced Filters</h3>
                        <button
                            onClick={() => {
                                setFilterStatus('all')
                                setSearchTerm('')
                                setDateRange({ start: '', end: '' })
                                setCostRange({ min: 0, max: 50000 })
                                setSelectedVendors([])
                            }}
                            className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1"
                        >
                            <X size={14} />
                            Clear All
                        </button>
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                        {/* Date Range */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Order Date Range</label>
                            <div className="space-y-2">
                                <input
                                    type="date"
                                    value={dateRange.start}
                                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                    className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-white/30"
                                />
                                <input
                                    type="date"
                                    value={dateRange.end}
                                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                    className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-white/30"
                                />
                            </div>
                        </div>

                        {/* Cost Range */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Cost Range</label>
                            <div className="space-y-2">
                                <input
                                    type="number"
                                    placeholder="Min"
                                    value={costRange.min}
                                    onChange={(e) => setCostRange({ ...costRange, min: Number(e.target.value) })}
                                    className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-white/30"
                                />
                                <input
                                    type="number"
                                    placeholder="Max"
                                    value={costRange.max}
                                    onChange={(e) => setCostRange({ ...costRange, max: Number(e.target.value) })}
                                    className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-white/30"
                                />
                            </div>
                        </div>

                        {/* Vendors */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Vendors</label>
                            <div className="space-y-2 max-h-24 overflow-y-auto custom-scrollbar">
                                {['Acme Corp', 'TechSupply Inc', 'GlobalParts Ltd', 'QuickShip Co'].map(vendor => (
                                    <label key={vendor} className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedVendors.includes(vendor)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedVendors([...selectedVendors, vendor])
                                                } else {
                                                    setSelectedVendors(selectedVendors.filter(v => v !== vendor))
                                                }
                                            }}
                                            className="w-4 h-4"
                                        />
                                        {vendor}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Sort */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Sort By</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-white/30"
                            >
                                <option value="orderDate">Order Date</option>
                                <option value="cost">Cost</option>
                                <option value="vendor">Vendor</option>
                                <option value="status">Status</option>
                            </select>
                        </div>
                    </div>
                </div>
            )}

            {/* Search & Quick Filters */}
            <div className="glass-card reveal">
                <div className="flex items-center gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by PO ID, Vendor, or Items..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/15 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-white/30 transition-colors"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        {['all', 'delivered', 'in_process', 'delayed', 'pending'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === status
                                        ? 'bg-white text-black'
                                        : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                                    }`}
                            >
                                {status === 'all' ? 'All' : status.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Orders List */}
            <div className="glass-card reveal">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold text-lg">Purchase Orders ({filteredOrders.length})</h3>
                    <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={selectedOrders.length === filteredOrders.length && filteredOrders.length > 0}
                            onChange={toggleSelectAll}
                            className="w-4 h-4"
                        />
                        Select All
                    </label>
                </div>

                <div className="space-y-3">
                    {filteredOrders.map((order) => {
                        const StatusIcon = getStatusBadge(order.status).icon
                        const isExpanded = expandedOrder === order.id
                        const isSelected = selectedOrders.includes(order.id)

                        return (
                            <div
                                key={order.id}
                                className={`border rounded-xl p-4 transition-all ${isSelected
                                        ? 'bg-white/10 border-white/30'
                                        : 'bg-white/5 border-white/15 hover:bg-white/8 hover:border-white/25'
                                    }`}
                            >
                                {/* Order Header */}
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleOrderSelection(order.id)}
                                            className="w-4 h-4 mt-1"
                                        />
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <h4 className="text-white font-semibold text-lg">{order.id}</h4>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${order.status === 'delivered' ? 'bg-green-500/20 text-green-300' :
                                                        order.status === 'in_process' ? 'bg-blue-500/20 text-blue-300' :
                                                            order.status === 'delayed' ? 'bg-red-500/20 text-red-300' :
                                                                'bg-gray-500/20 text-gray-300'
                                                    }`}>
                                                    <StatusIcon size={12} />
                                                    {getStatusBadge(order.status).text}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                                                <span className="flex items-center gap-1">
                                                    <Users size={14} />
                                                    {order.vendor}
                                                </span>
                                                <span>{order.items}</span>
                                                <span>{order.itemCount} items</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="text-right mr-4">
                                            <div className="text-white font-bold text-lg">{formatAmountFrom(order.cost, 'USD')}</div>
                                            <div className="text-xs text-gray-400">
                                                {order.tracking.carrier} • {order.tracking.trackingNumber}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                        >
                                            {isExpanded ? <ChevronUp className="text-white" size={20} /> : <ChevronDown className="text-white" size={20} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Quick Info */}
                                <div className="grid grid-cols-4 gap-4 mb-3">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Calendar size={14} className="text-gray-400" />
                                        <div>
                                            <div className="text-gray-400 text-xs">Ordered</div>
                                            <div className="text-white">{order.orderDate}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Clock size={14} className="text-gray-400" />
                                        <div>
                                            <div className="text-gray-400 text-xs">Expected</div>
                                            <div className="text-white">{order.expectedDelivery}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <CheckCircle size={14} className="text-gray-400" />
                                        <div>
                                            <div className="text-gray-400 text-xs">Delivered</div>
                                            <div className="text-white">{order.actualDelivery || 'Pending'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <MapPin size={14} className="text-gray-400" />
                                        <div>
                                            <div className="text-gray-400 text-xs">Location</div>
                                            <div className="text-white truncate">{order.tracking.currentLocation}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Progress Bar for Active Orders */}
                                {(order.status === 'in_process' || order.status === 'delayed') && !isExpanded && (
                                    <div className="mb-3">
                                        <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                                            <span>Shipment Progress</span>
                                            <span>{order.tracking.timeline.filter(t => t.status === 'completed').length} / {order.tracking.timeline.length} stages</span>
                                        </div>
                                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-1000 ${order.status === 'delayed' ? 'bg-red-500' : 'bg-white'
                                                    }`}
                                                style={{ width: `${(order.tracking.timeline.filter(t => t.status === 'completed').length / order.tracking.timeline.length) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Expanded Details */}
                                {isExpanded && (
                                    <div className="mt-4 pt-4 border-t border-white/15 space-y-4 animate-fadeIn">
                                        {/* Timeline Stepper */}
                                        <div>
                                            <h5 className="text-white font-semibold mb-3 flex items-center gap-2">
                                                <Truck size={16} />
                                                Shipment Timeline
                                            </h5>
                                            <div className="space-y-3">
                                                {order.tracking.timeline.map((stage, idx) => {
                                                    const Icon = getTimelineIcon(stage.stage, stage.status)
                                                    const isLast = idx === order.tracking.timeline.length - 1

                                                    return (
                                                        <div key={idx} className="flex items-start gap-3">
                                                            <div className="flex flex-col items-center">
                                                                <div className={`p-2 rounded-full ${stage.status === 'completed' ? 'bg-green-500/20' :
                                                                        stage.status === 'active' ? 'bg-blue-500/20' :
                                                                            stage.status === 'delayed' ? 'bg-red-500/20' :
                                                                                'bg-gray-500/20'
                                                                    }`}>
                                                                    <Icon size={16} className={
                                                                        stage.status === 'completed' ? 'text-green-400' :
                                                                            stage.status === 'active' ? 'text-blue-400' :
                                                                                stage.status === 'delayed' ? 'text-red-400' :
                                                                                    'text-gray-400'
                                                                    } />
                                                                </div>
                                                                {!isLast && (
                                                                    <div className={`w-0.5 h-8 ${stage.status === 'completed' ? 'bg-green-500/40' : 'bg-gray-500/40'
                                                                        }`} />
                                                                )}
                                                            </div>
                                                            <div className="flex-1 pb-2">
                                                                <div className="flex items-center justify-between">
                                                                    <div className={`font-medium ${stage.status === 'completed' ? 'text-white' : 'text-gray-400'
                                                                        }`}>
                                                                        {stage.stage}
                                                                    </div>
                                                                    {stage.date && (
                                                                        <div className="text-xs text-gray-400">
                                                                            {stage.date} • {stage.time}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>

                                        {/* Notes Section */}
                                        {order.notes.length > 0 && (
                                            <div>
                                                <h5 className="text-white font-semibold mb-3 flex items-center gap-2">
                                                    <MessageSquare size={16} />
                                                    Notes & Comments
                                                </h5>
                                                <div className="space-y-2">
                                                    {order.notes.map((note, idx) => (
                                                        <div key={idx} className="bg-white/5 border border-white/10 rounded-lg p-3">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className="text-sm font-medium text-white">{note.author}</span>
                                                                <span className="text-xs text-gray-400">{note.date}</span>
                                                            </div>
                                                            <p className="text-sm text-gray-300">{note.text}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-2 pt-2">
                                            <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-2">
                                                <MessageSquare size={14} />
                                                Add Comment
                                            </button>
                                            <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-2">
                                                <FileText size={14} />
                                                View Documents
                                            </button>
                                            <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white text-sm font-medium transition-all flex items-center gap-2">
                                                <Edit size={14} />
                                                Edit Details
                                            </button>
                                            {order.status === 'delayed' && (
                                                <button className="ml-auto px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg text-red-300 text-sm font-medium transition-all flex items-center gap-2">
                                                    <AlertTriangle size={14} />
                                                    Escalate Issue
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Analytics Dashboard */}
            <div className="grid grid-cols-3 gap-6">
                {/* Monthly Trends */}
                <div className="glass-card reveal col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-white font-semibold flex items-center gap-2">
                            <TrendingUp size={18} />
                            Order Trends (6 Months)
                        </h3>
                        <BarChart3 size={16} className="text-gray-400" />
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={monthlyTrends}>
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
                                <Line
                                    type="monotone"
                                    dataKey="orders"
                                    stroke="#ffffff"
                                    strokeWidth={2}
                                    dot={{ fill: '#ffffff', r: 4 }}
                                    animationDuration={1500}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Delivery Performance */}
                <div className="glass-card reveal">
                    <h3 className="text-white font-semibold mb-4">Delivery Performance</h3>
                    <div className="h-48 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={deliveryPerformance}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={70}
                                    paddingAngle={5}
                                    dataKey="value"
                                    animationDuration={1500}
                                >
                                    {deliveryPerformance.map((entry, index) => (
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
                        {deliveryPerformance.map((item, idx) => (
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
            </div>

            {/* Vendor Performance */}
            <div className="glass-card reveal">
                <h3 className="text-white font-semibold mb-4">Vendor Performance Metrics</h3>
                <div className="space-y-3">
                    {vendorStats.map((vendor, idx) => (
                        <div key={idx} className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/8 transition-all">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-white font-medium">{vendor.vendor}</span>
                                <span className="text-sm text-gray-400">{vendor.orders} orders</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1 text-xs text-gray-400">
                                        <span>Avg. Delivery Time</span>
                                        <span>{vendor.avgDelivery} days</span>
                                    </div>
                                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-white to-gray-400 rounded-full transition-all duration-1000"
                                            style={{ width: `${Math.min((vendor.avgDelivery / 20) * 100, 100)}%` }}
                                        />
                                    </div>
                                </div>
                                <ArrowUpRight size={16} className="text-gray-400" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
