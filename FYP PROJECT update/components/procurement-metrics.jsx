"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Users, Package, DollarSign, Clock } from "lucide-react"

const metrics = [
  {
    title: "Total Spend (YTD)",
    value: "$1.5M",
    change: "+12%",
    trend: "up",
    icon: DollarSign,
    accentColor: "#EC4899",
  },
  {
    title: "Active Vendors",
    value: "156",
    change: "+8%",
    trend: "up",
    icon: Users,
    accentColor: "#14B8A6",
  },
  {
    title: "Purchase Orders",
    value: "234",
    change: "+15%",
    trend: "up",
    icon: Package,
    accentColor: "#8B5CF6",
  },
  {
    title: "Avg. Delivery Time",
    value: "4.2 days",
    change: "-5%",
    trend: "down",
    icon: Clock,
    accentColor: "#D97706",
  },
]

export function ProcurementMetrics() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {metrics.map((metric) => {
        const Icon = metric.icon
        return (
          <div
            key={metric.title}
            className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6 transition-all duration-400 hover:shadow-lg cursor-pointer"
          >
            {/* Glow effect on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-15 transition-opacity duration-400 pointer-events-none"
              style={{
                background: `radial-gradient(circle, ${metric.accentColor}, transparent)`,
                filter: 'blur(40px)'
              }}
            ></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-slate-400 group-hover:text-slate-300 transition-colors uppercase tracking-wider">
                  {metric.title}
                </h3>
                <Icon className="w-5 h-5 text-slate-500 group-hover:text-slate-400 transition-colors" style={{ color: metric.accentColor }} />
              </div>

              <div className="space-y-4">
                <div className="text-2xl font-bold text-white tracking-tight">
                  {metric.value}
                </div>

                <div className="flex items-center gap-2">
                  {metric.trend === "up" ? (
                    <TrendingUp className="w-4 h-4" style={{ color: metric.accentColor }} />
                  ) : (
                    <TrendingDown className="w-4 h-4" style={{ color: metric.accentColor }} />
                  )}
                  <span className="text-sm font-semibold" style={{ color: metric.accentColor }}>
                    {metric.change}
                  </span>
                  <span className="text-xs text-slate-500">vs last period</span>
                </div>
              </div>

              {/* Bottom accent line */}
              <div className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                style={{
                  background: `linear-gradient(to right, ${metric.accentColor}, transparent)`,
                }}
              ></div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
