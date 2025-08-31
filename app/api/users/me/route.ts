import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    // For now, return a default user profile since we don't have authentication
    const defaultUser = {
      id: "default",
      name: "Assignment Allies Admin",
      email: "admin@assignmentallies.com",
      phone: "+1 (555) 123-4567",
      company: "Assignment Allies LLC",
      location: "New York, USA",
      bio: "Freelance management platform administrator",
      website: "https://assignmentallies.com",
      defaultCurrency: "USD"
    }

    return NextResponse.json({ user: defaultUser })
  } catch (error) {
    console.error("Error fetching user profile:", error)
    return NextResponse.json(
      { error: "Failed to fetch user profile" },
      { status: 500 }
    )
  }
}

