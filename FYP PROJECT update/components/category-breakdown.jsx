"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"

const data = [
  { name: "IT Equipment", value: 450000 },
  { name: "Office Supplies", value: 120000 },
  { name: "Raw Materials", value: 680000 },
  { name: "Services", value: 250000 },
]

const COLORS = ["#14B8A6", "#8B5CF6", "#EC4899", "#D97706"]

export function CategoryBreakdown() {
  return (
    <div className="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-6 group hover:border-slate-600 hover:shadow-lg transition-all">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle, #14B8A6, transparent)`,
          filter: 'blur(40px)'
        }}
      ></div>
      <div className="relative z-10">
        <h2 className="text-lg font-bold text-white mb-6">Spend by Category</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: $${(value / 1000).toFixed(0)}k`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "1px solid rgba(148, 163, 184, 0.3)",
                borderRadius: "8px",
              }}
              formatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
