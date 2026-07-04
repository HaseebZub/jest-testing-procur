"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus } from "lucide-react"

interface CreatePODialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreatePO: (po: any) => void
}

export function CreatePODialog({ open, onOpenChange, onCreatePO }: CreatePODialogProps) {
  const [formData, setFormData] = useState({
    vendor: "",
    dueDate: "",
    totalAmount: "",
    items: "",
    status: "pending",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.vendor && formData.dueDate && formData.totalAmount && formData.items) {
      onCreatePO(formData)
      setFormData({ vendor: "", dueDate: "", totalAmount: "", items: "", status: "pending" })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Create PO
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Purchase Order</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vendor">Vendor</Label>
            <Select value={formData.vendor} onValueChange={(value) => setFormData({ ...formData, vendor: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select vendor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TechSupply Inc.">TechSupply Inc.</SelectItem>
                <SelectItem value="Global Parts Co.">Global Parts Co.</SelectItem>
                <SelectItem value="Premium Materials">Premium Materials</SelectItem>
                <SelectItem value="Office Solutions">Office Solutions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">Due Date</Label>
            <Input
              id="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="totalAmount">Total Amount</Label>
            <Input
              id="totalAmount"
              placeholder="$50,000"
              value={formData.totalAmount}
              onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="items">Number of Items</Label>
            <Input
              id="items"
              type="number"
              placeholder="5"
              value={formData.items}
              onChange={(e) => setFormData({ ...formData, items: e.target.value })}
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create PO</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
