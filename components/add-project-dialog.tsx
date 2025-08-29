"use client"

import { useState } from "react"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { convertCurrency, formatCurrency, type Currency } from "@/lib/currency"

interface AddProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const teamMembers = [
  { id: "1", name: "Alex Johnson" },
  { id: "2", name: "Sarah Williams" },
  { id: "3", name: "Michael Brown" },
  { id: "4", name: "Emily Davis" },
  { id: "5", name: "David Wilson" },
  { id: "6", name: "Jessica Miller" },
]

export function AddProjectDialog({ open, onOpenChange }: AddProjectDialogProps) {
  const [startDate, setStartDate] = useState<Date>()
  const [endDate, setEndDate] = useState<Date>()
  const [selectedTeam, setSelectedTeam] = useState<string[]>([])
  const [manualDistribution, setManualDistribution] = useState<{ [key: string]: number }>({})

  const [formData, setFormData] = useState({
    name: "",
    client: "",
    status: "",
    earnings: "",
    currency: "USD" as Currency,
    paymentMode: "",
    paymentId: "",
    notes: "",
    earningsDistribution: "equal",
  })

  const handleTeamMemberToggle = (memberId: string) => {
    setSelectedTeam((prev) => (prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]))
  }

  const handleDistributionChange = (memberId: string, percentage: number) => {
    setManualDistribution((prev) => ({
      ...prev,
      [memberId]: percentage,
    }))
  }

  const getTotalPercentage = () => {
    return Object.values(manualDistribution).reduce((sum, val) => sum + val, 0)
  }

  const handleSubmit = () => {
    if (formData.earningsDistribution === "manual" && getTotalPercentage() !== 100) {
      alert("Manual distribution percentages must total 100%")
      return
    }

    const projectData = {
      ...formData,
      startDate,
      endDate,
      team: selectedTeam.map((id) => teamMembers.find((m) => m.id === id)?.name).filter(Boolean),
      earningsUSD: convertCurrency(Number.parseFloat(formData.earnings), formData.currency, "USD"),
      earningsGBP: convertCurrency(Number.parseFloat(formData.earnings), formData.currency, "GBP"),
      earningsINR: convertCurrency(Number.parseFloat(formData.earnings), formData.currency, "INR"),
      manualDistribution: formData.earningsDistribution === "manual" ? manualDistribution : undefined,
    }

    console.log("Creating project:", projectData)
    onOpenChange(false)

    // Reset form
    setFormData({
      name: "",
      client: "",
      status: "",
      earnings: "",
      currency: "USD",
      paymentMode: "",
      paymentId: "",
      notes: "",
      earningsDistribution: "equal",
    })
    setStartDate(undefined)
    setEndDate(undefined)
    setSelectedTeam([])
    setManualDistribution({})
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Project</DialogTitle>
          <DialogDescription>Create a new project with comprehensive details and team assignment.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="project-name" className="text-right">
              Project Name
            </Label>
            <Input
              id="project-name"
              placeholder="Enter project name"
              className="col-span-3"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="client" className="text-right">
              Client
            </Label>
            <Input
              id="client"
              placeholder="Enter client name"
              className="col-span-3"
              value={formData.client}
              onChange={(e) => setFormData({ ...formData, client: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              Status
            </Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger id="status" className="col-span-3">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not-started">Not Started</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Start Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "col-span-3 justify-start text-left font-normal",
                    !startDate && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, "PPP") : "Select start date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">End Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn("col-span-3 justify-start text-left font-normal", !endDate && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, "PPP") : "Select end date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="earnings" className="text-right">
              Project Earnings
            </Label>
            <div className="col-span-3 space-y-2">
              <div className="flex space-x-2">
                <Input
                  id="earnings"
                  type="number"
                  placeholder="0.00"
                  className="flex-1"
                  value={formData.earnings}
                  onChange={(e) => setFormData({ ...formData, earnings: e.target.value })}
                />
                <Select
                  value={formData.currency}
                  onValueChange={(value: Currency) => setFormData({ ...formData, currency: value })}
                >
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                    <SelectItem value="INR">INR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {formData.earnings && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>
                    USD:{" "}
                    {formatCurrency(
                      convertCurrency(Number.parseFloat(formData.earnings), formData.currency, "USD"),
                      "USD",
                    )}
                  </div>
                  <div>
                    GBP:{" "}
                    {formatCurrency(
                      convertCurrency(Number.parseFloat(formData.earnings), formData.currency, "GBP"),
                      "GBP",
                    )}
                  </div>
                  <div>
                    INR:{" "}
                    {formatCurrency(
                      convertCurrency(Number.parseFloat(formData.earnings), formData.currency, "INR"),
                      "INR",
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="payment-mode" className="text-right">
              Payment Mode
            </Label>
            <Select
              value={formData.paymentMode}
              onValueChange={(value) => setFormData({ ...formData, paymentMode: value })}
            >
              <SelectTrigger id="payment-mode" className="col-span-3">
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                <SelectItem value="paypal">PayPal</SelectItem>
                <SelectItem value="wire-transfer">Wire Transfer</SelectItem>
                <SelectItem value="cryptocurrency">Cryptocurrency</SelectItem>
                <SelectItem value="check">Check</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="payment-id" className="text-right">
              Payment ID
            </Label>
            <Input
              id="payment-id"
              placeholder="Enter payment/transaction ID"
              className="col-span-3"
              value={formData.paymentId}
              onChange={(e) => setFormData({ ...formData, paymentId: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="earnings-distribution" className="text-right">
              Earnings Distribution
            </Label>
            <Select
              value={formData.earningsDistribution}
              onValueChange={(value) => setFormData({ ...formData, earningsDistribution: value })}
            >
              <SelectTrigger id="earnings-distribution" className="col-span-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="equal">Equal Split Among Team</SelectItem>
                <SelectItem value="manual">Manual Distribution</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-4 items-start gap-4">
            <Label className="text-right pt-2">Team Members</Label>
            <div className="col-span-3 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {teamMembers.map((member) => (
                  <div key={member.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={member.id}
                      checked={selectedTeam.includes(member.id)}
                      onCheckedChange={() => handleTeamMemberToggle(member.id)}
                    />
                    <Label htmlFor={member.id} className="text-sm">
                      {member.name}
                    </Label>
                  </div>
                ))}
              </div>

              {formData.earningsDistribution === "manual" && selectedTeam.length > 0 && (
                <div className="space-y-3 border-t pt-3">
                  <Label className="text-sm font-medium">Manual Distribution (%)</Label>
                  {selectedTeam.map((memberId) => {
                    const member = teamMembers.find((m) => m.id === memberId)
                    return (
                      <div key={memberId} className="flex items-center justify-between">
                        <span className="text-sm">{member?.name}</span>
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={manualDistribution[memberId] || 0}
                            onChange={(e) => handleDistributionChange(memberId, Number(e.target.value))}
                            className="w-20"
                          />
                          <span className="text-sm">%</span>
                        </div>
                      </div>
                    )
                  })}
                  <div className="flex justify-between items-center text-sm">
                    <span>Total:</span>
                    <span
                      className={getTotalPercentage() === 100 ? "text-green-600 font-bold" : "text-red-600 font-bold"}
                    >
                      {getTotalPercentage()}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="notes" className="text-right pt-2">
              Project Notes
            </Label>
            <Textarea
              id="notes"
              placeholder="Add any important notes, requirements, or details about the project..."
              className="col-span-3 min-h-[100px]"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            Create Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
