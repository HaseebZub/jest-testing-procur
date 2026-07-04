"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { POsList } from "@/components/pos-list"
import { CreatePODialog } from "@/components/create-po-dialog"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function PurchaseOrdersPage() {
  const [pos, setPos] = useState([
    {
      id: "PO-2024-001",
      vendor: "TechSupply Inc.",
      status: "approved",
      createdDate: "2024-10-15",
      dueDate: "2024-10-25",
      totalAmount: "$48,500",
      items: 3,
      paymentStatus: "pending",
    },
    {
      id: "PO-2024-002",
      vendor: "Global Parts Co.",
      status: "pending",
      createdDate: "2024-10-18",
      dueDate: "2024-10-28",
      totalAmount: "$89,200",
      items: 5,
      paymentStatus: "pending",
    },
    {
      id: "PO-2024-003",
      vendor: "Premium Materials",
      status: "delivered",
      createdDate: "2024-10-10",
      dueDate: "2024-10-20",
      totalAmount: "$125,600",
      items: 2,
      paymentStatus: "paid",
    },
    {
      id: "PO-2024-004",
      vendor: "Office Solutions",
      status: "approved",
      createdDate: "2024-10-12",
      dueDate: "2024-10-22",
      totalAmount: "$12,300",
      items: 4,
      paymentStatus: "pending",
    },
  ])

  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const filteredPos = pos.filter((po) => {
    const matchesSearch =
      po.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      po.vendor.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || po.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleCreatePO = (newPo) => {
    const po = {
      ...newPo,
      id: `PO-2024-${String(pos.length + 1).padStart(3, "0")}`,
      createdDate: new Date().toISOString().split("T")[0],
      paymentStatus: "pending",
    }
    setPos([po, ...pos])
    setIsDialogOpen(false)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Purchase Orders</h1>
            <p className="text-muted-foreground mt-2">
              Create and manage purchase orders and track payments
            </p>
          </div>
          <CreatePODialog
            open={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            onCreatePO={handleCreatePO}
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by PO number or vendor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <POsList pos={filteredPos} />
      </div>
    </DashboardLayout>
  )
}
