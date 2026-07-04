"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { VendorsList } from "@/components/vendors-list"
import { AddVendorDialog } from "@/components/add-vendor-dialog"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

export default function VendorsPage() {
  const [vendors, setVendors] = useState([
    {
      id: 1,
      name: "TechSupply Inc.",
      email: "contact@techsupply.com",
      phone: "+1-555-0101",
      status: "active",
      category: "IT Equipment",
      rating: 4.8,
      orders: 12,
      totalSpend: "$125,000",
    },
    {
      id: 2,
      name: "Global Parts Co.",
      email: "sales@globalparts.com",
      phone: "+1-555-0102",
      status: "active",
      category: "Industrial Parts",
      rating: 4.5,
      orders: 8,
      totalSpend: "$89,500",
    },
    {
      id: 3,
      name: "Office Solutions",
      email: "info@officesolutions.com",
      phone: "+1-555-0103",
      status: "inactive",
      category: "Office Supplies",
      rating: 4.2,
      orders: 3,
      totalSpend: "$12,300",
    },
    {
      id: 4,
      name: "Premium Materials",
      email: "procurement@premiummat.com",
      phone: "+1-555-0104",
      status: "active",
      category: "Raw Materials",
      rating: 4.9,
      orders: 15,
      totalSpend: "$245,600",
    },
  ])

  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const filteredVendors = vendors.filter(
    (vendor) =>
      vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.category.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddVendor = (newVendor: any) => {
    const vendor = {
      ...newVendor,
      id: Math.max(...vendors.map((v) => v.id), 0) + 1,
      orders: 0,
      totalSpend: "$0",
      rating: 0,
    }
    setVendors([...vendors, vendor])
    setIsDialogOpen(false)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vendors</h1>
            <p className="text-muted-foreground mt-2">Manage and monitor your vendor relationships</p>
          </div>
          <AddVendorDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onAddVendor={handleAddVendor} />
        </div>

        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search vendors by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <VendorsList vendors={filteredVendors} />
      </div>
    </DashboardLayout>
  )
}
