"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"

const vendorRiskData = [
  { month: "Jan", risk: 45, avg: 40 },
  { month: "Feb", risk: 52, avg: 45 },
  { month: "Mar", risk: 48, avg: 47 },
  { month: "Apr", risk: 61, avg: 50 },
  { month: "May", risk: 55, avg: 52 },
  { month: "Jun", risk: 67, avg: 55 },
  { month: "Jul", risk: 72, avg: 60 },
  { month: "Aug", risk: 68, avg: 62 },
  { month: "Sep", risk: 74, avg: 65 },
  { month: "Oct", risk: 71, avg: 67 },
  { month: "Nov", risk: 78, avg: 70 },
  { month: "Dec", risk: 75, avg: 72 },
]

const invoiceMismatchData = [
  { month: "Jan", rate: 8.2 },
  { month: "Feb", rate: 6.5 },
  { month: "Mar", rate: 9.1 },
  { month: "Apr", rate: 7.3 },
  { month: "May", rate: 10.2 },
  { month: "Jun", rate: 8.5 },
  { month: "Jul", rate: 11.4 },
  { month: "Aug", rate: 9.6 },
  { month: "Sep", rate: 12.3 },
  { month: "Oct", rate: 10.8 },
  { month: "Nov", rate: 13.5 },
  { month: "Dec", rate: 11.9 },
]

const procurementCostData = [
  { month: "Jan", cost: 1200 },
  { month: "Feb", cost: 1900 },
  { month: "Mar", cost: 1500 },
  { month: "Apr", cost: 2200 },
  { month: "May", cost: 2800 },
  { month: "Jun", cost: 2400 },
  { month: "Jul", cost: 3100 },
  { month: "Aug", cost: 2900 },
  { month: "Sep", cost: 3500 },
  { month: "Oct", cost: 3200 },
  { month: "Nov", cost: 3800 },
  { month: "Dec", cost: 4100 },
]

const topHighRiskVendors = [
  { name: "Vendor A", risk: 92 },
  { name: "Vendor B", risk: 87 },
  { name: "Vendor C", risk: 81 },
  { name: "Vendor D", risk: 78 },
  { name: "Vendor E", risk: 75 },
]

const notificationsData = [
  { time: "12 AM", count: 5 },
  { time: "4 AM", count: 3 },
  { time: "8 AM", count: 15 },
  { time: "12 PM", count: 12 },
  { time: "4 PM", count: 22 },
  { time: "8 PM", count: 18 },
  { time: "11 PM", count: 8 },
]

export function AdminAnalytics() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const ChartContainer = ({ children, title, delay = 0 }) => (
    <div
      className={`transform transition-all duration-700 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="rounded-xl overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6 group transition-all duration-400 hover:shadow-lg">
        <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
          style={{
            background: `radial-gradient(circle, #14B8A6, transparent)`,
            filter: 'blur(40px)'
          }}
        ></div>
        <div className="relative z-10">
          <h3 className="text-lg font-bold text-white mb-6">{title}</h3>
          {children}
        </div>
      </div>
    </div>
  )

  const customTooltip = {
    contentStyle: {
      backgroundColor: "rgba(15, 23, 42, 0.95)",
      border: "1px solid rgba(148, 163, 184, 0.3)",
      borderRadius: "8px",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
    },
    labelStyle: { color: "#e2e8f0" },
  }

  return (
    <div className="space-y-6">
      {/* Row 1: Vendor Risk Trend and Invoice Mismatch */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Vendor Risk Trend" delay={100}>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={vendorRiskData}>
              <defs>
                <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D97706" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
              <XAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
              <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
              <Tooltip {...customTooltip} />
              <Legend wrapperStyle={{ color: "#94A3B8" }} />
              <Area
                type="monotone"
                dataKey="risk"
                stroke="#D97706"
                fill="url(#colorRisk)"
                strokeWidth={2}
                name="Risk Score"
                isAnimationActive={true}
              />
              <Line
                type="monotone"
                dataKey="avg"
                stroke="#14B8A6"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Average"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Invoice Mismatch Rate" delay={200}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={invoiceMismatchData}>
              <defs>
                <linearGradient id="colorMismatch" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EC4899" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
              <XAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
              <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
              <Tooltip {...customTooltip} />
              <Legend wrapperStyle={{ color: "#94A3B8" }} />
              <Line
                type="monotone"
                dataKey="rate"
                stroke="#EC4899"
                strokeWidth={3}
                dot={{ fill: "#EC4899", r: 4 }}
                activeDot={{ r: 6 }}
                name="Mismatch Rate (%)"
                isAnimationActive={true}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Row 2: Procurement Cost and Top Risk Vendors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Procurement Cost Trend" delay={300}>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={procurementCostData}>
              <defs>
                <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
              <XAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
              <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} formatter={(value) => `$${value}K`} />
              <Tooltip
                {...customTooltip}
                formatter={(value) => [`$${value}K`, "Cost"]}
              />
              <Legend wrapperStyle={{ color: "#94A3B8" }} />
              <Area
                type="monotone"
                dataKey="cost"
                stroke="#8B5CF6"
                fill="url(#colorCost)"
                strokeWidth={2}
                name="Monthly Cost"
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Top 5 Highest-Risk Vendors" delay={400}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={topHighRiskVendors} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
              <XAxis type="number" stroke="#94A3B8" style={{ fontSize: '12px' }} />
              <YAxis dataKey="name" type="category" stroke="#94A3B8" style={{ fontSize: '12px' }} width={80} />
              <Tooltip {...customTooltip} />
              <Bar dataKey="risk" fill="#D97706" radius={[0, 8, 8, 0]} isAnimationActive={true} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Row 3: Notifications Timeline */}
      <div
        className={`transform transition-all duration-700 ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
        style={{ transitionDelay: `500ms` }}
      >
        <div className="rounded-xl overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600 p-6 group transition-all duration-400 hover:shadow-lg">
          <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
            style={{
              background: `radial-gradient(circle, #10B981, transparent)`,
              filter: 'blur(40px)'
            }}
          ></div>
          <div className="relative z-10">
            <h3 className="text-lg font-bold text-white mb-6">Notifications Timeline (Today)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={notificationsData}>
                <defs>
                  <linearGradient id="colorNotifications" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
                <XAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
                <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
                <Tooltip {...customTooltip} />
                <Legend wrapperStyle={{ color: "#94A3B8" }} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#10B981"
                  fill="url(#colorNotifications)"
                  strokeWidth={2}
                  name="Notifications"
                  isAnimationActive={true}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
