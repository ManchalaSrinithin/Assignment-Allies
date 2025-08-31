import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  role: z.string().optional(),
  joinDate: z.string().optional(),
  birthday: z.string().optional(),
  location: z.string().optional(),
  skills: z.array(z.string()).optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    phone: z.string().optional(),
    relationship: z.string().optional(),
  }).optional(),
  status: z.string().optional(),
  projects: z.number().optional(),
  completedProjects: z.number().optional(),
  ongoingProjects: z.number().optional(),
  rating: z.number().optional(),
  earnings: z.object({
    amount: z.number(),
    currency: z.string(),
  }).optional(),
  lastPayment: z.string().optional(),
})

export const GET = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    // For team page, return all users with team member data
    const users = await prisma.user.findMany({
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
        _count: {
          select: {
            projectMembers: true,
            earnings: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    // Transform the data to match exactly what TeamPage expects
    const transformedUsers = users.map((user: any) => ({
      id: user.id,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
      email: user.email,
      phone: '', // Phone field doesn't exist in Prisma schema
      role: user.position || user.role || 'Team Member',
      avatar: user.avatar || '/placeholder-user.jpg',
      joinDate: user.createdAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
      birthday: user.birthday?.toISOString().split('T')[0] || '',
      location: '', // Location field doesn't exist in Prisma schema
      projects: user._count.projectMembers || 0,
      earnings: { 
        amount: user.hourlyRate || 0, 
        currency: 'USD' 
      },
      lastPayment: new Date().toISOString().split('T')[0],
      status: user.isActive ? 'Active' : 'Inactive',
              skills: user.skills?.map((us: any) => us.skill.name) || [],
      rating: 0,
      completedProjects: user._count.projectMembers || 0,
      ongoingProjects: 0,
      emergencyContact: {
        name: user.emergencyContact || '',
        phone: user.emergencyPhone || '',
        relationship: '',
      }
    }))

    return NextResponse.json({
      users: transformedUsers,
      pagination: {
        page: 1,
        limit: transformedUsers.length,
        total: transformedUsers.length,
        pages: 1,
      },
    })
  } catch (error) {
    console.error("Get users error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const POST = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const body = await request.json()
    const data = createUserSchema.parse(body)

    const newUser = await prisma.user.create({
      data: {
        firstName: data.name.split(' ')[0] || data.name,
        lastName: data.name.split(' ').slice(1).join(' ') || '',
        email: data.email,
        role: data.role as any || 'MEMBER',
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

    return NextResponse.json(newUser, { status: 201 })
  } catch (error) {
    console.error("Create user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
