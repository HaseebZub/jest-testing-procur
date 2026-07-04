"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, DollarSign, Package, ChevronRight } from "lucide-react"

interface PO {
  id: string
  vendor: string
  status: "pending" | "approved" | "delivered"
  createdDate: string
  dueDate: string
  totalAmount: string
  items: number
  paymentStatus: "pending" | "paid" | "partial"
}

interface POsListProps {
  pos: PO[]
}

export function POsList({ pos }: POsListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-500/20 text-amber-300 border-amber-500/30"
      case "approved":
        return "bg-teal-500/20 text-teal-300 border-teal-500/30"
      case "delivered":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30"
    }
  }

  const getPaymentColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
      case "partial":
        return "bg-purple-500/20 text-purple-300 border-purple-500/30"
      case "pending":
        return "bg-amber-500/20 text-amber-300 border-amber-500/30"
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30"
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {pos.length === 0 ? (
        <div className="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-8">
          <div className="text-center py-12">
            <p className="text-slate-400">No purchase orders found</p>
          </div>
        </div>
      ) : (
        pos.map((po) => (
          <div key={po.id} className="rounded-xl border border-slate-700 hover:border-slate-600 transition-all bg-gradient-to-br from-slate-900 to-slate-800 p-6 group hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-white">{po.vendor}</h3>
                  <Badge className={`${getStatusColor(po.status)} border`}>{po.status}</Badge>
                  <Badge className={`${getPaymentColor(po.paymentStatus)} border`}>{po.paymentStatus}</Badge>
                </div>
                <p className="text-sm text-slate-400 mb-4">{po.id}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-slate-500">Due</p>
                      <p className="font-medium text-white">{po.dueDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-slate-500">Amount</p>
                      <p className="font-medium text-white">{po.totalAmount}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Package className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-slate-500">Items</p>
                      <p className="font-medium text-white">{po.items}</p>
                    </div>
                  </div>
                  <div className="text-sm">
                    <p className="text-xs text-slate-500">Created</p>
                    <p className="font-medium text-white">{po.createdDate}</p>
                  </div>
                </div>
              </div>

              <Link href={`/purchase-orders/${po.id}`}>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
