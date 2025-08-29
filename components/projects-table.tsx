"use client"

import { useState } from "react"
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, DollarSign, Users, FileText, Edit, Eye, Trash2, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { convertCurrency, formatCurrency, type Currency } from "@/lib/currency"
import { toast } from "@/hooks/use-toast"

// Define the project data type
type Project = {
  id: string
  name: string
  client: string
  startDate: string
  endDate: string
  status: "Not Started" | "In Progress" | "Completed"
  team: {
    name: string
    avatar?: string
  }[]
  earnings: {
    amount: number
    currency: Currency
  }
  paymentMode: string
  paymentId: string
  notes: string
  paymentHistory: {
    date: string
    amount: number
    currency: Currency
    description: string
    paymentMethod: string
    transactionId: string
  }[]
  earningsDistribution: "equal" | "manual"
  manualDistribution?: {
    [memberName: string]: number // percentage
  }
}

// Sample data with enhanced fields
const data: Project[] = [
  {
    id: "PROJ-1234",
    name: "Website Redesign",
    client: "Acme Corp",
    startDate: "2023-05-10",
    endDate: "2023-06-15",
    status: "Completed",
    team: [
      { name: "Alex Johnson", avatar: "/placeholder-user.jpg" },
      { name: "Sarah Williams", avatar: "/placeholder-user.jpg" },
    ],
    earnings: { amount: 5200, currency: "USD" },
    paymentMode: "Bank Transfer",
    paymentId: "TXN-2023-001",
    notes: "Client requested additional revisions. Final payment received.",
    paymentHistory: [
      {
        date: "2023-05-15",
        amount: 2600,
        currency: "USD",
        description: "Initial payment (50%)",
        paymentMethod: "Bank Transfer",
        transactionId: "TXN-2023-001-1",
      },
      {
        date: "2023-06-20",
        amount: 2600,
        currency: "USD",
        description: "Final payment (50%)",
        paymentMethod: "Bank Transfer",
        transactionId: "TXN-2023-001-2",
      },
    ],
    earningsDistribution: "equal",
  },
  {
    id: "PROJ-2345",
    name: "Mobile App Development",
    client: "TechStart Inc",
    startDate: "2023-06-01",
    endDate: "2023-09-30",
    status: "In Progress",
    team: [
      { name: "Michael Brown", avatar: "/placeholder-user.jpg" },
      { name: "Emily Davis", avatar: "/placeholder-user.jpg" },
      { name: "David Wilson", avatar: "/placeholder-user.jpg" },
    ],
    earnings: { amount: 9500, currency: "GBP" },
    paymentMode: "PayPal",
    paymentId: "PP-2023-002",
    notes: "Development in progress. Milestone 2 completed.",
    paymentHistory: [
      {
        date: "2023-06-05",
        amount: 3167,
        currency: "GBP",
        description: "Milestone 1 payment",
        paymentMethod: "PayPal",
        transactionId: "PP-2023-002-1",
      },
      {
        date: "2023-07-15",
        amount: 3167,
        currency: "GBP",
        description: "Milestone 2 payment",
        paymentMethod: "PayPal",
        transactionId: "PP-2023-002-2",
      },
    ],
    earningsDistribution: "manual",
    manualDistribution: {
      "Michael Brown": 50,
      "Emily Davis": 30,
      "David Wilson": 20,
    },
  },
  {
    id: "PROJ-3456",
    name: "Brand Identity",
    client: "Green Foods",
    startDate: "2023-07-15",
    endDate: "2023-08-15",
    status: "Completed",
    team: [{ name: "Jessica Miller", avatar: "/placeholder-user.jpg" }],
    earnings: { amount: 316540, currency: "INR" },
    paymentMode: "Wire Transfer",
    paymentId: "WT-2023-003",
    notes: "Brand guidelines delivered. Client very satisfied.",
    paymentHistory: [
      {
        date: "2023-08-20",
        amount: 316540,
        currency: "INR",
        description: "Full payment on completion",
        paymentMethod: "Wire Transfer",
        transactionId: "WT-2023-003-1",
      },
    ],
    earningsDistribution: "equal",
  },
]

interface ManualDistributionDialogProps {
  project: Project
  onSave: (distribution: { [memberName: string]: number }) => void
}

