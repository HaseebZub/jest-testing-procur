"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface PODetailsProps {
  po: any
}

export function PODetails({ po }: PODetailsProps) {
  return (
    <Card className="border-border/50">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-foreground">{po.vendor}</h1>
              <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-400">{po.status}</Badge>
            </div>
            <p className="text-muted-foreground">{po.id}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold text-foreground mb-4">Line Items</h3>
          <div className="border border-border/50 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Description</th>
                  <th className="px-4 py-3 text-right font-medium text-foreground">Quantity</th>
                  <th className="px-4 py-3 text-right font-medium text-foreground">Unit Price</th>
                  <th className="px-4 py-3 text-right font-medium text-foreground">Total</th>
                </tr>
              </thead>
              <tbody>
                {po.items.map((item: any) => (
                  <tr key={item.id} className="border-b border-border/50 last:border-0">
                    <td className="px-4 py-3 text-foreground">{item.description}</td>
                    <td className="px-4 py-3 text-right text-foreground">{item.quantity}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{item.unitPrice}</td>
                    <td className="px-4 py-3 text-right font-semibold text-foreground">{item.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
