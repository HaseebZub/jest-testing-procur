"use client"

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const data = [
  { month: "Jan", budget: 200000, actual: 180000, forecast: 190000 },
  { month: "Feb", budget: 200000, actual: 220000, forecast: 210000 },
  { month: "Mar", budget: 200000, actual: 190000, forecast: 195000 },
  { month: "Apr", budget: 250000, actual: 240000, forecast: 245000 },
  { month: "May", budget: 200000, actual: 210000, forecast: 215000 },
  { month: "Jun", budget: 300000, actual: 280000, forecast: 290000 },
]

export function SpendAnalysis() {
  return (
    <div className="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-6 group hover:border-slate-600 hover:shadow-lg transition-all">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle, #8B5CF6, transparent)`,
          filter: 'blur(40px)'
        }}
      ></div>
      <div className="relative z-10">
        <h2 className="text-lg font-bold text-white mb-6">Spend Analysis</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EC4899" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
              </linearGradient>
            </defs>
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
            <Legend wrapperStyle={{ color: "#94A3B8" }} />
            <Area type="monotone" dataKey="actual" stroke="#14B8A6" fillOpacity={1} fill="url(#colorActual)" />
            <Area type="monotone" dataKey="budget" stroke="#EC4899" fillOpacity={1} fill="url(#colorBudget)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
