"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Eye } from "lucide-react"

interface Invoice {
  id: string
  amount: string
  dueDate: string
  status: "pending" | "paid" | "overdue"
  submittedDate: string
}

interface InvoicesListProps {
  invoices: Invoice[]
}

export function InvoicesList({ invoices }: InvoicesListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
      case "pending":
        return "bg-amber-500/20 text-amber-300 border-amber-500/30"
      case "overdue":
        return "bg-red-500/20 text-red-300 border-red-500/30"
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30"
    }
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <h2 className="text-lg font-bold text-white mb-6">Invoices</h2>
      <div className="space-y-3">
        {invoices.map((invoice) => (
          <div
            key={invoice.id}
            className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-all hover:bg-slate-800/70"
          >
            <div className="flex-1">
              <p className="font-medium text-white">{invoice.id}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                <span className="font-semibold text-white">{invoice.amount}</span>
                <span>Due: {invoice.dueDate}</span>
                <span className="text-xs">Submitted {invoice.submittedDate}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={`${getStatusColor(invoice.status)} border`}>{invoice.status}</Badge>
              <Button size="sm" variant="ghost" className="text-slate-400 hover:text-white hover:bg-slate-700">
                <Eye className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" className="text-slate-400 hover:text-white hover:bg-slate-700">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
