"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown } from "lucide-react"

const kpis = [
  {
    title: "Pending RFQs",
    value: "24",
    change: "+12%",
    trend: "up",
    icon: "📋",
    bgGradient: "from-slate-900 to-slate-800",
    accentColor: "#6B7280",
    hoverAccent: "#14B8A6",
  },
  {
    title: "Active Vendors",
    value: "156",
    change: "+5%",
    trend: "up",
    icon: "🏢",
    bgGradient: "from-slate-800 to-slate-900",
    accentColor: "#4B5563",
    hoverAccent: "#8B5CF6",
  },
  {
    title: "Purchase Orders",
    value: "89",
    change: "-3%",
    trend: "down",
    icon: "📦",
    bgGradient: "from-slate-900 to-slate-800",
    accentColor: "#6B7280",
    hoverAccent: "#D97706",
  },
  {
    title: "Total Spend (MTD)",
    value: "$2.4M",
    change: "+18%",
    trend: "up",
    icon: "💰",
    bgGradient: "from-slate-800 to-slate-900",
    accentColor: "#4B5563",
    hoverAccent: "#EC4899",
  },
]

export function KPIOverview() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {kpis.map((kpi) => (
        <div
          key={kpi.title}
          className={`relative overflow-hidden rounded-xl group transition-all duration-400 hover:scale-102 bg-gradient-to-br ${kpi.bgGradient} p-6 border border-slate-700 hover:border-slate-600 shadow-lg hover:shadow-xl cursor-pointer`}
        >
          {/* Glow effect on hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-400 pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${kpi.hoverAccent}, transparent)`,
              filter: 'blur(40px)'
            }}
          ></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-slate-400 group-hover:text-slate-300 transition-colors uppercase tracking-wider">{kpi.title}</h3>
              <span className="text-2xl opacity-75 group-hover:opacity-100 transition-opacity">{kpi.icon}</span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-3xl font-bold text-white tracking-tight">{kpi.value}</div>
              </div>

              <div className="flex items-center gap-2">
                {kpi.trend === "up" ? (
                  <TrendingUp className="w-4 h-4" style={{ color: kpi.hoverAccent }} />
                ) : (
                  <TrendingDown className="w-4 h-4" style={{ color: "#EF4444" }} />
                )}
                <span 
                  className="text-sm font-semibold"
                  style={{ color: kpi.trend === "up" ? kpi.hoverAccent : "#EF4444" }}
                >
                  {kpi.change}
                </span>
                <span className="text-xs text-slate-500">vs last month</span>
              </div>
            </div>

            {/* Bottom accent line with gradient */}
            <div className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
              style={{
                background: `linear-gradient(to right, ${kpi.hoverAccent}, transparent)`,
              }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  )
}
