"use client"

import { Cell, Pie, PieChart as RechartsPieChart } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

// Sample data for team earnings
const data = [
  { name: "Alex Johnson", value: 15200, color: "#3b82f6" },
  { name: "Sarah Williams", value: 12800, color: "#10b981" },
  { name: "Michael Brown", value: 18500, color: "#6366f1" },
  { name: "Emily Davis", value: 9300, color: "#f59e0b" },
  { name: "David Wilson", value: 14200, color: "#ec4899" },
  { name: "Jessica Miller", value: 8500, color: "#8b5cf6" },
]

export default function TeamEarningsChart() {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  return (
    <ChartContainer>
      <RechartsPieChart margin={{ top: 20, right: 10, left: 10, bottom: 20 }}>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
          nameKey="name"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          labelLine={false}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <ChartTooltip
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              return (
                <ChartTooltipContent>
                  <div className="font-medium">{payload[0].name}</div>
                  <div className="text-[0.70rem] uppercase text-muted-foreground">Earnings</div>
                  <div className="font-bold text-muted-foreground">{formatCurrency(payload[0].value as number)}</div>
                </ChartTooltipContent>
              )
            }
            return null
          }}
        />
      </RechartsPieChart>
    </ChartContainer>
  )
}
