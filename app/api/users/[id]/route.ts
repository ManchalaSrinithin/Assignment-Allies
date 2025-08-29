import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  role: z.enum(["ADMIN", "MANAGER", "MEMBER"]).optional(),
  department: z.string().optional(),
  position: z.string().optional(),
  salary: z.number().optional(),
  hourlyRate: z.number().optional(),
  birthday: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
  isActive: z.boolean().optional(),
  preferredCurrency: z.string().optional(),
})

export const GET = requireAuth(async (request: NextRequest, { params }: { params: { id: string } }, user: any) => {
  try {
    const userId = params.id

    const userData = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
        projectMembers: {
          include: {
            project: {
              select: {
                id: true,
                projectId: true,
                name: true,
                status: true,
              },
            },
          },
        },
        earnings: {
          include: {
            project: {
              select: {
                id: true,
                projectId: true,
                name: true,
              },
            },
          },
          orderBy: { earnedAt: "desc" },
        },
        _count: {
          select: {
            projectMembers: true,
            earnings: true,
          },
        },
      },
    })

    if (!userData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json(userData)
  } catch (error) {
    console.error("Get user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const PUT = requireAuth(async (request: NextRequest, { params }: { params: { id: string } }, user: any) => {
  try {
    const userId = params.id
    const body = await request.json()
    const data = updateUserSchema.parse(body)

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...data,
        birthday: data.birthday ? new Date(data.birthday) : undefined,
      },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error("Update user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const DELETE = requireAuth(async (request: NextRequest, { params }: { params: { id: string } }, user: any) => {
  try {
    const userId = params.id

    // Soft delete by setting isActive to false
    const deletedUser = await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    })

    return NextResponse.json({ message: "User deleted successfully" })
  } catch (error) {
    console.error("Delete user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
