"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { SpendAnalysis } from "@/components/spend-analysis"
import { VendorAnalytics } from "@/components/vendor-analytics"
import { ProcurementMetrics } from "@/components/procurement-metrics"
import { CategoryBreakdown } from "@/components/category-breakdown"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

export default function ReportsPage() {
  const [timeRange, setTimeRange] = useState("6m")

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
            <p className="text-muted-foreground mt-2">Comprehensive procurement insights and analytics</p>
          </div>
          <Button className="gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>

        <div className="flex gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1m">Last Month</SelectItem>
              <SelectItem value="3m">Last 3 Months</SelectItem>
              <SelectItem value="6m">Last 6 Months</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="spend">Spend Analysis</TabsTrigger>
            <TabsTrigger value="vendors">Vendor Analytics</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SpendAnalysis />
              <CategoryBreakdown />
            </div>
            <ProcurementMetrics />
          </TabsContent>

          <TabsContent value="spend" className="space-y-6">
            <SpendAnalysis />
          </TabsContent>

          <TabsContent value="vendors" className="space-y-6">
            <VendorAnalytics />
          </TabsContent>

          <TabsContent value="metrics" className="space-y-6">
            <ProcurementMetrics />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
