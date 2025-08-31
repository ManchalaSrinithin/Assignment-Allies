import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  role: z.string().optional(),
  location: z.string().optional(),
  birthday: z.string().optional(),
  skills: z.array(z.string()).optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    phone: z.string().optional(),
    relationship: z.string().optional(),
  }).optional(),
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

    // Handle the case where we're updating a default user (create a new one)
    if (userId === "default") {
      const newUser = await prisma.user.create({
        data: {
          firstName: data.name?.split(' ')[0] || 'Admin',
          lastName: data.name?.split(' ').slice(1).join(' ') || 'User',
          email: data.email || 'admin@assignmentallies.com',

          position: data.role,

          birthday: data.birthday ? new Date(data.birthday) : null,
          emergencyContact: data.emergencyContact?.name,
          emergencyPhone: data.emergencyContact?.phone,
          isActive: true,
          supabaseId: `temp_${Date.now()}`,
        },
        include: {
          skills: {
            include: {
              skill: true,
            },
          },
        },
      })
      return NextResponse.json(newUser)
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName: data.name?.split(' ')[0],
        lastName: data.name?.split(' ').slice(1).join(' '),
        email: data.email,

        position: data.role,

        birthday: data.birthday ? new Date(data.birthday) : undefined,
        emergencyContact: data.emergencyContact?.name,
        emergencyPhone: data.emergencyContact?.phone,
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

    // Don't allow deletion of default user
    if (userId === "default") {
      return NextResponse.json({ error: "Cannot delete default user" }, { status: 400 })
    }

    const deletedUser = await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({ message: "User deleted successfully" })
  } catch (error) {
    console.error("Delete user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
