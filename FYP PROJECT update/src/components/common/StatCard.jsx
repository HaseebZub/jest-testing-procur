import { TrendingUp, TrendingDown } from "lucide-react"

export default function StatCard({ title, value, change, icon: Icon, trend = "up" }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {change && (
            <div
              className={`flex items-center gap-1 mt-2 text-sm font-medium ${trend === "up" ? "text-green-600" : "text-red-600"}`}
            >
              {trend === "up" ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              {change}
            </div>
          )}
        </div>
        {Icon && <Icon size={32} className="text-blue-600 opacity-20" />}
      </div>
    </div>
  )
}
