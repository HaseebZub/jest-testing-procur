"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { RFQsList } from "@/components/rfqs-list"
import { CreateRFQDialog } from "@/components/create-rfq-dialog"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default function RFQsPage() {
  const [rfqs, setRfqs] = useState([
    {
      id: "RFQ-2024-001",
      title: "Office Supplies - Q4 2024",
      description: "Request for quotation for office supplies including paper, pens, and folders",
      status: "open",
      createdDate: "2024-10-15",
      dueDate: "2024-10-25",
      budget: "$50,000",
      bidsReceived: 5,
      vendors: ["TechSupply Inc.", "Global Parts Co.", "Office Solutions"],
    },
    {
      id: "RFQ-2024-002",
      title: "IT Equipment - Laptops",
      description: "Request for quotation for 50 enterprise laptops with warranty",
      status: "closed",
      createdDate: "2024-10-10",
      dueDate: "2024-10-20",
      budget: "$150,000",
      bidsReceived: 3,
      vendors: ["TechSupply Inc.", "Premium Materials"],
    },
    {
      id: "RFQ-2024-003",
      title: "Raw Materials - Steel",
      description: "Request for quotation for industrial steel materials",
      status: "open",
      createdDate: "2024-10-18",
      dueDate: "2024-10-28",
      budget: "$200,000",
      bidsReceived: 2,
      vendors: ["Global Parts Co.", "Premium Materials"],
    },
  ])

  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const filteredRfqs = rfqs.filter(
    (rfq) =>
      rfq.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rfq.id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleCreateRFQ = (newRfq: any) => {
    const rfq = {
      ...newRfq,
      id: `RFQ-2024-${String(rfqs.length + 1).padStart(3, "0")}`,
      createdDate: new Date().toISOString().split("T")[0],
      bidsReceived: 0,
      vendors: [],
    }
    setRfqs([rfq, ...rfqs])
    setIsDialogOpen(false)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Requests for Quotation</h1>
            <p className="text-muted-foreground mt-2">Create and manage RFQs, track bids from vendors</p>
          </div>
          <CreateRFQDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onCreateRFQ={handleCreateRFQ} />
        </div>

        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search RFQs by title or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <RFQsList rfqs={filteredRfqs} />
      </div>
    </DashboardLayout>
  )
}
