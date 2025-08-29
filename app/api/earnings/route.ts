import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const createEarningSchema = z.object({
  userId: z.string(),
  projectId: z.string(),
  amount: z.number(),
  currency: z.string().default("USD"),
  type: z.string().default("project"),
  description: z.string().optional(),
})

export const GET = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const projectId = searchParams.get("projectId")

    const where: any = {}

    if (userId) where.userId = userId
    if (projectId) where.projectId = projectId

    const earnings = await prisma.earning.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        project: {
          select: {
            id: true,
            projectId: true,
            name: true,
          },
        },
      },
      orderBy: { earnedAt: "desc" },
    })

    return NextResponse.json(earnings)
  } catch (error) {
    console.error("Get earnings error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const POST = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const body = await request.json()
    const data = createEarningSchema.parse(body)

    const earning = await prisma.earning.create({
      data,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        project: {
          select: {
            id: true,
            projectId: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json(earning, { status: 201 })
  } catch (error) {
    console.error("Create earning error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
