import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"

const updatePaymentSchema = z.object({
  amount: z.number().positive().optional(),
  currency: z.string().optional(),
  paymentMode: z.enum(["BANK_TRANSFER", "PAYPAL", "WIRE_TRANSFER", "CRYPTO", "CHECK"]).optional(),
  status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED"]).optional(),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  paidAt: z.string().optional(),
})

export const GET = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const { params } = context
    const paymentId = params.id

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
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

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 })
    }

    // Transform to frontend-friendly format
    const transformedPayment = {
      id: payment.id,
      transactionId: payment.transactionId,
      project: payment.project.name,
      client: payment.project.client.name,
      amount: Number(payment.amount),
      currency: payment.currency,
      date: payment.paidAt || payment.createdAt,
      status: payment.status,
      method: payment.paymentMode,
      description: payment.description,
      dueDate: payment.dueDate,
      userId: payment.userId,
      user: payment.user ? `${payment.user.firstName} ${payment.user.lastName}` : null,
    }

    return NextResponse.json(transformedPayment)
  } catch (error) {
    console.error("Get payment error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const PUT = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const { params } = context
    const paymentId = params.id
    const body = await request.json()
    const validatedData = updatePaymentSchema.parse(body)

    // Check if payment exists
    const existingPayment = await prisma.payment.findUnique({
      where: { id: paymentId }
    })

    if (!existingPayment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 })
    }

    // Update payment
    const updatedPayment = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        ...validatedData,
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : undefined,
        paidAt: validatedData.paidAt ? new Date(validatedData.paidAt) : undefined,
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
      id: updatedPayment.id,
      transactionId: updatedPayment.transactionId,
      project: updatedPayment.project.name,
      client: updatedPayment.project.client.name,
      amount: Number(updatedPayment.amount),
      currency: updatedPayment.currency,
      date: updatedPayment.paidAt || updatedPayment.createdAt,
      status: updatedPayment.status,
      method: updatedPayment.paymentMode,
      description: updatedPayment.description,
      dueDate: updatedPayment.dueDate,
      userId: updatedPayment.userId,
      user: updatedPayment.user ? `${updatedPayment.user.firstName} ${updatedPayment.user.lastName}` : null,
    }

    return NextResponse.json(transformedPayment)
  } catch (error) {
    console.error("Update payment error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const DELETE = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const { params } = context
    const paymentId = params.id

    // Check if payment exists
    const existingPayment = await prisma.payment.findUnique({
      where: { id: paymentId }
    })

    if (!existingPayment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 })
    }

    // Delete payment
    await prisma.payment.delete({
      where: { id: paymentId }
    })

    return NextResponse.json({ message: "Payment deleted successfully" })
  } catch (error) {
    console.error("Delete payment error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

