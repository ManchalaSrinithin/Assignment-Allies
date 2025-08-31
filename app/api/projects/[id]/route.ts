import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

// Helper function to map frontend status to database enum
function mapStatusToEnum(status: string): string {
  const statusMap: { [key: string]: string } = {
    "Not Started": "PLANNING",
    "In Progress": "IN_PROGRESS",
    "On Hold": "ON_HOLD",
    "Completed": "COMPLETED",
    "Cancelled": "CANCELLED"
  }
  return statusMap[status] || status
}

// Helper function to map database enum to frontend status
function mapEnumToStatus(status: string): string {
  const statusMap: { [key: string]: string } = {
    "PLANNING": "Not Started",
    "IN_PROGRESS": "In Progress",
    "ON_HOLD": "On Hold",
    "COMPLETED": "Completed",
    "CANCELLED": "Cancelled"
  }
  return statusMap[status] || status
}

const updateProjectSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  clientId: z.string().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  budget: z.number().optional(),
  currency: z.string().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  deadline: z.string().nullable().optional(),
  paymentMode: z.string().optional(),
  distributionType: z.string().optional(),
  earningsDistribution: z.string().optional(),
  manualDistribution: z.record(z.number()).optional(),
})

export const GET = requireAuth(async (request: NextRequest, { params }: { params: { id: string } }, user: any) => {
  try {
    const projectDisplayId = params.id // This is the display ID like "PRJ-001"
    console.log("GET: Looking for project with projectId:", projectDisplayId)

    const project = await prisma.project.findUnique({
      where: { projectId: projectDisplayId },
      include: {
        client: true,
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
                email: true,
              },
            },
          },
        },
        payments: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        earnings: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { earnedAt: "desc" },
        },
        notes: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    // Convert database enum values to frontend display values
    const transformedProject = {
      ...project,
      status: mapEnumToStatus(project.status),
      priority: project.priority?.toLowerCase().replace('_', ' '),
      paymentMode: project.paymentMode?.toLowerCase().replace('_', ' '),
      distributionType: project.distributionType?.toLowerCase().replace('_', ' ')
    }

    return NextResponse.json(transformedProject)
  } catch (error) {
    console.error("Get project error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const PUT = requireAuth(async (request: NextRequest, { params }: { params: { id: string } }, user: any) => {
  try {
    const projectDisplayId = params.id // This is the display ID like "PRJ-001"
    console.log("Looking for project with projectId:", projectDisplayId)
    
    const body = await request.json()
    const data = updateProjectSchema.parse(body)

    // First find the project by projectId to get the actual database id
    const existingProject = await prisma.project.findUnique({
      where: { projectId: projectDisplayId }
    })

    console.log("Found project:", existingProject ? "Yes" : "No")
    if (existingProject) {
      console.log("Project ID:", existingProject.id, "ProjectId:", existingProject.projectId)
    }

    if (!existingProject) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const updatedProject = await prisma.project.update({
      where: { id: existingProject.id },
      data: {
        ...data,
        status: data.status ? mapStatusToEnum(data.status) : undefined,
        priority: data.priority ? data.priority.toUpperCase().replace(' ', '_') : undefined,
        paymentMode: data.paymentMode ? data.paymentMode.toUpperCase().replace(' ', '_') : undefined,
        distributionType: data.distributionType ? data.distributionType.toUpperCase().replace(' ', '_') : undefined,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        deadline: data.deadline ? new Date(data.deadline) : null,
        completedAt: data.status === "Completed" ? new Date() : undefined,
        // Handle earnings distribution fields
        earningsDistribution: data.earningsDistribution,
        manualDistribution: data.manualDistribution,
      },
      include: {
        client: true,
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json(updatedProject)
  } catch (error) {
    console.error("Update project error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const DELETE = requireAuth(async (request: NextRequest, { params }: { params: { id: string } }, user: any) => {
  try {
    const projectDisplayId = params.id // This is the display ID like "PRJ-001"

    // First find the project by projectId to get the actual database id
    const existingProject = await prisma.project.findUnique({
      where: { projectId: projectDisplayId }
    })

    if (!existingProject) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    // Soft delete by setting isActive to false
    await prisma.project.update({
      where: { id: existingProject.id },
      data: { isActive: false },
    })

    return NextResponse.json({ message: "Project deleted successfully" })
  } catch (error) {
    console.error("Delete project error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
