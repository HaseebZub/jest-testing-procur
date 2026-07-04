import { cn } from "@/lib/utils"

export default function StatCard({ title, value, change, icon: Icon, trend = "up", accentColor = "#14B8A6" }) {
  const isPositive = trend === "up"
  const changeClass = cn("text-sm font-semibold", {
    "text-teal-400": isPositive && accentColor === "#14B8A6",
  })

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl border border-slate-700 hover:border-slate-600 p-6 shadow-lg shadow-slate-950/50 group transition-all duration-400 hover:shadow-xl overflow-hidden relative">
      {/* Glow effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${accentColor}, transparent)`,
          filter: 'blur(40px)'
        }}
      ></div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-lg bg-slate-800/50 flex items-center justify-center border border-slate-700 group-hover:scale-110 transition-transform duration-300">
            <Icon className="w-5 h-5" style={{ color: accentColor }} />
          </div>
          <div className={cn("text-sm font-semibold")} style={{ color: isPositive ? accentColor : "#EF4444" }}>
            {isPositive ? "+" : ""}
            {change}
          </div>
        </div>
        <h3 className="mt-3 text-2xl font-bold text-white">{value}</h3>
        <p className="text-slate-400 text-sm mt-1">{title}</p>

        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
          style={{
            background: `linear-gradient(to right, ${accentColor}, transparent)`,
          }}
        ></div>
      </div>
    </div>
  )
}