"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock } from "lucide-react"

interface Bid {
  id: number
  vendor: string
  totalPrice: string
  deliveryDays: number
  submittedDate: string
  status: "submitted" | "accepted" | "rejected"
}

interface BidsListProps {
  bids: Bid[]
}

export function BidsList({ bids }: BidsListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "submitted":
        return "bg-teal-500/20 text-teal-300 border-teal-500/30"
      case "accepted":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
      case "rejected":
        return "bg-red-500/20 text-red-300 border-red-500/30"
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30"
    }
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <h2 className="text-lg font-bold text-white mb-6">Bids Received</h2>
      <div className="space-y-3">
        {bids.map((bid) => (
          <div
            key={bid.id}
            className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-all hover:bg-slate-800/70"
          >
            <div className="flex-1">
              <p className="font-medium text-white">{bid.vendor}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                <span className="font-semibold text-white">{bid.totalPrice}</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{bid.deliveryDays} days delivery</span>
                </div>
                <span className="text-xs">Submitted {bid.submittedDate}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={`${getStatusColor(bid.status)} border`}>{bid.status}</Badge>
              {bid.status === "submitted" && (
                <Button size="sm" variant="outline" className="text-slate-300 border-slate-600 hover:bg-slate-800">
                  Review
                </Button>
              )}
              {bid.status === "submitted" && (
                <Button size="sm" className="gap-1 bg-teal-600 hover:bg-teal-700 text-white">
                  <CheckCircle className="w-4 h-4" />
                  Accept
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
