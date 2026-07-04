"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, DollarSign, Users, ChevronRight } from "lucide-react"

interface RFQ {
  id: string
  title: string
  description: string
  status: "open" | "closed" | "awarded"
  createdDate: string
  dueDate: string
  budget: string
  bidsReceived: number
  vendors: string[]
}

interface RFQsListProps {
  rfqs: RFQ[]
}

export function RFQsList({ rfqs }: RFQsListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-teal-500/20 text-teal-300 border-teal-500/30"
      case "closed":
        return "bg-slate-500/20 text-slate-300 border-slate-500/30"
      case "awarded":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30"
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {rfqs.length === 0 ? (
        <div className="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-8">
          <div className="text-center py-12">
            <p className="text-slate-400">No RFQs found</p>
          </div>
        </div>
      ) : (
        rfqs.map((rfq) => (
          <div key={rfq.id} className="rounded-xl border border-slate-700 hover:border-slate-600 transition-all bg-gradient-to-br from-slate-900 to-slate-800 p-6 group hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-white">{rfq.title}</h3>
                  <Badge className={`${getStatusColor(rfq.status)} border`}>{rfq.status}</Badge>
                </div>
                <p className="text-sm text-slate-400 mb-4">{rfq.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-slate-500">Due</p>
                      <p className="font-medium text-white">{rfq.dueDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-slate-500">Budget</p>
                      <p className="font-medium text-white">{rfq.budget}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-slate-500">Bids</p>
                      <p className="font-medium text-white">{rfq.bidsReceived}</p>
                    </div>
                  </div>
                  <div className="text-sm">
                    <p className="text-xs text-slate-500">Vendors</p>
                    <p className="font-medium text-white">{rfq.vendors.length}</p>
                  </div>
                </div>
              </div>

              <Link href={`/rfqs/${rfq.id}`}>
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
