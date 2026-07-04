"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const data = [
  { vendor: "TechSupply", rating: 4.8, orders: 12 },
  { vendor: "Global Parts", rating: 4.5, orders: 8 },
  { vendor: "Premium Materials", rating: 4.9, orders: 15 },
  { vendor: "Office Solutions", rating: 4.2, orders: 3 },
  { vendor: "Industrial Co.", rating: 4.6, orders: 10 },
]

export function VendorPerformance() {
  return (
    <div className="rounded-xl overflow-hidden group transition-all duration-400 hover:shadow-xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6">
      {/* Glow effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle, #EC4899, transparent)`,
          filter: 'blur(40px)'
        }}
      ></div>

      <div className="relative z-10">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-white group-hover:text-pink-300 transition-colors">Vendor Performance</h3>
          <p className="text-xs text-slate-400 mt-1">Rating and order count</p>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
            <XAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
            <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "1px solid rgba(148, 163, 184, 0.3)",
                borderRadius: "8px",
                color: "#ffffff",
              }}
              cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
            />
            <Bar dataKey="rating" fill="#EC4899" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
