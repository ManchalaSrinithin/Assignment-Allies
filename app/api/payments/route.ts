import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const createPaymentSchema = z.object({
  projectId: z.string(),
  userId: z.string().optional(),
  amount: z.number().positive(),
  currency: z.string().default("USD"),
  paymentMode: z.enum(["BANK_TRANSFER", "PAYPAL", "WIRE_TRANSFER", "CRYPTO", "CHECK"]),
  status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED"]).default("PENDING"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
})

// Function to generate next transaction ID
async function generateTransactionId(): Promise<string> {
  const lastPayment = await prisma.payment.findFirst({
    orderBy: { transactionId: 'desc' }
  })

  if (!lastPayment || !lastPayment.transactionId) {
    return 'TXN-001'
  }

  const lastNumber = parseInt(lastPayment.transactionId.replace('TXN-', ''))
  const nextNumber = lastNumber + 1
  return `TXN-${nextNumber.toString().padStart(3, '0')}`
}

export const GET = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("projectId")
    const userId = searchParams.get("userId")
    const status = searchParams.get("status")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const search = searchParams.get("search")

    const where: any = {}

    if (projectId) where.projectId = projectId
    if (userId) where.userId = userId
    if (status) where.status = status
    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { transactionId: { contains: search, mode: 'insensitive' } },
        { project: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              projectId: true,
              name: true,
              client: { select: { name: true } }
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
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.payment.count({ where })
    ])

    // Transform to frontend-friendly format
    const transformedPayments = payments.map(payment => ({
      id: payment.id,
      transactionId: payment.transactionId,
      project: payment.project.name,
      client: payment.project.client.name,
      amount: Number(payment.amount),
      currency: payment.currency || "USD",
      date: payment.paidAt || payment.createdAt,
      status: payment.status,
      method: payment.paymentMode,
      description: payment.description,
      dueDate: payment.dueDate,
      userId: payment.userId,
      user: payment.user ? `${payment.user.firstName} ${payment.user.lastName}` : null,
    }))

    return NextResponse.json({
      payments: transformedPayments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    })
  } catch (error) {
    console.error("Get payments error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const POST = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const body = await request.json()
    const validatedData = createPaymentSchema.parse(body)

    // Generate next transaction ID
    const transactionId = await generateTransactionId()

    const payment = await prisma.payment.create({
      data: {
        ...validatedData,
        userId: validatedData.userId || user.id,
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
        transactionId,
      },
      include: {
        project: {
          select: {
            id: true,
            projectId: true,
            name: true,
            client: { select: { name: true } }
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

    // Transform response to match frontend expectations
    const transformedPayment = {
      id: payment.id,
      transactionId: payment.transactionId,
      project: payment.project.name,
      client: payment.project.client.name,
      amount: Number(payment.amount),
      currency: payment.currency || "USD",
      date: payment.paidAt || payment.createdAt,
      status: payment.status,
      method: payment.paymentMode,
      description: payment.description,
      dueDate: payment.dueDate,
      userId: payment.userId,
      user: payment.user ? `${payment.user.firstName} ${payment.user.lastName}` : null,
    }

    return NextResponse.json(transformedPayment, { status: 201 })
  } catch (error) {
    console.error("Create payment error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
