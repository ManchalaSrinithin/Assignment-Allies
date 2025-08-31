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

const createProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  clientId: z.string(),
  status: z.string().default("Not Started"),
  budget: z.number().optional(),
  currency: z.string().default("USD"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  deadline: z.string().optional(),
  priority: z.string().default("MEDIUM"),
  paymentMode: z.string().default("BANK_TRANSFER"),
  distributionType: z.string().default("EQUAL"),
  memberIds: z.array(z.string()).optional(),
})

export const GET = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status")
    const clientId = searchParams.get("clientId")

    const skip = (page - 1) * limit

    const where: any = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { projectId: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ]
    }

    if (status) {
      where.status = status
    }

    if (clientId) {
      where.clientId = clientId
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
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
          payments: {
            select: {
              id: true,
              amount: true,
              currency: true,
              status: true,
            },
          },
          earnings: {
            select: {
              id: true,
              amount: true,
              currency: true,
            },
          },
          _count: {
            select: {
              members: true,
              payments: true,
              notes: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.project.count({ where }),
    ])

    // Transform projects to match frontend expectations
    const transformedProjects = projects.map(project => ({
      id: project.projectId, // Use projectId as the display ID
      projectId: project.projectId,
      name: project.name,
      description: project.description,
      status: mapEnumToStatus(project.status),
      priority: project.priority?.toLowerCase().replace('_', ' '),
      budget: project.budget ? Number(project.budget) : null,
      currency: project.currency,
      startDate: project.startDate,
      endDate: project.endDate,
      deadline: project.deadline,
      completedAt: project.completedAt,
      paymentMode: project.paymentMode?.toLowerCase().replace('_', ' '),
      distributionType: project.distributionType?.toLowerCase().replace('_', ' '),
      isActive: project.isActive,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      client: project.client.name, // Extract client name
      creator: project.creator,
      team: project.members.map(member => ({
        id: member.user.id,
        name: `${member.user.firstName} ${member.user.lastName}`,
        avatar: member.user.avatar,
        role: member.role,
        allocation: member.allocation ? Number(member.allocation) : null,
        hourlyRate: member.hourlyRate ? Number(member.hourlyRate) : null,
      })),
      payments: project.payments,
      earnings: project.earnings.length > 0 ? {
        amount: Number(project.earnings[0].amount),
        currency: project.earnings[0].currency,
      } : null,
      notes: project.notes,
      _count: project._count,
    }))

    return NextResponse.json({
      projects: transformedProjects,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Get projects error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const POST = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const body = await request.json()
    const data = createProjectSchema.parse(body)

    // Generate project ID
    const projectCount = await prisma.project.count()
    const projectId = `PRJ-${String(projectCount + 1).padStart(3, "0")}`

    const project = await prisma.project.create({
      data: {
        ...data,
        projectId,
        creatorId: user.id,
        status: mapStatusToEnum(data.status),
        priority: data.priority?.toUpperCase().replace(' ', '_'),
        paymentMode: data.paymentMode?.toUpperCase().replace(' ', '_'),
        distributionType: data.distributionType?.toUpperCase().replace(' ', '_'),
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        deadline: data.deadline ? new Date(data.deadline) : null,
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

    // Add project members if provided
    if (data.memberIds && data.memberIds.length > 0) {
      await prisma.projectMember.createMany({
        data: data.memberIds.map((userId) => ({
          projectId: project.id,
          userId,
        })),
      })
    }

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error("Create project error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
