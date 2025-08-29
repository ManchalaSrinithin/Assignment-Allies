import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const addMemberSchema = z.object({
  userId: z.string(),
  role: z.string().default("Member"),
  allocation: z.number().optional(),
  hourlyRate: z.number().optional(),
})

export const POST = requireAuth(async (request: NextRequest, { params }: { params: { id: string } }, user: any) => {
  try {
    const projectId = params.id
    const body = await request.json()
    const data = addMemberSchema.parse(body)

    const member = await prisma.projectMember.create({
      data: {
        projectId,
        ...data,
      },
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
    })

    return NextResponse.json(member, { status: 201 })
  } catch (error) {
    console.error("Add project member error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
