import { NextResponse } from "next/server"

import { CHAMPION_RECIPES } from "@/data/champions"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json({
      status: "ok",
      db: "connected",
      championsCount: CHAMPION_RECIPES.length,
    })
  } catch (error) {
    console.error("[/api/health] DB check failed:", error)
    return NextResponse.json(
      {
        status: "error",
        db: "disconnected",
        championsCount: CHAMPION_RECIPES.length,
      },
      { status: 500 },
    )
  }
}
