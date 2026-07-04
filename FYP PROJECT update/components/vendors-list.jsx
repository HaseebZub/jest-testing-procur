"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Star, Mail, Phone, Edit2, Trash2 } from "lucide-react"

interface Vendor {
  id: number
  name: string
  email: string
  phone: string
  status: "active" | "inactive"
  category: string
  rating: number
  orders: number
  totalSpend: string
}

interface VendorsListProps {
  vendors: Vendor[]
}

export function VendorsList({ vendors }: VendorsListProps) {
  return (
    <div className="grid grid-cols-1 gap-4">
      {vendors.length === 0 ? (
        <div className="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-8">
          <div className="text-center py-12">
            <p className="text-slate-400">No vendors found</p>
          </div>
        </div>
      ) : (
        vendors.map((vendor) => (
          <div key={vendor.id} className="rounded-xl border border-slate-700 hover:border-slate-600 transition-all bg-gradient-to-br from-slate-900 to-slate-800 p-6 group hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-white">{vendor.name}</h3>
                  <Badge className={`${vendor.status === "active" ? "bg-teal-500/20 text-teal-300 border-teal-500/30" : "bg-slate-500/20 text-slate-300 border-slate-500/30"} border`}>{vendor.status}</Badge>
                  <Badge className="bg-slate-800 text-slate-300 border border-slate-600">{vendor.category}</Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-400">{vendor.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-400">{vendor.phone}</span>
                  </div>
                  <div className="text-sm">
                    <p className="text-slate-500">Orders</p>
                    <p className="font-semibold text-white">{vendor.orders}</p>
                  </div>
                  <div className="text-sm">
                    <p className="text-slate-500">Total Spend</p>
                    <p className="font-semibold text-white">{vendor.totalSpend}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(vendor.rating) ? "fill-amber-400 text-amber-400" : "text-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-slate-400">{vendor.rating}/5.0</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300 hover:bg-red-950/50">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
