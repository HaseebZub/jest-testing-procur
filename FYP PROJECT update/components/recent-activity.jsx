"use client"

import { Badge } from "@/components/ui/badge"

const activities = [
  {
    id: 1,
    title: "RFQ #2024-001 Created",
    description: "Request for quotation for office supplies",
    status: "pending",
    timestamp: "2 hours ago",
  },
  {
    id: 2,
    title: "PO #2024-156 Approved",
    description: "Purchase order for IT equipment approved",
    status: "approved",
    timestamp: "4 hours ago",
  },
  {
    id: 3,
    title: "Vendor Invoice Received",
    description: "Invoice from TechSupply Inc. received",
    status: "received",
    timestamp: "1 day ago",
  },
  {
    id: 4,
    title: "RFQ #2024-002 Closed",
    description: "Quotation period ended, bids received",
    status: "closed",
    timestamp: "2 days ago",
  },
]

const statusColors = {
  pending: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  approved: "bg-teal-500/20 text-teal-300 border-teal-500/30",
  received: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  closed: "bg-slate-500/20 text-slate-300 border-slate-500/30",
}

export function RecentActivity() {
  return (
    <div className="rounded-xl overflow-hidden group transition-all duration-400 hover:shadow-xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6">
      {/* Glow effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle, #6B7280, transparent)`,
          filter: 'blur(40px)'
        }}
      ></div>

      <div className="relative z-10">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors">Recent Activity</h3>
          <p className="text-xs text-slate-400 mt-1">Latest procurement updates</p>
        </div>

        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start justify-between pb-4 border-b border-slate-700 last:border-0 last:pb-0 hover:bg-slate-800/50 p-3 rounded-lg transition-colors"
            >
              <div className="flex-1">
                <p className="font-medium text-white text-sm">{activity.title}</p>
                <p className="text-xs text-slate-400">{activity.description}</p>
                <p className="text-xs text-slate-500 mt-1">{activity.timestamp}</p>
              </div>
              <Badge className={`ml-3 ${statusColors[activity.status as keyof typeof statusColors]} border text-xs`}>
                {activity.status}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
