"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, CreditCard, Wallet, Plus } from "lucide-react"
import RevenueChart from "@/components/revenue-chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { convertCurrency, formatCurrency, type Currency } from "@/lib/currency"

// Sample financial data with multi-currency support
const financialData = {
  totalRevenue: { amount: 45231.89, currency: "USD" as Currency, growth: 20.1 },
  monthlyRevenue: { amount: 8500, currency: "USD" as Currency, growth: 15.3 },
  pendingPayments: { amount: 9500, currency: "GBP" as Currency, count: 3 },
  expenses: { amount: 8500, currency: "USD" as Currency, growth: -5.2 },
}

const recentTransactions = [
  {
    id: "TXN-001",
    project: "Website Redesign",
    client: "Acme Corp",
    amount: 2600,
    currency: "USD" as Currency,
    date: "2023-10-15",
    status: "Completed",
    method: "Bank Transfer",
  },
  {
    id: "TXN-002",
    project: "Mobile App",
    client: "TechStart Inc",
    amount: 3167,
    currency: "GBP" as Currency,
    date: "2023-10-12",
    status: "Pending",
    method: "PayPal",
  },
  {
    id: "TXN-003",
    project: "Brand Identity",
    client: "Green Foods",
    amount: 316540,
    currency: "INR" as Currency,
    date: "2023-10-10",
    status: "Completed",
    method: "Wire Transfer",
  },
]

const monthlyGrowthData = [
  { month: "Jan", revenue: 4000, currency: "USD" as Currency, growth: 12.5 },
  { month: "Feb", revenue: 2370, currency: "GBP" as Currency, growth: -25.0 },
  { month: "Mar", revenue: 416500, currency: "INR" as Currency, growth: 66.7 },
  { month: "Apr", revenue: 4500, currency: "USD" as Currency, growth: -10.0 },
  { month: "May", revenue: 4740, currency: "GBP" as Currency, growth: 33.3 },
  { month: "Jun", revenue: 458150, currency: "INR" as Currency, growth: -8.3 },
  { month: "Jul", revenue: 7000, currency: "USD" as Currency, growth: 27.3 },
  { month: "Aug", revenue: 6320, currency: "GBP" as Currency, growth: 14.3 },
  { month: "Sep", revenue: 624750, currency: "INR" as Currency, growth: -6.3 },
  { month: "Oct", revenue: 9000, currency: "USD" as Currency, growth: 20.0 },
]

interface ExpenseEntry {
  id: string
  description: string
  amount: number
  currency: Currency
  date: string
  category: string
}

