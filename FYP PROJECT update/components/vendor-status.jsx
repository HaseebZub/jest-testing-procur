"use client"

import { Badge } from "@/components/ui/badge"

const vendors = [
  { id: 1, name: "TechSupply Inc.", status: "active", orders: 12 },
  { id: 2, name: "Global Parts Co.", status: "active", orders: 8 },
  { id: 3, name: "Office Solutions", status: "inactive", orders: 3 },
  { id: 4, name: "Premium Materials", status: "active", orders: 15 },
]

export function VendorStatus() {
  return (
    <div className="rounded-xl overflow-hidden group transition-all duration-400 hover:shadow-xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6">
      {/* Glow effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle, #8B5CF6, transparent)`,
          filter: 'blur(40px)'
        }}
      ></div>

      <div className="relative z-10">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors">Top Vendors</h3>
          <p className="text-xs text-slate-400 mt-1">Active supplier status</p>
        </div>

        <div className="space-y-3">
          {vendors.map((vendor) => (
            <div
              key={vendor.id}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30 border border-slate-700/50"
            >
              <div className="flex-1">
                <p className="font-medium text-sm text-white">{vendor.name}</p>
                <p className="text-xs text-slate-400">{vendor.orders} orders</p>
              </div>
              <Badge
                className={`${
                  vendor.status === "active"
                    ? "bg-teal-500/20 text-teal-300 border-teal-500/30"
                    : "bg-slate-500/20 text-slate-300 border-slate-500/30"
                } border text-xs`}
              >
                {vendor.status}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
