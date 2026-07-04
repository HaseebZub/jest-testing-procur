"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { RFQDetails } from "@/components/rfq-details"
import { BidsList } from "@/components/bids-list"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function RFQDetailPage({ params }: { params: { id: string } }) {
  // Mock data - in a real app, this would be fetched based on params.id
  const rfq = {
    id: "RFQ-2024-001",
    title: "Office Supplies - Q4 2024",
    description: "Request for quotation for office supplies including paper, pens, and folders",
    status: "open",
    createdDate: "2024-10-15",
    dueDate: "2024-10-25",
    budget: "$50,000",
    items: [
      { id: 1, description: "A4 Paper (500 sheets)", quantity: 100, unit: "reams", estimatedPrice: "$5" },
      { id: 2, description: "Ballpoint Pens (Box of 50)", quantity: 50, unit: "boxes", estimatedPrice: "$25" },
      { id: 3, description: "File Folders", quantity: 200, unit: "units", estimatedPrice: "$0.50" },
    ],
    bids: [
      {
        id: 1,
        vendor: "TechSupply Inc.",
        totalPrice: "$48,500",
        deliveryDays: 5,
        submittedDate: "2024-10-20",
        status: "submitted",
      },
      {
        id: 2,
        vendor: "Global Parts Co.",
        totalPrice: "$49,200",
        deliveryDays: 7,
        submittedDate: "2024-10-21",
        status: "submitted",
      },
      {
        id: 3,
        vendor: "Office Solutions",
        totalPrice: "$47,800",
        deliveryDays: 3,
        submittedDate: "2024-10-22",
        status: "submitted",
      },
    ],
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <RFQDetails rfq={rfq} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <BidsList bids={rfq.bids} />
          </div>
          <div>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-base">RFQ Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-semibold text-foreground capitalize">{rfq.status}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="font-semibold text-foreground">{rfq.budget}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Due Date</p>
                  <p className="font-semibold text-foreground">{rfq.dueDate}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Bids Received</p>
                  <p className="font-semibold text-foreground">{rfq.bids.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
