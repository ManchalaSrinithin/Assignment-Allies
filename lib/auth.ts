import type { NextRequest } from "next/server"
import { supabaseAdmin } from "./supabase"
import { prisma } from "./prisma"

export async function getUser(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null
    }

    const token = authHeader.substring(7)
    
    // Development dummy token support
    if (process.env.NODE_ENV === "development" && token === "dummy-token") {
      // Return a mock admin user for development
      return {
        id: "dev-user-1",
        email: "admin@company.com",
        supabaseId: "dev-supabase-id",
        firstName: "Admin",
        lastName: "User",
        role: "ADMIN",
        department: "Management",
        position: "System Administrator",
        isActive: true,
        preferredCurrency: "USD",
        createdAt: new Date(),
        updatedAt: new Date(),
        skills: [],
      }
    }

    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.getUser(token)

    if (error || !user) {
      return null
    }

    // Get user from our database
    const dbUser = await prisma.user.findUnique({
      where: { supabaseId: user.id },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
    })

    return dbUser
  } catch (error) {
    console.error("Auth error:", error)
    return null
  }
}

export function requireAuth(handler: Function) {
  return async (request: NextRequest, context: any) => {
    const user = await getUser(request)
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 })
    }
    return handler(request, context, user)
  }
}
