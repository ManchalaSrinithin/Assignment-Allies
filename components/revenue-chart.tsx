"use client"

import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  XAxis,
  YAxis,
} from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { convertCurrency, formatCurrency, type Currency } from "@/lib/currency"

// Enhanced data with multi-currency support
const monthlyData = [
  { name: "Jan", revenue: 4000, currency: "USD" as Currency, growth: 12.5 },
  { name: "Feb", revenue: 2370, currency: "GBP" as Currency, growth: -25.0 },
  { name: "Mar", revenue: 416500, currency: "INR" as Currency, growth: 66.7 },
  { name: "Apr", revenue: 4500, currency: "USD" as Currency, growth: -10.0 },
  { name: "May", revenue: 4740, currency: "GBP" as Currency, growth: 33.3 },
  { name: "Jun", revenue: 458150, currency: "INR" as Currency, growth: -8.3 },
  { name: "Jul", revenue: 7000, currency: "USD" as Currency, growth: 27.3 },
  { name: "Aug", revenue: 6320, currency: "GBP" as Currency, growth: 14.3 },
  { name: "Sep", revenue: 624750, currency: "INR" as Currency, growth: -6.3 },
  { name: "Oct", revenue: 9000, currency: "USD" as Currency, growth: 20.0 },
  { name: "Nov", revenue: 6715, currency: "GBP" as Currency, growth: -5.6 },
  { name: "Dec", revenue: 833000, currency: "INR" as Currency, growth: 17.6 },
]

const yearlyData = [
  { name: "2019", revenue: 45000, currency: "USD" as Currency, growth: 0 },
  { name: "2020", revenue: 41080, currency: "GBP" as Currency, growth: 15.6 },
  { name: "2021", revenue: 5081300, currency: "INR" as Currency, growth: 17.3 },
  { name: "2022", revenue: 78000, currency: "USD" as Currency, growth: 27.9 },
  { name: "2023", revenue: 75050, currency: "GBP" as Currency, growth: 21.8 },
]

interface RevenueChartProps {
  showYearlyAggregation?: boolean
}

export default function RevenueChart({ showYearlyAggregation = false }: RevenueChartProps) {
  const [displayCurrency, setDisplayCurrency] = useState<Currency>("USD")
  const [chartType, setChartType] = useState("bar")

  const convertDataToCurrency = (data: typeof monthlyData, targetCurrency: Currency) => {
    return data.map((item) => ({
      ...item,
      convertedRevenue: convertCurrency(item.revenue, item.currency, targetCurrency),
      originalRevenue: item.revenue,
      originalCurrency: item.currency,
    }))
  }

  const convertedMonthlyData = convertDataToCurrency(monthlyData, displayCurrency)
  const convertedYearlyData = convertDataToCurrency(yearlyData, displayCurrency)

  const getYearlyTotal = (data: typeof convertedMonthlyData) => {
    return data.reduce((sum, item) => sum + item.convertedRevenue, 0)
  }

  const getYearlyAverage = (data: typeof convertedMonthlyData) => {
    return getYearlyTotal(data) / data.length
  }

  const CustomTooltip = ({ active, payload, data }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload
      const yearlyTotal = showYearlyAggregation ? getYearlyTotal(convertedMonthlyData) : null
      const yearlyAverage = showYearlyAggregation ? getYearlyAverage(convertedMonthlyData) : null

      return (
        <ChartTooltipContent>
          <div className="font-medium">{item.name}</div>
          <div className="text-[0.70rem] uppercase text-muted-foreground">Revenue</div>
          <div className="font-bold text-muted-foreground">
            {formatCurrency(item.convertedRevenue, displayCurrency)}
          </div>
          <div className="text-[0.70rem] text-muted-foreground">
            Original: {formatCurrency(item.originalRevenue, item.originalCurrency)}
          </div>
          <div className="text-[0.70rem] uppercase text-muted-foreground">Growth</div>
          <div className={`font-bold ${item.growth >= 0 ? "text-green-600" : "text-red-600"}`}>
            {item.growth >= 0 ? "+" : ""}
            {item.growth}%
          </div>
          {showYearlyAggregation && yearlyTotal && yearlyAverage && (
            <div className="border-t pt-2 mt-2">
              <div className="text-[0.70rem] uppercase text-muted-foreground">Yearly Analysis</div>
              <div className="text-xs text-muted-foreground">Total: {formatCurrency(yearlyTotal, displayCurrency)}</div>
              <div className="text-xs text-muted-foreground">
                Average: {formatCurrency(yearlyAverage, displayCurrency)}
              </div>
            </div>
          )}
        </ChartTooltipContent>
      )
    }
    return null
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Tabs defaultValue="monthly">
          <TabsList>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>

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

      <Tabs defaultValue="monthly" className="h-[350px]">
        <TabsContent value="monthly" className="h-full">
          <ChartContainer>
            {chartType === "bar" ? (
              <RechartsBarChart data={convertedMonthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => formatCurrency(value, displayCurrency)} width={100} />
                <ChartTooltip content={<CustomTooltip />} />
                <Bar dataKey="convertedRevenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </RechartsBarChart>
            ) : (
              <RechartsLineChart data={convertedMonthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => formatCurrency(value, displayCurrency)} width={100} />
                <ChartTooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="convertedRevenue"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </RechartsLineChart>
            )}
          </ChartContainer>
        </TabsContent>

        <TabsContent value="yearly" className="h-full">
          <ChartContainer>
            {chartType === "bar" ? (
              <RechartsBarChart data={convertedYearlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => formatCurrency(value, displayCurrency)} width={100} />
                <ChartTooltip content={<CustomTooltip />} />
                <Bar dataKey="convertedRevenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={60} />
              </RechartsBarChart>
            ) : (
              <RechartsLineChart data={convertedYearlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => formatCurrency(value, displayCurrency)} width={100} />
                <ChartTooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="convertedRevenue"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </RechartsLineChart>
            )}
          </ChartContainer>
        </TabsContent>
      </Tabs>
    </div>
  )
}
