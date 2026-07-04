"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const data = [
  { vendor: "TechSupply", orders: 12, spend: 125000, rating: 4.8 },
  { vendor: "Global Parts", orders: 8, spend: 89500, rating: 4.5 },
  { vendor: "Premium Materials", orders: 15, spend: 245600, rating: 4.9 },
  { vendor: "Office Solutions", orders: 3, spend: 12300, rating: 4.2 },
  { vendor: "Industrial Co.", orders: 10, spend: 156000, rating: 4.6 },
]

export function VendorAnalytics() {
  return (
    <div className="rounded-xl overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6 group transition-all duration-400 hover:shadow-lg">
      {/* Glow effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle, #14B8A6, transparent)`,
          filter: 'blur(40px)'
        }}
      ></div>

      <div className="relative z-10">
        <h2 className="text-lg font-bold text-white mb-6">Vendor Performance Analysis</h2>
        
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
            <XAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
            <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "1px solid rgba(148, 163, 184, 0.3)",
                borderRadius: "8px",
              }}
            />
            <Legend wrapperStyle={{ color: "#94A3B8", fontSize: '12px' }} />
            <Bar dataKey="orders" fill="#14B8A6" radius={[8, 8, 0, 0]} />
            <Bar dataKey="rating" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
