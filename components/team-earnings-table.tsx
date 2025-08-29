"use client"

import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// Define the team member data type
type TeamMember = {
  id: string
  name: string
  avatar?: string
  projects: number
  earnings: number
  lastPayment: string
}

// Sample data
const data: TeamMember[] = [
  {
    id: "TM-001",
    name: "Alex Johnson",
    avatar: "/placeholder-user.jpg",
    projects: 8,
    earnings: 15200,
    lastPayment: "2023-09-15",
  },
  {
    id: "TM-002",
    name: "Sarah Williams",
    avatar: "/placeholder-user.jpg",
    projects: 6,
    earnings: 12800,
    lastPayment: "2023-09-10",
  },
  {
    id: "TM-003",
    name: "Michael Brown",
    avatar: "/placeholder-user.jpg",
    projects: 10,
    earnings: 18500,
    lastPayment: "2023-09-20",
  },
  {
    id: "TM-004",
    name: "Emily Davis",
    avatar: "/placeholder-user.jpg",
    projects: 5,
    earnings: 9300,
    lastPayment: "2023-09-05",
  },
  {
    id: "TM-005",
    name: "David Wilson",
    avatar: "/placeholder-user.jpg",
    projects: 7,
    earnings: 14200,
    lastPayment: "2023-09-18",
  },
  {
    id: "TM-006",
    name: "Jessica Miller",
    avatar: "/placeholder-user.jpg",
    projects: 4,
    earnings: 8500,
    lastPayment: "2023-09-12",
  },
]

// Define the columns
const columns: ColumnDef<TeamMember>[] = [
  {
    accessorKey: "name",
    header: "Team Member",
    cell: ({ row }) => {
      const member = row.original
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
            <AvatarFallback>
              {member.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="font-medium">{member.name}</div>
        </div>
      )
    },
  },
  {
    accessorKey: "projects",
    header: ({ column }) => {
      return (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Projects
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div className="text-center">{row.getValue("projects")}</div>,
  },
  {
    accessorKey: "earnings",
    header: ({ column }) => {
      return (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Earnings
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("earnings"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount)
      return <div className="font-medium">{formatted}</div>
    },
  },
  {
    accessorKey: "lastPayment",
    header: "Last Payment",
    cell: ({ row }) => {
      const date = new Date(row.getValue("lastPayment"))
      return <div>{date.toLocaleDateString()}</div>
    },
  },
]

export default function TeamEarningsTable() {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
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
  )
}
