import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const createPaymentSchema = z.object({
  projectId: z.string(),
  userId: z.string().optional(),
  amount: z.number(),
  currency: z.string().default("USD"),
  paymentMode: z.enum(["BANK_TRANSFER", "PAYPAL", "WIRE_TRANSFER", "CRYPTO", "CHECK"]),
  description: z.string().optional(),
  transactionId: z.string().optional(),
  dueDate: z.string().optional(),
})

export const GET = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("projectId")
    const userId = searchParams.get("userId")
    const status = searchParams.get("status")

    const where: any = {}

    if (projectId) where.projectId = projectId
    if (userId) where.userId = userId
    if (status) where.status = status

    const payments = await prisma.payment.findMany({
      where,
      include: {
        project: {
          select: {
            id: true,
            projectId: true,
            name: true,
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(payments)
  } catch (error) {
    console.error("Get payments error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const POST = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const body = await request.json()
    const data = createPaymentSchema.parse(body)

    const payment = await prisma.payment.create({
      data: {
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
      },
      include: {
        project: {
          select: {
            id: true,
            projectId: true,
            name: true,
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    })

    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    console.error("Create payment error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