function ManualDistributionDialog({ project, onSave }: ManualDistributionDialogProps) {
  const [distribution, setDistribution] = useState(
    project.manualDistribution || project.team.reduce((acc, member) => ({ ...acc, [member.name]: 0 }), {}),
  )
  const [open, setOpen] = useState(false)

  const totalPercentage = Object.values(distribution).reduce((sum, val) => sum + val, 0)

  const handleSave = () => {
    if (totalPercentage === 100) {
      onSave(distribution)
      setOpen(false)
      toast({
        title: "Distribution Updated",
        description: "Manual earnings distribution has been saved successfully.",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <DollarSign className="h-4 w-4 mr-2" />
          Manual Distribution
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manual Earnings Distribution</DialogTitle>
          <DialogDescription>
            Set percentage distribution for each team member. Total must equal 100%.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {project.team.map((member) => (
            <div key={member.name} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                  <AvatarFallback className="text-xs">
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{member.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={distribution[member.name] || 0}
                  onChange={(e) =>
                    setDistribution({
                      ...distribution,
                      [member.name]: Number(e.target.value),
                    })
                  }
                  className="w-20"
                />
                <span className="text-sm">%</span>
              </div>
            </div>
          ))}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="font-medium">Total:</span>
              <span className={`font-bold ${totalPercentage === 100 ? "text-green-600" : "text-red-600"}`}>
                {totalPercentage}%
              </span>
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={totalPercentage !== 100}>
              Save Distribution
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function AssignTeamDialog({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)
  const [selectedMembers, setSelectedMembers] = useState<string[]>(project.team.map((m) => m.name))

  const availableMembers = [
    "Alex Johnson",
    "Sarah Williams",
    "Michael Brown",
    "Emily Davis",
    "David Wilson",
    "Jessica Miller",
  ]

  const handleSave = () => {
    console.log("Assigning team members:", selectedMembers)
    toast({
      title: "Team Assigned",
      description: `${selectedMembers.length} team members assigned to ${project.name}`,
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <Users className="h-4 w-4 mr-2" />
          Assign Team
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Team - {project.name}</DialogTitle>
          <DialogDescription>Select team members for this project</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {availableMembers.map((member) => (
            <div key={member} className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={member}
                checked={selectedMembers.includes(member)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedMembers([...selectedMembers, member])
                  } else {
                    setSelectedMembers(selectedMembers.filter((m) => m !== member))
                  }
                }}
                className="rounded"
              />
              <label htmlFor={member} className="text-sm">
                {member}
              </label>
            </div>
          ))}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Assign Team</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ViewEarningsDialog({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <DollarSign className="h-4 w-4 mr-2" />
          View Earnings
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Earnings Details - {project.name}</DialogTitle>
          <DialogDescription>Project ID: {project.id}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Original Currency</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(project.earnings.amount, project.earnings.currency)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">USD</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(convertCurrency(project.earnings.amount, project.earnings.currency, "USD"), "USD")}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">GBP</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(convertCurrency(project.earnings.amount, project.earnings.currency, "GBP"), "GBP")}
                </p>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Team Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {project.team.map((member) => (
                  <div key={member.name} className="flex justify-between items-center">
                    <span>{member.name}</span>
                    <span className="font-medium">
                      {project.earningsDistribution === "equal"
                        ? `${(100 / project.team.length).toFixed(1)}%`
                        : `${project.manualDistribution?.[member.name] || 0}%`}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function PaymentHistoryDialog({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <FileText className="h-4 w-4 mr-2" />
          Payment History
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Payment History - {project.name}</DialogTitle>
          <DialogDescription>Project ID: {project.id}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {project.paymentHistory.map((payment, index) => (
            <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">{payment.description}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(payment.date).toLocaleDateString()} • {payment.paymentMethod}
                </p>
                <p className="text-xs text-muted-foreground">ID: {payment.transactionId}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatCurrency(payment.amount, payment.currency)}</p>
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>{formatCurrency(convertCurrency(payment.amount, payment.currency, "USD"), "USD")}</div>
                  <div>{formatCurrency(convertCurrency(payment.amount, payment.currency, "GBP"), "GBP")}</div>
                  <div>{formatCurrency(convertCurrency(payment.amount, payment.currency, "INR"), "INR")}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ViewNotesDialog({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <FileText className="h-4 w-4 mr-2" />
          View Notes
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Project Notes - {project.name}</DialogTitle>
          <DialogDescription>Project ID: {project.id}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Textarea value={project.notes} readOnly className="min-h-[200px]" />
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ProjectDetailsDialog({
  project,
  onEdit,
  onDelete,
}: {
  project: Project
  onEdit: (project: Project) => void
  onDelete: (projectId: string) => void
}) {
  const [editMode, setEditMode] = useState(false)
  const [editedProject, setEditedProject] = useState(project)

  const handleSave = () => {
    onEdit(editedProject)
    setEditMode(false)
    toast({
      title: "Project Updated",
      description: "Project details have been saved successfully.",
    })
  }

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this project?")) {
      onDelete(project.id)
      toast({
        title: "Project Deleted",
        description: "Project has been deleted successfully.",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Eye className="h-4 w-4 mr-2" />
          View Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Project Details: {project.name}
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={() => setEditMode(!editMode)}>
                <Edit className="h-4 w-4 mr-2" />
                {editMode ? "Cancel" : "Edit"}
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </DialogTitle>
          <DialogDescription>
            Project ID: {project.id} • Comprehensive project information and payment tracking
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="payments">Payment History</TabsTrigger>
            <TabsTrigger value="team">Team & Earnings</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Project ID</Label>
                <p className="text-sm font-mono bg-muted p-2 rounded">{project.id}</p>
              </div>
              <div className="space-y-2">
                <Label>Project Name</Label>
                {editMode ? (
                  <Input
                    value={editedProject.name}
                    onChange={(e) => setEditedProject({ ...editedProject, name: e.target.value })}
                  />
                ) : (
                  <p className="text-sm">{project.name}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Client</Label>
                {editMode ? (
                  <Input
                    value={editedProject.client}
                    onChange={(e) => setEditedProject({ ...editedProject, client: e.target.value })}
                  />
                ) : (
                  <p className="text-sm">{project.client}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                {editMode ? (
                  <Select
                    value={editedProject.status}
                    onValueChange={(value) => setEditedProject({ ...editedProject, status: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Not Started">Not Started</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge
                    variant={
                      project.status === "Completed"
                        ? "success"
                        : project.status === "In Progress"
                          ? "default"
                          : "secondary"
                    }
                  >
                    {project.status}
                  </Badge>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Earnings ({project.earnings.currency})</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {formatCurrency(project.earnings.amount, project.earnings.currency)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">USD Equivalent</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {formatCurrency(convertCurrency(project.earnings.amount, project.earnings.currency, "USD"), "USD")}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">GBP Equivalent</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {formatCurrency(convertCurrency(project.earnings.amount, project.earnings.currency, "GBP"), "GBP")}
                  </p>
                </CardContent>
              </Card>
            </div>

            {editMode && (
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditMode(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>Save Changes</Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>Track all payments received for this project</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {project.paymentHistory.map((payment, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{payment.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(payment.date).toLocaleDateString()} • {payment.paymentMethod}
                        </p>
                        <p className="text-xs text-muted-foreground">ID: {payment.transactionId}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(payment.amount, payment.currency)}</p>
                        <div className="text-xs text-muted-foreground space-y-1">
                          <div>{formatCurrency(convertCurrency(payment.amount, payment.currency, "USD"), "USD")}</div>
                          <div>{formatCurrency(convertCurrency(payment.amount, payment.currency, "GBP"), "GBP")}</div>
                          <div>{formatCurrency(convertCurrency(payment.amount, payment.currency, "INR"), "INR")}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Team Members & Earnings Distribution</CardTitle>
                <CardDescription>Manage how earnings are distributed among team members</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Label>Distribution Method:</Label>
                  <Select
                    value={project.earningsDistribution}
                    onValueChange={(value) => console.log("Update distribution method:", value)}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="equal">Equal Split</SelectItem>
                      <SelectItem value="manual">Manual Distribution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  {project.team.map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                          <AvatarFallback>
                            {member.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{member.name}</span>
                      </div>
                      <div className="text-right">
                        {project.earningsDistribution === "equal" ? (
                          <div>
                            <p className="font-bold">
                              {formatCurrency(
                                convertCurrency(project.earnings.amount, project.earnings.currency, "USD") /
                                  project.team.length,
                                "USD",
                              )}
                            </p>
                            <div className="text-xs text-muted-foreground">
                              <div>
                                {formatCurrency(
                                  convertCurrency(project.earnings.amount, project.earnings.currency, "GBP") /
                                    project.team.length,
                                  "GBP",
                                )}
                              </div>
                              <div>
                                {formatCurrency(
                                  convertCurrency(project.earnings.amount, project.earnings.currency, "INR") /
                                    project.team.length,
                                  "INR",
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <p className="font-bold">{project.manualDistribution?.[member.name] || 0}%</p>
                            <div className="text-xs text-muted-foreground">
                              <div>
                                {formatCurrency(
                                  convertCurrency(project.earnings.amount, project.earnings.currency, "USD") *
                                    ((project.manualDistribution?.[member.name] || 0) / 100),
                                  "USD",
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Project Notes</CardTitle>
                <CardDescription>Track important information and updates</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={editMode ? editedProject.notes : project.notes}
                  readOnly={!editMode}
                  onChange={(e) => editMode && setEditedProject({ ...editedProject, notes: e.target.value })}
                  className="min-h-[200px]"
                  placeholder="Add project notes, updates, and important information..."
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

// Define the columns
const columns: ColumnDef<Project>[] = [
  {
    accessorKey: "id",
    header: "Project ID",
    cell: ({ row }) => <div className="font-mono text-xs bg-muted px-2 py-1 rounded">{row.getValue("id")}</div>,
  },
  {
    accessorKey: "name",
    header: "Project",
    cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
  },
  {
    accessorKey: "client",
    header: ({ column }) => {
      return (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Client
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string
      return (
        <Badge
          variant={status === "Completed" ? "success" : status === "In Progress" ? "default" : "secondary"}
          className={
            status === "Completed"
              ? "bg-green-100 text-green-800 hover:bg-green-100"
              : status === "In Progress"
                ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                : "bg-gray-100 text-gray-800 hover:bg-gray-100"
          }
        >
          {status}
        </Badge>
      )
    },
  },
  {
    accessorKey: "team",
    header: "Team",
    cell: ({ row }) => {
      const team = row.getValue("team") as Project["team"]
      return (
        <div className="flex -space-x-2">
          {team.map((member, i) => (
            <Avatar key={i} className="h-8 w-8 border-2 border-background">
              <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
              <AvatarFallback>
                {member.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
          ))}
        </div>
      )
    },
  },
  {
    accessorKey: "earnings",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="justify-end w-full"
        >
          Earnings
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const earnings = row.getValue("earnings") as Project["earnings"]
      return (
        <div className="text-right">
          <div className="font-medium">{formatCurrency(earnings.amount, earnings.currency)}</div>
          <div className="text-xs text-muted-foreground space-y-0.5">
            <div>{formatCurrency(convertCurrency(earnings.amount, earnings.currency, "USD"), "USD")}</div>
            <div>{formatCurrency(convertCurrency(earnings.amount, earnings.currency, "GBP"), "GBP")}</div>
            <div>{formatCurrency(convertCurrency(earnings.amount, earnings.currency, "INR"), "INR")}</div>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: "paymentMode",
    header: "Payment Mode",
    cell: ({ row }) => {
      const paymentMode = row.getValue("paymentMode") as string
      return <Badge variant="outline">{paymentMode}</Badge>
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const project = row.original

      const handleEdit = (editedProject: Project) => {
        console.log("Editing project:", editedProject)
        // Here you would update the project in your data store
      }

      const handleDelete = (projectId: string) => {
        console.log("Deleting project:", projectId)
        // Here you would remove the project from your data store
      }

      const handleManualDistribution = (distribution: { [memberName: string]: number }) => {
        console.log("Updating distribution:", distribution)
        // Here you would update the project's manual distribution
      }

      const handleCopyId = () => {
        navigator.clipboard.writeText(project.id)
        toast({
          title: "Copied!",
          description: "Project ID copied to clipboard",
        })
      }

      return (
        <div className="flex items-center space-x-2">
          <ProjectDetailsDialog project={project} onEdit={handleEdit} onDelete={handleDelete} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={handleCopyId}>
                <Copy className="h-4 w-4 mr-2" />
                Copy project ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <AssignTeamDialog project={project} />
              <ViewEarningsDialog project={project} />
              <PaymentHistoryDialog project={project} />
              <ViewNotesDialog project={project} />
              <DropdownMenuSeparator />
              {project.earningsDistribution === "manual" && (
                <DropdownMenuItem asChild>
                  <ManualDistributionDialog project={project} onSave={handleManualDistribution} />
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]

interface ProjectsTableProps {
  statusFilter?: string
}

export default function ProjectsTable({ statusFilter }: ProjectsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  // Filter data based on status if provided
  const filteredData =
    statusFilter && statusFilter !== "all"
      ? data.filter((project) => {
          if (statusFilter === "not-started") return project.status === "Not Started"
          if (statusFilter === "in-progress") return project.status === "In Progress"
          if (statusFilter === "completed") return project.status === "Completed"
          return true
        })
      : data

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  })

  return (
    <div>
      <div className="flex items-center py-4 gap-2">
        <Input
          placeholder="Filter projects..."
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
          className="max-w-sm"
        />
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Next
          </Button>
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
