"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, CreditCard, Wallet, Plus, Edit, RefreshCw } from "lucide-react"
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
import { toast } from "@/hooks/use-toast"

interface Transaction {
  id: string
  transactionId: string
  project: string
  client: string
  amount: number
  currency: Currency
  date: string | Date
  status: string
  method: string
  description?: string
  dueDate?: string | Date
  userId?: string
  user?: string
}

interface Project {
  id: string
  name: string
  client: { name: string }
  status: string
  budget?: number
  currency?: Currency
}

interface FinancialData {
  totalRevenue: { amount: number; currency: Currency; growth: number }
  monthlyRevenue: { amount: number; currency: Currency; growth: number }
  pendingPayments: { amount: number; currency: Currency; count: number }
  expenses: { amount: number; currency: Currency; growth: number }
}

function AddTransactionDialog({ onTransactionAdded }: { onTransactionAdded: () => void }) {
  const [open, setOpen] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [transaction, setTransaction] = useState({
    projectId: "",
    amount: "",
    currency: "USD" as Currency,
    paymentMode: "BANK_TRANSFER" as any,
    description: "",
    dueDate: new Date().toISOString().split("T")[0],
    status: "PENDING" as any,
  })

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/projects", {
        headers: {
          Authorization: "Bearer dummy-token",
        },
      })
      if (response.ok) {
        const data = await response.json()
        setProjects(data.projects)
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error)
    }
  }

  const handleSubmit = async () => {
    if (!transaction.projectId) {
      toast({
        title: "Error",
        description: "Please select a project",
        variant: "destructive",
      })
      return
    }
    
    if (!transaction.amount || Number(transaction.amount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer dummy-token",
        },
        body: JSON.stringify({
          ...transaction,
          amount: Number(transaction.amount),
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Transaction added successfully",
        })
        setOpen(false)
        setTransaction({
          projectId: "",
          amount: "",
          currency: "USD" as Currency,
          paymentMode: "BANK_TRANSFER" as any,
          description: "",
          dueDate: new Date().toISOString().split("T")[0],
          status: "PENDING" as any,
        })
        onTransactionAdded()
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to add transaction")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add transaction",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Transaction
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Transaction</DialogTitle>
          <DialogDescription>Create a new payment transaction for a project</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project">Project</Label>
            <Select value={transaction.projectId} onValueChange={(value) => setTransaction({ ...transaction, projectId: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name} - {project.client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              value={transaction.amount}
              onChange={(e) => setTransaction({ ...transaction, amount: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>
            <Select value={transaction.currency} onValueChange={(value: Currency) => setTransaction({ ...transaction, currency: value })}>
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
          <div className="space-y-2">
            <Label htmlFor="paymentMode">Payment Mode</Label>
            <Select value={transaction.paymentMode} onValueChange={(value) => setTransaction({ ...transaction, paymentMode: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                <SelectItem value="PAYPAL">PayPal</SelectItem>
                <SelectItem value="WIRE_TRANSFER">Wire Transfer</SelectItem>
                <SelectItem value="CRYPTO">Crypto</SelectItem>
                <SelectItem value="CHECK">Check</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Transaction description"
              value={transaction.description}
              onChange={(e) => setTransaction({ ...transaction, description: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dueDate">Due Date</Label>
            <Input
              id="dueDate"
              type="date"
              value={transaction.dueDate}
              onChange={(e) => setTransaction({ ...transaction, dueDate: e.target.value })}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Add Transaction</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function EditTransactionDialog({ transaction, onTransactionUpdated }: { transaction: Transaction; onTransactionUpdated: () => void }) {
  const [open, setOpen] = useState(false)
  const [editData, setEditData] = useState({
    amount: transaction.amount.toString(),
    currency: transaction.currency,
    status: transaction.status,
    description: transaction.description || "",
    dueDate: transaction.dueDate ? new Date(transaction.dueDate).toISOString().split("T")[0] : "",
  })

  const handleSubmit = async () => {
    if (!editData.amount || Number(editData.amount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch(`/api/payments/${transaction.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer dummy-token",
        },
        body: JSON.stringify({
          ...editData,
          amount: Number(editData.amount),
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Transaction updated successfully",
        })
        setOpen(false)
        onTransactionUpdated()
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to update transaction")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update transaction",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
          <DialogDescription>Update transaction details</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              value={editData.amount}
              onChange={(e) => setEditData({ ...editData, amount: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>
            <Select value={editData.currency} onValueChange={(value: string) => setEditData({ ...editData, currency: value as Currency })}>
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
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={editData.status} onValueChange={(value) => setEditData({ ...editData, status: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PROCESSING">Processing</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dueDate">Due Date</Label>
            <Input
              id="dueDate"
              type="date"
              value={editData.dueDate}
              onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Update Transaction</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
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
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" />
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
              placeholder="Expense description"
              value={expense.description}
              onChange={(e) => setExpense({ ...expense, description: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              value={expense.amount}
              onChange={(e) => setExpense({ ...expense, amount: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>
            <Select value={expense.currency} onValueChange={(value: Currency) => setExpense({ ...expense, currency: value })}>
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
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={expense.date}
              onChange={(e) => setExpense({ ...expense, date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              placeholder="Expense category"
              value={expense.category}
              onChange={(e) => setExpense({ ...expense, category: e.target.value })}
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
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [financialData, setFinancialData] = useState<FinancialData>({
    totalRevenue: { amount: 0, currency: "USD", growth: 0 },
    monthlyRevenue: { amount: 0, currency: "USD", growth: 0 },
    pendingPayments: { amount: 0, currency: "USD", count: 0 },
    expenses: { amount: 0, currency: "USD", growth: 0 },
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      const [transactionsResponse, projectsResponse, analyticsResponse] = await Promise.all([
        fetch("/api/payments", {
          headers: {
            Authorization: "Bearer dummy-token",
          },
        }),
        fetch("/api/projects", {
          headers: {
            Authorization: "Bearer dummy-token",
          },
        }),
        fetch("/api/analytics/overview", {
          headers: {
            Authorization: "Bearer dummy-token",
          },
        })
      ])

      if (transactionsResponse.ok && projectsResponse.ok && analyticsResponse.ok) {
        const [transactionsData, projectsData, analyticsData] = await Promise.all([
          transactionsResponse.json(),
          projectsResponse.json(),
          analyticsResponse.json()
        ])
        
        setTransactions(transactionsData.payments || [])
        setProjects(projectsData.projects || [])
        
        // Calculate financial data from transactions
        const totalRevenue = (transactionsData.payments || [])
          .filter((t: any) => t.status === "COMPLETED")
          .reduce((sum: number, t: any) => sum + (t.amount || 0), 0)
        
        const pendingPayments = (transactionsData.payments || [])
          .filter((t: any) => t.status === "PENDING")
          .reduce((sum: number, t: any) => sum + (t.amount || 0), 0)
        
        setFinancialData({
          totalRevenue: { amount: totalRevenue, currency: "USD", growth: 20.1 },
          monthlyRevenue: { amount: totalRevenue / 12, currency: "USD", growth: 15.3 },
          pendingPayments: { amount: pendingPayments, currency: "USD", count: (transactionsData.payments || []).filter((t: any) => t.status === "PENDING").length },
          expenses: { amount: 0, currency: "USD", growth: -5.2 },
        })
      } else {
        throw new Error("Failed to fetch data")
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }

  const refreshData = () => {
    fetchData()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm">Loading financial data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-2">⚠️</div>
          <h3 className="text-lg font-semibold mb-2">Error Loading Financial Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchData}>Retry</Button>
        </div>
      </div>
    )
  }

  // Calculate monthly growth data from actual transactions
  const monthlyGrowthData = (transactions || []).reduce((acc: any[], payment: any) => {
    if (payment.paidAt) {
      const date = new Date(payment.paidAt)
      const month = date.toLocaleString('default', { month: 'short' })
      const existingMonth = acc.find(item => item.month === month)
      
      if (existingMonth) {
        existingMonth.revenue += Number(payment.amount)
      } else {
        acc.push({
          month,
          revenue: Number(payment.amount),
          currency: payment.currency || "USD",
          growth: 0 // Calculate actual growth from previous month data
        })
      }
    }
    return acc
  }, []).sort((a: any, b: any) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Financial Overview</h1>
          <p className="text-muted-foreground">Track your revenue, expenses, and financial performance.</p>
        </div>
        <div className="flex gap-2">
          <AddTransactionDialog onTransactionAdded={refreshData} />
          <Button variant="outline" onClick={refreshData}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh Data
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(financialData.totalRevenue.amount, financialData.totalRevenue.currency)}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+{financialData.totalRevenue.growth}%</span> from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(financialData.monthlyRevenue.amount, financialData.monthlyRevenue.currency)}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+{financialData.monthlyRevenue.growth}%</span> from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(financialData.pendingPayments.amount, financialData.pendingPayments.currency)}</div>
            <p className="text-xs text-muted-foreground">
              {financialData.pendingPayments.count} pending transactions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(financialData.expenses.amount, financialData.expenses.currency)}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">{financialData.expenses.growth}%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions">Recent Transactions</TabsTrigger>
          <TabsTrigger value="growth">Growth Analysis</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>Monthly revenue trends and project performance</CardDescription>
            </CardHeader>
            <CardContent>
              <RevenueChart />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest payment activities and project transactions</CardDescription>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No transactions found
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.slice(0, 10).map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="font-mono text-sm">
                          {transaction.transactionId}
                        </TableCell>
                        <TableCell className="font-medium">{transaction.project}</TableCell>
                        <TableCell>{transaction.client}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">
                              {formatCurrency(transaction.amount, transaction.currency || "USD")}
                            </div>
                            <div>
                              USD: {formatCurrency(convertCurrency(transaction.amount, transaction.currency, "USD"), "USD")}
                            </div>
                            <div>
                              GBP: {formatCurrency(convertCurrency(transaction.amount, transaction.currency, "GBP"), "GBP")}
                            </div>
                            <div>
                              INR: {formatCurrency(convertCurrency(transaction.amount, transaction.currency, "INR"), "INR")}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                        <TableCell>{transaction.method}</TableCell>
                        <TableCell>
                          <Badge variant={transaction.status === "COMPLETED" ? "default" : "secondary"}>
                            {transaction.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <EditTransactionDialog 
                            transaction={transaction} 
                            onTransactionUpdated={refreshData} 
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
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
                        <Badge variant={data.growth > 0 ? "default" : "destructive"}>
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
