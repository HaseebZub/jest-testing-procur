"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { TopNav } from "@/components/top-nav"
import { AdminKPICards } from "@/components/admin-kpi-cards"
import { AdminAnalytics } from "@/components/admin-analytics"
import { AlertCircle } from "lucide-react"

export default function AdminDashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check if user is authenticated and authorized
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("authToken") || localStorage.getItem("auth_token")
        const userEmail = localStorage.getItem("user_email")

        if (!token || !userEmail) {
          router.push("/login")
          return
        }

        // TODO: Add role-based access check when backend API is ready
        // For now, allow all authenticated users to access admin dashboard

        setIsAuthorized(true)
        setIsLoading(false)
      } catch (error) {
        console.error("Auth check failed:", error)
        router.push("/login")
      }
    }

    checkAuth()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("auth_token")
    localStorage.removeItem("user_email")
    router.push("/login")
  }

  // Loading state with animation
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  // Unauthorized state
  if (!isAuthorized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-6">You don't have permission to access the admin dashboard.</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 overflow-hidden border-r border-border/50`}>
        <Sidebar onLogout={handleLogout} userRole="admin" />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <TopNav
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onLogout={handleLogout}
        />

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-gradient-to-b from-background via-background to-background/95">
          <div className="p-8">
            {/* Page Header */}
            <div className="mb-12 animate-in fade-in-up duration-700 delay-100">
              <h1 className="text-4xl font-bold text-foreground mb-2">Admin Dashboard</h1>
              <p className="text-muted-foreground">Monitor system health, vendor performance, and procurement metrics</p>
            </div>

            {/* KPI Cards */}
            <div className="mb-12 animate-in fade-in-up duration-700 delay-200">
              <AdminKPICards />
            </div>

            {/* Analytics Charts */}
            <div className="animate-in fade-in-up duration-700 delay-300">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground">Analytics</h2>
                <p className="text-sm text-muted-foreground mt-1">Real-time insights and trends</p>
              </div>
              <AdminAnalytics />
            </div>

            {/* Footer spacer for scrolling */}
            <div className="h-8" />
          </div>
        </main>
      </div>
    </div>
  )
}
