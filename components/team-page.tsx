"use client"

import { useState } from "react"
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
import { Plus, Mail, Phone, MapPin, Calendar, DollarSign, TrendingUp, Users, Star, Edit, Cake } from "lucide-react"
import TeamEarningsChart from "@/components/team-earnings-chart"
import { convertCurrency, formatCurrency, type Currency } from "@/lib/currency"

// Enhanced team member data with birthday and emergency contact
const teamMembers = [
  {
    id: "TM-001",
    name: "Alex Johnson",
    email: "alex@assignmentallies.com",
    phone: "+1 (555) 123-4567",
    role: "Full Stack Developer",
    avatar: "/placeholder-user.jpg",
    joinDate: "2023-01-15",
    birthday: "1990-03-22",
    location: "New York, USA",
    projects: 8,
    earnings: { amount: 15200, currency: "USD" as Currency },
    lastPayment: "2023-09-15",
    status: "Active",
    skills: ["React", "Node.js", "Python", "AWS"],
    rating: 4.9,
    completedProjects: 12,
    ongoingProjects: 3,
    emergencyContact: {
      name: "Sarah Johnson",
      phone: "+1 (555) 123-4568",
      relationship: "Spouse",
    },
  },
  {
    id: "TM-002",
    name: "Sarah Williams",
    email: "sarah@assignmentallies.com",
    phone: "+1 (555) 234-5678",
    role: "UI/UX Designer",
    avatar: "/placeholder-user.jpg",
    joinDate: "2023-02-20",
    birthday: "1992-07-14",
    location: "Los Angeles, USA",
    projects: 6,
    earnings: { amount: 10112, currency: "GBP" as Currency },
    lastPayment: "2023-09-10",
    status: "Active",
    skills: ["Figma", "Adobe XD", "Sketch", "Prototyping"],
    rating: 4.8,
    completedProjects: 9,
    ongoingProjects: 2,
    emergencyContact: {
      name: "Mike Williams",
      phone: "+1 (555) 234-5679",
      relationship: "Brother",
    },
  },
  {
    id: "TM-003",
    name: "Michael Brown",
    email: "michael@assignmentallies.com",
    phone: "+1 (555) 345-6789",
    role: "Backend Developer",
    avatar: "/placeholder-user.jpg",
    joinDate: "2022-11-10",
    birthday: "1988-11-30",
    location: "Chicago, USA",
    projects: 10,
    earnings: { amount: 1541050, currency: "INR" as Currency },
    lastPayment: "2023-09-20",
    status: "Active",
    skills: ["Java", "Spring Boot", "PostgreSQL", "Docker"],
    rating: 4.9,
    completedProjects: 15,
    ongoingProjects: 4,
    emergencyContact: {
      name: "Lisa Brown",
      phone: "+1 (555) 345-6790",
      relationship: "Wife",
    },
  },
]

function AddTeamMemberDialog() {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    location: "",
    birthday: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
  })

  const handleSubmit = () => {
    console.log("Adding team member:", formData)
    setOpen(false)
    setFormData({
      name: "",
      email: "",
      phone: "",
      role: "",
      location: "",
      birthday: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      emergencyContactRelationship: "",
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Team Member
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Team Member</DialogTitle>
          <DialogDescription>Add a new member to your freelancing team</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="developer">Developer</SelectItem>
                <SelectItem value="designer">Designer</SelectItem>
                <SelectItem value="writer">Content Writer</SelectItem>
                <SelectItem value="manager">Project Manager</SelectItem>
                <SelectItem value="devops">DevOps Engineer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="Enter location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="birthday">Birthday</Label>
            <Input
              id="birthday"
              type="date"
              value={formData.birthday}
              onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
            />
          </div>
          <div className="space-y-4 border-t pt-4">
            <Label className="text-sm font-medium">Emergency Contact</Label>
            <div className="space-y-2">
              <Input
                placeholder="Emergency contact name"
                value={formData.emergencyContactName}
                onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Input
                placeholder="Emergency contact phone"
                value={formData.emergencyContactPhone}
                onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Input
                placeholder="Relationship"
                value={formData.emergencyContactRelationship}
                onChange={(e) => setFormData({ ...formData, emergencyContactRelationship: e.target.value })}
              />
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

function TeamMemberCard({ member }: { member: (typeof teamMembers)[0] }) {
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
          <Phone className="h-4 w-4 mr-2" />
          {member.phone}
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 mr-2" />
          {member.location}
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
          <Button variant="outline" size="sm" className="flex-1 bg-transparent">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function PaymentDetailsDialog({ member }: { member: (typeof teamMembers)[0] }) {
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
        <AddTeamMemberDialog />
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
              <TeamMemberCard key={member.id} member={member} />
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
