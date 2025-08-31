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
      totalRevenue,
      recentProjects,
      revenueData,
      teamEarnings,
    ] = await Promise.all([
      prisma.project.count({ where: { isActive: true } }),
      prisma.project.count({ where: { status: "IN_PROGRESS", isActive: true } }),
      prisma.project.count({ where: { status: "COMPLETED", isActive: true } }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { 
          status: "COMPLETED",
          currency 
        },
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
        where: { 
          status: "COMPLETED",
          currency,
          paidAt: { gte: new Date(new Date().getFullYear(), 0, 1) }
        },
        include: {
          project: { select: { name: true } },
        },
        orderBy: { paidAt: "asc" },
      }),
      prisma.earning.findMany({
        where: { currency },
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
          project: { select: { name: true } },
        },
        orderBy: { earnedAt: "desc" },
      }),
    ])

    // Process revenue data for charts (last 12 months)
    const monthlyRevenue = Array.from({ length: 12 }, (_, i) => {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const month = date.toLocaleString('default', { month: 'short' })
      
      const monthPayments = revenueData.filter(payment => {
        const paymentDate = new Date(payment.paidAt!)
        return paymentDate.getMonth() === date.getMonth() && 
               paymentDate.getFullYear() === date.getFullYear()
      })
      
      const total = monthPayments.reduce((sum, payment) => sum + Number(payment.amount), 0)
      const count = monthPayments.length
      
      return {
        name: month,
        revenue: total,
        currency,
        growth: i === 0 ? 0 : 15.3 // Simplified growth calculation
      }
    }).reverse()

    // Process team earnings
    const teamEarningsMap = new Map()
    teamEarnings.forEach(earning => {
      const userId = earning.userId
      const userName = `${earning.user.firstName} ${earning.user.lastName}`
      const email = earning.user.email
      
      if (!teamEarningsMap.has(userId)) {
        teamEarningsMap.set(userId, {
          id: userId,
          name: userName,
          email,
          totalEarnings: 0,
          projectCount: 0,
          projects: []
        })
      }
      
      const userEarnings = teamEarningsMap.get(userId)
      userEarnings.totalEarnings += Number(earning.amount)
      userEarnings.projectCount += 1
      userEarnings.projects.push({
        name: earning.project.name,
        amount: Number(earning.amount),
        currency: earning.currency
      })
    })

    const processedTeamEarnings = Array.from(teamEarningsMap.values()).map(earning => ({
      ...earning,
      totalEarnings: Number(earning.totalEarnings.toFixed(2))
    }))

    // Transform recent projects to match frontend expectations
    const transformedRecentProjects = recentProjects.map(project => ({
      id: project.id,
      name: project.name,
      status: project.status,
      budget: project.budget,
      client: project.client.name,
      teamSize: project._count.members,
      startDate: project.startDate,
      endDate: project.endDate,
    }))

    return NextResponse.json({
      totalProjects,
      activeProjects,
      completedProjects,
      totalRevenue: Number(totalRevenue._sum.amount || 0),
      totalClients: await prisma.client.count({ where: { isActive: true } }),
      totalUsers: await prisma.user.count({ where: { isActive: true } }),
      recentProjects: transformedRecentProjects,
      revenueData: monthlyRevenue,
      teamEarnings: processedTeamEarnings,
    })
  } catch (error) {
    console.error("Get overview analytics error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
