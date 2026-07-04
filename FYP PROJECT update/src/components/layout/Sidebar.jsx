"use client"

import { Link, useLocation } from "react-router-dom"
import {
  LayoutDashboard,
  Users,
  FileText,
  ShoppingCart,
  Receipt,
  FileCheck,
  BarChart3,
  MessageSquare,
  Settings,
  LogOut,
} from "lucide-react"
import { useAuthStore } from "../../context/authStore"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Users, label: "Vendors", path: "/vendors" },
  { icon: FileText, label: "RFQ & Bidding", path: "/rfq" },
  { icon: ShoppingCart, label: "Purchase Orders", path: "/purchase-orders" },
  { icon: Receipt, label: "Invoices", path: "/invoices" },
  { icon: FileCheck, label: "Contracts", path: "/contracts" },
  { icon: BarChart3, label: "Reports", path: "/reports" },
  { icon: MessageSquare, label: "AI Copilot", path: "/copilot" },
  { icon: Settings, label: "Admin", path: "/admin" },
]

export default function Sidebar() {
  const location = useLocation()
  const { logout } = useAuthStore()

  return (
    <aside className="w-20 bg-slate-900 text-slate-200 flex flex-col items-center py-6">
      {/* Logo */}
      <div className="mb-6">
        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white font-semibold">PS</div>
      </div>

      {/* Navigation (icon only) */}
      <nav className="flex-1 flex flex-col items-center gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              title={item.label}
              className={`w-12 h-12 rounded-lg flex items-center justify-center transition-colors ${isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800"
                }`}
            >
              <Icon size={18} />
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="mt-6">
        <button
          onClick={logout}
          title="Logout"
          className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-300 hover:bg-slate-800"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  )
}
