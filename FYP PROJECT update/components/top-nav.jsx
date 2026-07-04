"use client"

import { Button } from "@/components/ui/button"
import { Menu, Bell, User, LogOut } from "lucide-react"

interface TopNavProps {
  sidebarOpen: boolean
  onToggleSidebar: () => void
  onLogout: () => void
}

export function TopNav({ sidebarOpen, onToggleSidebar, onLogout }: TopNavProps) {
  return (
    <div
      className="h-16 flex items-center justify-between px-6 border-b transition-all duration-300 backdrop-blur-lg"
      style={{
        background: 'linear-gradient(90deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.6) 100%)',
        borderColor: 'rgba(58, 111, 248, 0.2)',
      }}
    >
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          className="text-[#A7ABB3] hover:text-[#3A6FF8] hover:bg-[#3A6FF8]/10 transition-all duration-300"
        >
          <Menu className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="text-[#A7ABB3] hover:text-[#3A6FF8] hover:bg-[#3A6FF8]/10 transition-all duration-300 relative group"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#00D4FF] rounded-full animate-pulse"></span>
        </Button>

        <div className="w-px h-6" style={{ backgroundColor: 'rgba(58, 111, 248, 0.2)' }}></div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-[#A7ABB3] hover:text-[#3A6FF8] hover:bg-[#3A6FF8]/10 transition-all duration-300"
          >
            <User className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={onLogout}
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-300"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
