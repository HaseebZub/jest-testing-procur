import React from 'react';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';

const OrdersTimeline = () => {
    const orders = [
        {
            id: "PO-2024-089",
            vendor: "Tech Solutions Inc.",
            status: "In Transit",
            time: "2 hrs ago",
            icon: Truck,
            color: "text-blue-400",
            bg: "bg-blue-500/10"
        },
        {
            id: "PO-2024-092",
            vendor: "Global Office Supplies",
            status: "Processing",
            time: "5 hrs ago",
            icon: Clock,
            color: "text-amber-400",
            bg: "bg-amber-500/10"
        },
        {
            id: "PO-2024-085",
            vendor: "Acme Industrial",
            status: "Delivered",
            time: "1 day ago",
            icon: CheckCircle,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10"
        },
        {
            id: "PO-2024-088",
            vendor: "FastTrack Logistics",
            status: "Pending Approval",
            time: "1 day ago",
            icon: Package,
            color: "text-gray-400",
            bg: "bg-gray-500/10"
        }
    ];

    return (
        <div className="glass-card h-full">
            <div className="widget-header">
                <h3 className="widget-title">Active Orders</h3>
                <button className="text-xs text-blue-400 font-bold hover:text-white transition-colors">
                    VIEW ALL
                </button>
            </div>

            <div className="relative pl-4 border-l border-white/10 space-y-8">
                {orders.map((order, index) => {
                    const Icon = order.icon;
                    return (
                        <div key={order.id} className="relative pl-6 group">
                            {/* Timeline Dot */}
                            <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 border-[#0a0a0a] ${order.color.replace('text-', 'bg-')} shadow-[0_0_10px_rgba(0,0,0,0.5)]`} />

                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                                            {order.id}
                                        </span>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${order.bg} ${order.color} font-bold uppercase`}>
                                            {order.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-400 mb-1">{order.vendor}</p>
                                </div>
                                <span className="text-xs text-gray-500 font-mono">{order.time}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default OrdersTimeline;
