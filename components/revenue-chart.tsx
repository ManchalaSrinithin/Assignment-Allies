"use client"

import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { convertCurrency, formatCurrency, type Currency } from "@/lib/currency"

interface ChartData {
  name: string
  revenue: number
  currency: Currency
  growth?: number
}

interface RevenueChartProps {
  data?: ChartData[]
  showYearlyAggregation?: boolean
}

export default function RevenueChart({ data = [], showYearlyAggregation = false }: RevenueChartProps) {
  const [displayCurrency, setDisplayCurrency] = useState<Currency>("USD")
  const [chartType, setChartType] = useState("bar")

  // If no data provided, show empty state
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[400px] text-muted-foreground">
        <div className="text-center">
          <p className="text-lg font-medium">No revenue data available</p>
          <p className="text-sm">Add transactions to see revenue trends</p>
        </div>
      </div>
    )
  }

  const convertDataToCurrency = (chartData: ChartData[], targetCurrency: Currency) => {
    return chartData.map((item) => ({
      ...item,
      convertedRevenue: convertCurrency(item.revenue, item.currency, targetCurrency),
      originalRevenue: item.revenue,
      originalCurrency: item.currency,
    }))
  }

  const convertedData = convertDataToCurrency(data, displayCurrency)

  const getYearlyTotal = (chartData: typeof convertedData) => {
    return chartData.reduce((sum, item) => sum + item.convertedRevenue, 0)
  }

  const getYearlyAverage = (chartData: typeof convertedData) => {
    return getYearlyTotal(chartData) / chartData.length
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload
      const yearlyTotal = showYearlyAggregation ? getYearlyTotal(convertedData) : null
      const yearlyAverage = showYearlyAggregation ? getYearlyAverage(convertedData) : null

      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <div className="font-medium">{item.name}</div>
          <div className="text-[0.70rem] uppercase text-muted-foreground">Revenue</div>
          <div className="font-bold text-muted-foreground">
            {formatCurrency(item.convertedRevenue, displayCurrency)}
          </div>
          <div className="text-[0.70rem] text-muted-foreground">
            Original: {formatCurrency(item.originalRevenue, item.originalCurrency)}
          </div>
          {item.growth !== undefined && (
            <>
              <div className="text-[0.70rem] uppercase text-muted-foreground">Growth</div>
              <div className={`font-bold ${item.growth >= 0 ? "text-green-600" : "text-red-600"}`}>
                {item.growth >= 0 ? "+" : ""}
                {item.growth}%
              </div>
            </>
          )}
          {showYearlyAggregation && yearlyTotal && yearlyAverage && (
            <div className="border-t pt-2 mt-2">
              <div className="text-[0.70rem] uppercase text-muted-foreground">Yearly Analysis</div>
              <div className="text-xs text-muted-foreground">Total: {formatCurrency(yearlyTotal, displayCurrency)}</div>
              <div className="text-xs text-muted-foreground">
                Average: {formatCurrency(yearlyAverage, displayCurrency)}
              </div>
            </div>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Select value={displayCurrency} onValueChange={(value: Currency) => setDisplayCurrency(value)}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="GBP">GBP</SelectItem>
              <SelectItem value="INR">INR</SelectItem>
            </SelectContent>
          </Select>

          <Select value={chartType} onValueChange={setChartType}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bar">Bar</SelectItem>
              <SelectItem value="line">Line</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="h-[400px]">
        {chartType === "bar" ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={convertedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => formatCurrency(value, displayCurrency)} width={100} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="convertedRevenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </RechartsBarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart data={convertedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => formatCurrency(value, displayCurrency)} width={100} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="convertedRevenue"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
