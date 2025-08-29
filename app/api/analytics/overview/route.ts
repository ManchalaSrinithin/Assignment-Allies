import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export const GET = requireAuth(async (request: NextRequest, context: any, user: any) => {
  try {
    const { searchParams } = new URL(request.url)
    const currency = searchParams.get("currency") || "USD"

    // Get overview statistics
    const [
      totalProjects,
      activeProjects,
      completedProjects,
      totalUsers,
      activeUsers,
      totalEarnings,
      recentProjects,
      recentPayments,
    ] = await Promise.all([
      prisma.project.count({ where: { isActive: true } }),
      prisma.project.count({ where: { status: "IN_PROGRESS", isActive: true } }),
      prisma.project.count({ where: { status: "COMPLETED", isActive: true } }),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { isActive: true, role: { not: "ADMIN" } } }),
      prisma.earning.aggregate({
        _sum: { amount: true },
        where: { currency },
      }),
      prisma.project.findMany({
        take: 5,
        where: { isActive: true },
        include: {
          client: { select: { name: true } },
          _count: { select: { members: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.payment.findMany({
        take: 5,
        include: {
          project: { select: { projectId: true, name: true } },
          user: { select: { firstName: true, lastName: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ])

    // Get monthly earnings for chart
    const monthlyEarnings = await prisma.$queryRaw`
      SELECT 
        DATE_TRUNC('month', "earnedAt") as month,
        SUM(amount) as total
      FROM earnings 
      WHERE currency = ${currency}
        AND "earnedAt" >= NOW() - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', "earnedAt")
      ORDER BY month
    `

    return NextResponse.json({
      stats: {
        totalProjects,
        activeProjects,
        completedProjects,
        totalUsers,
        activeUsers,
        totalEarnings: totalEarnings._sum.amount || 0,
      },
      recentProjects,
      recentPayments,
      monthlyEarnings,
    })
  } catch (error) {
    console.error("Get overview analytics error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
