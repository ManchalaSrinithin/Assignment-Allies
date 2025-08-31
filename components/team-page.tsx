"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Mail, Phone, MapPin, Calendar, DollarSign, TrendingUp, Users, Star, Edit, Cake, Trash2, Save } from "lucide-react"
import TeamEarningsChart from "@/components/team-earnings-chart"
import { convertCurrency, formatCurrency, type Currency } from "@/lib/currency"
import { toast } from "@/hooks/use-toast"

interface TeamMember {
  id: string
  name: string
  email: string
  phone: string
  role: string
  avatar?: string
  joinDate: string
  birthday: string
  location: string
  projects: number
  earnings: { amount: number; currency: Currency }
  lastPayment: string
  status: string
  skills: string[]
  rating: number
  completedProjects: number
  ongoingProjects: number
  emergencyContact: {
    name: string
    phone: string
    relationship: string
  }
}

function AddTeamMemberDialog({ onMemberAdded }: { onMemberAdded: () => void }) {
  const [open, setOpen] = useState(false)
  const [member, setMember] = useState({
    name: "",
    email: "",
    role: "",
    joinDate: new Date().toISOString().split("T")[0],
    birthday: "",
    skills: [] as string[],
    emergencyContact: {
      name: "",
      phone: "",
      relationship: "",
    }
  })

  const handleSubmit = async () => {
    if (!member.name || !member.email || !member.role) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer dummy-token",
        },
        body: JSON.stringify({
          ...member,
          status: "Active",
          projects: 0,
          completedProjects: 0,
          ongoingProjects: 0,
          rating: 0,
          earnings: { amount: 0, currency: "USD" },
          lastPayment: new Date().toISOString().split("T")[0],
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Team member added successfully",
        })
        setOpen(false)
        setMember({
          name: "",
          email: "",
          role: "",
          joinDate: new Date().toISOString().split("T")[0],
          birthday: "",
          skills: [],
          emergencyContact: {
            name: "",
            phone: "",
            relationship: "",
          }
        })
        onMemberAdded()
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to add team member")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add team member",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Team Member
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add New Team Member</DialogTitle>
          <DialogDescription>Create a new team member profile</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={member.name}
                onChange={(e) => setMember({ ...member, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={member.email}
                onChange={(e) => setMember({ ...member, email: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role *</Label>
            <Input
              id="role"
              value={member.role}
              onChange={(e) => setMember({ ...member, role: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="joinDate">Join Date</Label>
              <Input
                id="joinDate"
                type="date"
                value={member.joinDate}
                onChange={(e) => setMember({ ...member, joinDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthday">Birthday</Label>
              <Input
                id="birthday"
                type="date"
                value={member.birthday}
                onChange={(e) => setMember({ ...member, birthday: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="skills">Skills (comma-separated)</Label>
            <Input
              id="skills"
              value={member.skills.join(", ")}
              onChange={(e) => setMember({ ...member, skills: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })}
            />
          </div>
          <div className="border-t pt-4">
            <h4 className="font-medium mb-2">Emergency Contact</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergencyName">Name</Label>
                <Input
                  id="emergencyName"
                  value={member.emergencyContact.name}
                  onChange={(e) => setMember({ 
                    ...member, 
                    emergencyContact: { ...member.emergencyContact, name: e.target.value }
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyPhone">Phone</Label>
                <Input
                  id="emergencyPhone"
                  value={member.emergencyContact.phone}
                  onChange={(e) => setMember({ 
                    ...member, 
                    emergencyContact: { ...member.emergencyContact, phone: e.target.value }
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyRelationship">Relationship</Label>
                <Input
                  id="emergencyRelationship"
                  value={member.emergencyContact.relationship}
                  onChange={(e) => setMember({ 
                    ...member, 
                    emergencyContact: { ...member.emergencyContact, relationship: e.target.value }
                  })}
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Add Member</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function EditTeamMemberDialog({ member, onMemberUpdated }: { member: TeamMember; onMemberUpdated: () => void }) {
  const [open, setOpen] = useState(false)
  const [editData, setEditData] = useState({
    name: member.name,
    email: member.email,
    role: member.role,
    birthday: member.birthday,
    skills: member.skills,
    emergencyContact: member.emergencyContact,
  })

  const handleSubmit = async () => {
    try {
      const response = await fetch(`/api/users/${member.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer dummy-token",
        },
        body: JSON.stringify(editData),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Team member updated successfully",
        })
        setOpen(false)
        onMemberUpdated()
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to update team member")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update team member",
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Team Member</DialogTitle>
          <DialogDescription>Update team member information</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="editName">Full Name</Label>
              <Input
                id="editName"
                value={editData.name}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editEmail">Email</Label>
              <Input
                id="editEmail"
                type="email"
                value={editData.email}
                onChange={(e) => setEditData({ ...editData, email: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="editRole">Role</Label>
              <Input
                id="editRole"
                value={editData.role}
                onChange={(e) => setEditData({ ...editData, role: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editBirthday">Birthday</Label>
              <Input
                id="editBirthday"
                type="date"
                value={editData.birthday}
                onChange={(e) => setEditData({ ...editData, birthday: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="editSkills">Skills (comma-separated)</Label>
            <Input
              id="editSkills"
              value={editData.skills.join(", ")}
              onChange={(e) => setEditData({ ...editData, skills: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Update Member</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function TeamMemberCard({ member, onDeleteMember, onMemberUpdated }: { member: TeamMember; onDeleteMember: (id: string) => void; onMemberUpdated: () => void }) {
  const [showSkills, setShowSkills] = useState(false)
  const [editMode, setEditMode] = useState(false)

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
            <AvatarFallback>
              {member.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold">{member.name}</h3>
            <p className="text-sm text-muted-foreground">{member.role}</p>
            <div className="flex items-center mt-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
              <span className="text-xs text-muted-foreground">{member.rating}</span>
            </div>
          </div>
          <Badge variant={member.status === "Active" ? "success" : "secondary"}>{member.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center text-sm text-muted-foreground">
          <Mail className="h-4 w-4 mr-2" />
          {member.email}
        </div>

        <div className="flex items-center text-sm text-muted-foreground">
          <Calendar className="h-4 w-4 mr-2" />
          Joined {new Date(member.joinDate).toLocaleDateString()}
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <Cake className="h-4 w-4 mr-2" />
          Birthday: {new Date(member.birthday).toLocaleDateString()}
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t">
          <div>
            <p className="text-sm font-medium">Total Earnings</p>
            <p className="text-lg font-bold">{formatCurrency(member.earnings.amount, member.earnings.currency)}</p>
            <div className="text-xs text-muted-foreground space-y-0.5">
              <div>
                USD: {formatCurrency(convertCurrency(member.earnings.amount, member.earnings.currency, "USD"), "USD")}
              </div>
              <div>
                GBP: {formatCurrency(convertCurrency(member.earnings.amount, member.earnings.currency, "GBP"), "GBP")}
              </div>
              <div>
                INR: {formatCurrency(convertCurrency(member.earnings.amount, member.earnings.currency, "INR"), "INR")}
              </div>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium">Projects</p>
            <p className="text-lg font-bold">{member.completedProjects}</p>
            <p className="text-xs text-muted-foreground">{member.ongoingProjects} ongoing</p>
          </div>
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium">Skills</p>
            <Button variant="ghost" size="sm" onClick={() => setShowSkills(!showSkills)}>
              {showSkills ? "Hide" : "Show"}
            </Button>
          </div>
          {showSkills && (
            <div className="flex flex-wrap gap-1">
              {member.skills.map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="flex space-x-2 pt-2 border-t">
          <Button variant="outline" size="sm" className="flex-1 bg-transparent">
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
          <EditTeamMemberDialog member={member} onMemberUpdated={onMemberUpdated} />
          <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={() => onDeleteMember(member.id)}>
            <Trash2 className="h-4 w-4 mr-2 text-red-500" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function PaymentDetailsDialog({ member }: { member: TeamMember }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          View Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Payment Details - {member.name}</DialogTitle>
          <DialogDescription>Detailed payment history and information</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Total Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{formatCurrency(member.earnings.amount, member.earnings.currency)}</p>
                <div className="text-sm text-muted-foreground mt-2 space-y-1">
                  <div>
                    USD:{" "}
                    {formatCurrency(convertCurrency(member.earnings.amount, member.earnings.currency, "USD"), "USD")}
                  </div>
                  <div>
                    GBP:{" "}
                    {formatCurrency(convertCurrency(member.earnings.amount, member.earnings.currency, "GBP"), "GBP")}
                  </div>
                  <div>
                    INR:{" "}
                    {formatCurrency(convertCurrency(member.earnings.amount, member.earnings.currency, "INR"), "INR")}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Emergency Contact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{member.emergencyContact.name}</p>
                  <p className="text-sm text-muted-foreground">{member.emergencyContact.phone}</p>
                  <p className="text-sm text-muted-foreground">{member.emergencyContact.relationship}</p>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-2">
            <Label>Payment History</Label>
            <div className="border rounded-lg p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">Last Payment</p>
                  <p className="text-sm text-muted-foreground">{new Date(member.lastPayment).toLocaleDateString()}</p>
                </div>
                <Badge variant="success">Paid</Badge>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function TeamPage() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTeamMembers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/users', {
        headers: {
          'Authorization': 'Bearer dummy-token'
        }
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch team members')
      }
      
      const data = await response.json()
      setTeamMembers(data.users || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch team members')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeamMembers()
  }, [])

  const handleDeleteMember = async (memberId: string) => {
    if (!confirm("Are you sure you want to delete this team member?")) return

    try {
      const response = await fetch(`/api/users/${memberId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer dummy-token'
        }
      })
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Team member deleted successfully",
        })
        fetchTeamMembers()
      } else {
        throw new Error('Failed to delete team member')
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to delete team member',
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm">Loading team data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-2">⚠️</div>
          <h3 className="text-lg font-semibold mb-2">Error Loading Team Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchTeamMembers}>Retry</Button>
        </div>
      </div>
    )
  }

  const totalEarningsUSD = teamMembers.reduce(
    (sum, member) => sum + convertCurrency(member.earnings.amount, member.earnings.currency, "USD"),
    0,
  )
  const totalProjects = teamMembers.reduce((sum, member) => sum + member.completedProjects, 0)
  const averageRating = teamMembers.reduce((sum, member) => sum + member.rating, 0) / teamMembers.length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team Management</h1>
          <p className="text-muted-foreground">Manage your team members, track performance, and handle payments.</p>
        </div>
        <AddTeamMemberDialog onMemberAdded={fetchTeamMembers} />
      </div>

      {/* Team Overview Stats - Reordered with Total Earnings first */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalEarningsUSD, "USD")}</div>
            <div className="text-xs text-muted-foreground space-y-0.5">
              <div>GBP: {formatCurrency(convertCurrency(totalEarningsUSD, "USD", "GBP"), "GBP")}</div>
              <div>INR: {formatCurrency(convertCurrency(totalEarningsUSD, "USD", "INR"), "INR")}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teamMembers.length}</div>
            <p className="text-xs text-muted-foreground">All active members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Projects Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProjects}</div>
            <p className="text-xs text-muted-foreground">Across all members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">Team performance</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Team Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="payments">Payment History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
                              <TeamMemberCard key={member.id} member={member} onDeleteMember={handleDeleteMember} onMemberUpdated={fetchTeamMembers} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Team Earnings Distribution</CardTitle>
                <CardDescription>Visual breakdown of earnings by team member</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <TeamEarningsChart />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Key performance indicators for each team member</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Projects</TableHead>
                      <TableHead>Avg. Earnings</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teamMembers.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell>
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
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                            {member.rating}
                          </div>
                        </TableCell>
                        <TableCell>{member.completedProjects}</TableCell>
                        <TableCell>
                          {formatCurrency(
                            convertCurrency(member.earnings.amount, member.earnings.currency, "USD") /
                              member.completedProjects,
                            "USD",
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>Track all payments made to team members with multi-currency support</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Last Payment</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Conversions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamMembers.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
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
                      </TableCell>
                      <TableCell>{new Date(member.lastPayment).toLocaleDateString()}</TableCell>
                      <TableCell className="font-bold">
                        {formatCurrency(member.earnings.amount, member.earnings.currency)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <div>
                          USD:{" "}
                          {formatCurrency(
                            convertCurrency(member.earnings.amount, member.earnings.currency, "USD"),
                            "USD",
                          )}
                        </div>
                        <div>
                          GBP:{" "}
                          {formatCurrency(
                            convertCurrency(member.earnings.amount, member.earnings.currency, "GBP"),
                            "GBP",
                          )}
                        </div>
                        <div>
                          INR:{" "}
                          {formatCurrency(
                            convertCurrency(member.earnings.amount, member.earnings.currency, "INR"),
                            "INR",
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">Paid</Badge>
                      </TableCell>
                      <TableCell>
                        <PaymentDetailsDialog member={member} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Team Growth</CardTitle>
                <CardDescription>Team expansion over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Q1 2023</span>
                    <span className="font-bold">3 members</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Q2 2023</span>
                    <span className="font-bold">5 members</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Q3 2023</span>
                    <span className="font-bold">6 members</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Q4 2023</span>
                    <span className="font-bold">6 members</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Skill Distribution</CardTitle>
                <CardDescription>Most common skills in the team</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Development</span>
                    <Badge>50%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Design</span>
                    <Badge>33%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Content</span>
                    <Badge>17%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
