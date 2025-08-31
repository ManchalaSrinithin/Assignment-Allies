import { NextResponse } from "next/server"
import { checkDatabaseConnection } from "@/lib/prisma"

export async function GET() {
  try {
    const dbStatus = await checkDatabaseConnection()
    
    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: dbStatus,
      environment: process.env.NODE_ENV,
    })
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}
