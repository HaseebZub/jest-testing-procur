import { Bell, User, Settings } from "lucide-react"
import { useAuthStore } from "../../context/authStore"
import { ThemeToggleCompact } from "../common/ThemeToggle"

export default function Navbar() {
  const { user } = useAuthStore()

  return (
    <header className="bg-[var(--theme-surface,#ffffff)] border-b border-[var(--theme-border,#e5e7eb)] px-6 py-4 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold text-[var(--theme-text,#111827)]">Welcome back, {user?.name || "User"}</h2>
        <p className="text-sm text-[var(--theme-text-secondary,#6b7280)]">Manage your procurement operations</p>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme Toggle */}
        <ThemeToggleCompact />
        
        <button className="p-2 hover:bg-[var(--theme-hover,#f3f4f6)] rounded-lg transition-colors">
          <Bell size={20} className="text-[var(--theme-text-secondary,#6b7280)]" />
        </button>
        <button className="p-2 hover:bg-[var(--theme-hover,#f3f4f6)] rounded-lg transition-colors">
          <Settings size={20} className="text-[var(--theme-text-secondary,#6b7280)]" />
        </button>
        <button className="p-2 hover:bg-[var(--theme-hover,#f3f4f6)] rounded-lg transition-colors">
          <User size={20} className="text-[var(--theme-text-secondary,#6b7280)]" />
        </button>
      </div>
    </header>
  )
}