function AddExpenseDialog() {
  const [open, setOpen] = useState(false)
  const [expense, setExpense] = useState({
    description: "",
    amount: "",
    currency: "USD" as Currency,
    date: new Date().toISOString().split("T")[0],
    category: "",
  })

  const handleSubmit = () => {
    console.log("Adding expense:", expense)
    // Here you would save the expense
    setOpen(false)
    setExpense({
      description: "",
      amount: "",
      currency: "USD",
      date: new Date().toISOString().split("T")[0],
      category: "",
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Expense</DialogTitle>
          <DialogDescription>Record a new business expense</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={expense.description}
              onChange={(e) => setExpense({ ...expense, description: e.target.value })}
              placeholder="Enter expense description"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                value={expense.amount}
                onChange={(e) => setExpense({ ...expense, amount: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={expense.currency}
                onValueChange={(value: Currency) => setExpense({ ...expense, currency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="INR">INR</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={expense.category} onValueChange={(value) => setExpense({ ...expense, category: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="software">Software & Tools</SelectItem>
                <SelectItem value="hardware">Hardware</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="travel">Travel</SelectItem>
                <SelectItem value="office">Office Supplies</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={expense.date}
              onChange={(e) => setExpense({ ...expense, date: e.target.value })}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Add Expense</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function FinancialsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("monthly")
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>("USD")

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Financial Dashboard</h1>
          <p className="text-muted-foreground">Track revenue, expenses, and financial performance.</p>
        </div>
        <div className="flex items-center gap-2">
          <AddExpenseDialog />
          <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USD">USD ($)</SelectItem>
              <SelectItem value="GBP">GBP (£)</SelectItem>
              <SelectItem value="INR">INR (₹)</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                convertCurrency(
                  financialData.totalRevenue.amount,
                  financialData.totalRevenue.currency,
                  selectedCurrency,
                ),
                selectedCurrency,
              )}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-500" />+{financialData.totalRevenue.growth}% from last
              month
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              <div>
                USD:{" "}
                {formatCurrency(
                  convertCurrency(financialData.totalRevenue.amount, financialData.totalRevenue.currency, "USD"),
                  "USD",
                )}
              </div>
              <div>
                GBP:{" "}
                {formatCurrency(
                  convertCurrency(financialData.totalRevenue.amount, financialData.totalRevenue.currency, "GBP"),
                  "GBP",
                )}
              </div>
              <div>
                INR:{" "}
                {formatCurrency(
                  convertCurrency(financialData.totalRevenue.amount, financialData.totalRevenue.currency, "INR"),
                  "INR",
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                convertCurrency(
                  financialData.monthlyRevenue.amount,
                  financialData.monthlyRevenue.currency,
                  selectedCurrency,
                ),
                selectedCurrency,
              )}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-500" />+{financialData.monthlyRevenue.growth}% from last
              month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                convertCurrency(
                  financialData.pendingPayments.amount,
                  financialData.pendingPayments.currency,
                  selectedCurrency,
                ),
                selectedCurrency,
              )}
            </div>
            <p className="text-xs text-muted-foreground">{financialData.pendingPayments.count} pending invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                convertCurrency(financialData.expenses.amount, financialData.expenses.currency, selectedCurrency),
                selectedCurrency,
              )}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 mr-1 text-green-500" />
              {financialData.expenses.growth}% from last month
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Revenue Overview</TabsTrigger>
          <TabsTrigger value="transactions">Recent Transactions</TabsTrigger>
          <TabsTrigger value="growth">Growth Analysis</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trends</CardTitle>
              <CardDescription>
                Monthly and yearly revenue analysis with value tooltips and currency conversion
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[400px]">
              <RevenueChart />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Latest payment transactions and their status with multi-currency support
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Conversions</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">{transaction.id}</TableCell>
                      <TableCell>{transaction.project}</TableCell>
                      <TableCell>{transaction.client}</TableCell>
                      <TableCell className="font-bold">
                        {formatCurrency(transaction.amount, transaction.currency)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <div>
                          USD: {formatCurrency(convertCurrency(transaction.amount, transaction.currency, "USD"), "USD")}
                        </div>
                        <div>
                          GBP: {formatCurrency(convertCurrency(transaction.amount, transaction.currency, "GBP"), "GBP")}
                        </div>
                        <div>
                          INR: {formatCurrency(convertCurrency(transaction.amount, transaction.currency, "INR"), "INR")}
                        </div>
                      </TableCell>
                      <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                      <TableCell>{transaction.method}</TableCell>
                      <TableCell>
                        <Badge variant={transaction.status === "Completed" ? "success" : "secondary"}>
                          {transaction.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="growth" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Growth Analysis</CardTitle>
              <CardDescription>Revenue growth rates and trends over time with multi-currency data</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>USD Equivalent</TableHead>
                    <TableHead>GBP Equivalent</TableHead>
                    <TableHead>INR Equivalent</TableHead>
                    <TableHead>Growth Rate</TableHead>
                    <TableHead>Trend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthlyGrowthData.map((data) => (
                    <TableRow key={data.month}>
                      <TableCell className="font-medium">{data.month}</TableCell>
                      <TableCell className="font-bold">{formatCurrency(data.revenue, data.currency)}</TableCell>
                      <TableCell>
                        {formatCurrency(convertCurrency(data.revenue, data.currency, "USD"), "USD")}
                      </TableCell>
                      <TableCell>
                        {formatCurrency(convertCurrency(data.revenue, data.currency, "GBP"), "GBP")}
                      </TableCell>
                      <TableCell>
                        {formatCurrency(convertCurrency(data.revenue, data.currency, "INR"), "INR")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {data.growth > 0 ? (
                            <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                          ) : (
                            <TrendingDown className="h-4 w-4 mr-1 text-red-500" />
                          )}
                          {Math.abs(data.growth)}%
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={data.growth > 0 ? "success" : "destructive"}>
                          {data.growth > 0 ? "Positive" : "Negative"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expense Management</CardTitle>
              <CardDescription>Track and manage business expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No expenses recorded yet</p>
                <AddExpenseDialog />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
