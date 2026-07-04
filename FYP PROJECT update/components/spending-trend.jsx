"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const data = [
  { month: "Jan", spend: 180000, budget: 200000 },
  { month: "Feb", spend: 220000, budget: 200000 },
  { month: "Mar", spend: 190000, budget: 200000 },
  { month: "Apr", spend: 240000, budget: 250000 },
  { month: "May", spend: 210000, budget: 200000 },
  { month: "Jun", spend: 280000, budget: 300000 },
]

export function SpendingTrend() {
  return (
    <div className="rounded-xl overflow-hidden group transition-all duration-400 hover:shadow-xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6">
      {/* Glow effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle, #14B8A6, transparent)`,
          filter: 'blur(40px)'
        }}
      ></div>

      <div className="relative z-10">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-white group-hover:text-teal-300 transition-colors">Spending Trend</h3>
          <p className="text-xs text-slate-400 mt-1">Monthly spend vs budget</p>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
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
              cursor={{ stroke: 'rgba(148, 163, 184, 0.2)' }}
            />
            <Legend wrapperStyle={{ color: "#94A3B8", fontSize: '12px' }} />
            <Line
              type="monotone"
              dataKey="spend"
              stroke="#14B8A6"
              strokeWidth={3}
              dot={{ fill: "#14B8A6", r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="budget"
              stroke="#8B5CF6"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "#8B5CF6", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
