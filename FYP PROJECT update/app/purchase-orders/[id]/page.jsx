"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { PODetails } from "@/components/po-details"
import { InvoicesList } from "@/components/invoices-list"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function PODetailPage({ params }: { params: { id: string } }) {
  // Mock data - in a real app, this would be fetched based on params.id
  const po = {
    id: "PO-2024-001",
    vendor: "TechSupply Inc.",
    status: "approved",
    createdDate: "2024-10-15",
    dueDate: "2024-10-25",
    totalAmount: "$48,500",
    items: [
      { id: 1, description: "Laptop - Dell XPS 15", quantity: 10, unitPrice: "$1,200", total: "$12,000" },
      { id: 2, description: "Monitor - 27 inch 4K", quantity: 10, unitPrice: "$400", total: "$4,000" },
      { id: 3, description: "Keyboard & Mouse Bundle", quantity: 10, unitPrice: "$80", total: "$800" },
    ],
    invoices: [
      {
        id: "INV-2024-001",
        amount: "$24,250",
        dueDate: "2024-10-25",
        status: "pending",
        submittedDate: "2024-10-15",
      },
      {
        id: "INV-2024-002",
        amount: "$24,250",
        dueDate: "2024-11-15",
        status: "pending",
        submittedDate: "2024-10-15",
      },
    ],
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link href="/purchase-orders">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Purchase Orders
          </Button>
        </Link>

        <PODetails po={po} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <InvoicesList invoices={po.invoices} />
          </div>
          <div>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-base">PO Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-semibold text-foreground capitalize">{po.status}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="font-semibold text-foreground text-lg">{po.totalAmount}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Due Date</p>
                  <p className="font-semibold text-foreground">{po.dueDate}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Line Items</p>
                  <p className="font-semibold text-foreground">{po.items.length}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Invoices</p>
                  <p className="font-semibold text-foreground">{po.invoices.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
