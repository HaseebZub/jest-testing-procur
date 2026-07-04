"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Users, FileText, ShoppingCart, BarChart3, Settings, LogOut, Shield, TrendingUp, Rocket } from "lucide-react"
import { useEffect, useState } from "react"

// Admin menu items
const adminMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
  { icon: Shield, label: "System Health", href: "/admin/health" },
  { icon: Users, label: "Vendor Management", href: "/admin/vendors" },
  { icon: TrendingUp, label: "Analytics", href: "/admin/analytics" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
]

// Vendor menu items
const vendorMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/vendor" },
  { icon: FileText, label: "My RFQs", href: "/vendor/rfqs" },
  { icon: ShoppingCart, label: "My Bids", href: "/vendor/bids" },
  { icon: BarChart3, label: "Reports", href: "/vendor/reports" },
  { icon: Settings, label: "Account", href: "/vendor/account" },
]

// Procurement Officer menu items
const officerMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: FileText, label: "RFQs", href: "/rfqs" },
  { icon: ShoppingCart, label: "Purchase Orders", href: "/purchase-orders" },
  { icon: BarChart3, label: "Reports", href: "/reports" },
  { icon: Settings, label: "Settings", href: "/settings" },
]

export function Sidebar({ onLogout, userRole = "officer" }) {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Determine which menu to show based on role
  const getMenuItems = () => {
    switch (userRole?.toLowerCase()) {
      case "admin":
        return adminMenuItems
      case "vendor":
        return vendorMenuItems
      case "officer":
      default:
        return officerMenuItems
    }
  }

  // Determine sidebar title based on role
  const getTitle = () => {
    switch (userRole?.toLowerCase()) {
      case "admin":
        return "Admin Panel"
      case "vendor":
        return "Vendor Portal"
      case "officer":
      default:
        return "Procurement"
    }
  }

  const menuItems = getMenuItems()
  const title = getTitle()

  if (!mounted) return null

  return (
    <div className="h-full bg-black text-white flex flex-col" style={{ borderRight: '1px solid rgba(58, 111, 248, 0.2)' }}>
      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: 'rgba(58, 111, 248, 0.2)' }}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-8 h-8 bg-gradient-to-r from-[#3A6FF8] via-[#00D4FF] to-[#3A6FF8] rounded-lg flex items-center justify-center" style={{ boxShadow: '0 0 20px rgba(58, 111, 248, 0.3)' }}>
            <Rocket className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-[#3A6FF8] to-[#00D4FF] bg-clip-text text-transparent">PS</span>
        </div>
        <p className="text-xs text-[#A7ABB3] font-medium">{title}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                className={`w-full justify-start gap-3 transition-all duration-300 relative group ${
                  isActive
                    ? "bg-gradient-to-r from-[#3A6FF8]/20 to-[#00D4FF]/20 text-[#00D4FF] border border-[#3A6FF8]/30"
                    : "text-[#A7ABB3] hover:text-[#00D4FF]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#3A6FF8] to-[#00D4FF]"></div>
                )}
              </Button>
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t" style={{ borderColor: 'rgba(58, 111, 248, 0.2)' }}>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-300"
          onClick={onLogout}
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}
