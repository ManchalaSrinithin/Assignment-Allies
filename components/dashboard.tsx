"use client"

import { useState, useEffect } from "react"
import { Calendar, DollarSign, Home, LineChart, Plus, Search, Settings, Users, Moon, Sun } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTheme } from "next-themes"

import ProjectsTable from "@/components/projects-table"
import TeamEarningsChart from "@/components/team-earnings-chart"
import RevenueChart from "@/components/revenue-chart"
import TeamEarningsTable from "@/components/team-earnings-table"
import { AddProjectDialog } from "@/components/add-project-dialog"
import FinancialsPage from "@/components/financials-page"
import TeamPage from "@/components/team-page"
import SettingsPage from "@/components/settings-page"
import { convertCurrency, formatCurrency, type Currency } from "@/lib/currency"

export default function Dashboard() {
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { theme, setTheme } = useTheme()

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/analytics/overview', {
          headers: {
            'Authorization': 'Bearer dummy-token'
          }
        })
        
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data')
        }
        
        const data = await response.json()
        setDashboardData(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-red-600 mb-4">Error loading dashboard</p>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  // Get data from dashboardData or use defaults
  const totalRevenueUSD = dashboardData?.totalRevenue || 0
  const totalRevenueINR = convertCurrency(totalRevenueUSD, "USD", "INR")
  const activeProjectsCount = dashboardData?.activeProjects || 0
  const uniqueClientsCount = dashboardData?.totalClients || 0
  const totalUsers = dashboardData?.totalUsers || 0

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <div className="flex items-center gap-2">
          <LineChart className="h-6 w-6" />
          <span className="text-lg font-semibold">Assignment Allies</span>
        </div>
        <nav className="hidden flex-1 items-center gap-6 text-sm md:flex">
          <button
            onClick={() => setActiveTab("overview")}
            className={`font-medium transition-colors hover:text-primary ${activeTab === "overview" ? "text-primary" : ""}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("projects")}
            className={`font-medium transition-colors hover:text-primary ${activeTab === "projects" ? "text-primary" : ""}`}
          >
            Projects
          </button>
          <button
            onClick={() => setActiveTab("financials")}
            className={`font-medium transition-colors hover:text-primary ${activeTab === "financials" ? "text-primary" : ""}`}
          >
            Financials
          </button>
          <button
            onClick={() => setActiveTab("team")}
            className={`font-medium transition-colors hover:text-primary ${activeTab === "team" ? "text-primary" : ""}`}
          >
            Team
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`font-medium transition-colors hover:text-primary ${activeTab === "settings" ? "text-primary" : ""}`}
          >
            Settings
          </button>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <form className="hidden md:block">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search..." className="w-64 rounded-lg bg-background pl-8" />
            </div>
          </form>
          <Button size="sm" className="rounded-full" onClick={() => setIsAddProjectOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add New
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder-user.jpg" alt="User" />
                  <AvatarFallback>AA</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveTab("settings")}>Settings</DropdownMenuItem>
              <DropdownMenuItem>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden w-64 border-r bg-muted/40 md:block">
          <div className="flex h-full flex-col gap-2 p-4">
            <div className="flex h-12 items-center px-4">
              <span className="text-lg font-semibold">Dashboard</span>
            </div>
            <div className="flex flex-col gap-1">
              <Button
                variant={activeTab === "overview" ? "default" : "ghost"}
                className="justify-start gap-2"
                onClick={() => setActiveTab("overview")}
              >
                <Home className="h-4 w-4" />
                Overview
              </Button>
              <Button
                variant={activeTab === "projects" ? "default" : "ghost"}
                className="justify-start gap-2"
                onClick={() => setActiveTab("projects")}
              >
                <Calendar className="h-4 w-4" />
                Projects
              </Button>
              <Button
                variant={activeTab === "financials" ? "default" : "ghost"}
                className="justify-start gap-2"
                onClick={() => setActiveTab("financials")}
              >
                <DollarSign className="h-4 w-4" />
                Financials
              </Button>
              <Button
                variant={activeTab === "team" ? "default" : "ghost"}
                className="justify-start gap-2"
                onClick={() => setActiveTab("team")}
              >
                <Users className="h-4 w-4" />
                Team
              </Button>
              <Button
                variant={activeTab === "settings" ? "default" : "ghost"}
                className="justify-start gap-2"
                onClick={() => setActiveTab("settings")}
              >
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </div>
          </div>
        </aside>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {activeTab === "overview" && (
            <div className="grid gap-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
                  <p className="text-muted-foreground">Track your projects, finances, and team performance.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Projects</SelectItem>
                      <SelectItem value="not-started">Not Started</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-6 md:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue (INR)</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(totalRevenueINR, "INR")}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      <div>
                        {formatCurrency(totalRevenueUSD, "USD")} •{" "}
                        {formatCurrency(convertCurrency(totalRevenueUSD, "USD", "GBP"), "GBP")}
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{activeProjectsCount}</div>
                    <p className="text-xs text-muted-foreground">Currently in progress</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{totalUsers}</div>
                    <p className="text-xs text-muted-foreground">Active team members</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Clients</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{uniqueClientsCount}</div>
                    <p className="text-xs text-muted-foreground">Unique clients</p>
                  </CardContent>
                </Card>
              </div>
              <Tabs defaultValue="projects">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="projects">Recent Projects</TabsTrigger>
                  <TabsTrigger value="financials">Revenue Trends</TabsTrigger>
                  <TabsTrigger value="team">Team Performance</TabsTrigger>
                </TabsList>
                <TabsContent value="projects" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Projects</CardTitle>
                      <CardDescription>Latest project updates and status.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ProjectsTable statusFilter={statusFilter} />
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="financials" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Revenue Overview</CardTitle>
                      <CardDescription>Monthly and yearly revenue trends with aggregated analysis.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[400px]">
                      <RevenueChart 
                        data={dashboardData?.revenueData || []} 
                        showYearlyAggregation={true} 
                      />
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="team" className="mt-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>Team Earnings</CardTitle>
                        <CardDescription>Earnings breakdown by team member.</CardDescription>
                      </CardHeader>
                      <CardContent className="h-[300px]">
                        <TeamEarningsChart data={dashboardData?.teamEarnings || []} />
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle>Team Performance</CardTitle>
                        <CardDescription>Projects and earnings per team member.</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <TeamEarningsTable data={dashboardData?.teamEarnings || []} />
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
          {activeTab === "projects" && (
            <div className="grid gap-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
                  <p className="text-muted-foreground">Manage and track all your freelancing projects.</p>
                </div>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>Project Management</CardTitle>
                  <CardDescription>Complete project tracking with payment history and team management.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ProjectsTable statusFilter={statusFilter} />
                </CardContent>
              </Card>
            </div>
          )}
          {activeTab === "financials" && <FinancialsPage />}
          {activeTab === "team" && <TeamPage />}
          {activeTab === "settings" && <SettingsPage />}
        </main>
      </div>
      <AddProjectDialog open={isAddProjectOpen} onOpenChange={setIsAddProjectOpen} />
    </div>
  )
}
