import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const createProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  clientId: z.string(),
  budget: z.number().optional(),
  currency: z.string().default("USD"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  deadline: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  paymentMode: z.enum(["BANK_TRANSFER", "PAYPAL", "WIRE_TRANSFER", "CRYPTO", "CHECK"]).default("BANK_TRANSFER"),
  distributionType: z.enum(["EQUAL", "MANUAL", "HOURLY"]).default("EQUAL"),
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

    return NextResponse.json({
      projects,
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
