"use client"

import { Cell, Pie, PieChart as RechartsPieChart } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface TeamEarningsData {
  name: string
  value: number
  color: string
}

interface TeamEarningsChartProps {
  data?: TeamEarningsData[]
}

export default function TeamEarningsChart({ data = [] }: TeamEarningsChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  // If no data, show empty state
  if (!data || data.length === 0) {
    return (
      <ChartContainer>
        <div className="flex items-center justify-center h-64 text-muted-foreground">
          <p>No team earnings data available</p>
        </div>
      </ChartContainer>
    )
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
