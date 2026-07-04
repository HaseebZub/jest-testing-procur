"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Users, Building2, FileText, AlertTriangle, Bell, CheckCircle2, AlertCircle, Zap } from "lucide-react"

const adminKpis = [
  {
    title: "Total Procurement Officers",
    value: "24",
    change: "+3",
    trend: "up",
    icon: Users,
    accentColor: "#14B8A6",
  },
  {
    title: "Total Vendors Analyzed",
    value: "342",
    change: "+12",
    trend: "up",
    icon: Building2,
    accentColor: "#8B5CF6",
  },
  {
    title: "Total Invoices Matched",
    value: "1,847",
    change: "+156",
    trend: "up",
    icon: FileText,
    accentColor: "#EC4899",
  },
  {
    title: "High-Risk Vendors",
    value: "18",
    change: "-2",
    trend: "down",
    icon: AlertTriangle,
    accentColor: "#D97706",
  },
  {
    title: "Alerts Generated Today",
    value: "42",
    change: "+8",
    trend: "up",
    icon: Bell,
    accentColor: "#F59E0B",
  },
  {
    title: "Total Bids Submitted",
    value: "567",
    change: "+45",
    trend: "up",
    icon: CheckCircle2,
    accentColor: "#06B6D4",
  },
  {
    title: "Total Mismatches Detected",
    value: "23",
    change: "+5",
    trend: "up",
    icon: AlertCircle,
    accentColor: "#EAB308",
  },
  {
    title: "ERP Sync Status",
    value: "Active",
    change: "100%",
    trend: "up",
    icon: Zap,
    accentColor: "#10B981",
  },
]

export function AdminKPICards() {
  const [isVisible, setIsVisible] = useState(false)
  const [animatedValues, setAnimatedValues] = useState({})

  useEffect(() => {
    setIsVisible(true)
    
    // Animate values on mount
    adminKpis.forEach((_, index) => {
      setTimeout(() => {
        setAnimatedValues(prev => ({ ...prev, [index]: true }))
      }, index * 100)
    })
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {adminKpis.map((kpi, index) => {
        const Icon = kpi.icon
        const isAnimated = animatedValues[index]

        return (
          <div
            key={kpi.title}
            className={`transform transition-all duration-500 ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{
              transitionDelay: `${index * 100}ms`,
            }}
          >
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6 group transition-all duration-400 hover:shadow-lg">
              {/* Glow effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${kpi.accentColor}, transparent)`,
                  filter: 'blur(40px)'
                }}
              ></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-semibold text-slate-400 group-hover:text-slate-300 transition-colors uppercase tracking-wider">
                    {kpi.title}
                  </h3>
                  <div className="p-2 rounded-lg bg-slate-800/50 group-hover:scale-110 transition-transform duration-300 border border-slate-700">
                    <Icon className="w-4 h-4" style={{ color: kpi.accentColor }} />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-baseline gap-2">
                    <div className={`text-3xl font-bold text-white transition-all duration-700 ${
                      isAnimated ? "opacity-100 scale-100" : "opacity-0 scale-95"
                    }`}>
                      {kpi.value}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {kpi.trend === "up" ? (
                      <TrendingUp className="w-4 h-4" style={{ color: kpi.accentColor }} />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    )}
                    <span className="text-sm font-semibold" style={{ color: kpi.trend === "up" ? kpi.accentColor : "#EF4444" }}>
                      {kpi.change}
                    </span>
                    <span className="text-xs text-slate-500">vs last month</span>
                  </div>
                </div>

                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                  style={{
                    background: `linear-gradient(to right, ${kpi.accentColor}, transparent)`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
