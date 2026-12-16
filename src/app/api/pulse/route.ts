import { NextResponse } from "next/server"

import { macauDayKey } from "@/lib/coffee/pulse"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

async function getPulseSnapshot() {
  const dayKey = macauDayKey()
  const [todayRow, agg] = await Promise.all([
    prisma.brewPulse.findUnique({ where: { dayKey } }),
    prisma.brewPulse.aggregate({ _sum: { count: true } }),
  ])
  const todayCount = todayRow?.count ?? 0
  const totalCount = agg._sum.count ?? 0
  return {
    dayKey,
    todayCount,
    totalCount,
    displayMode: todayCount >= 20 ? ("today" as const) : ("total" as const),
  }
}

export async function GET() {
  try {
    const data = await getPulseSnapshot()
    return NextResponse.json(data)
  } catch (error) {
    console.error("[GET /api/pulse]", error)
    return NextResponse.json(
      {
        dayKey: macauDayKey(),
        todayCount: 0,
        totalCount: 0,
        displayMode: "total",
      },
      { status: 200 },
    )
  }
}

export async function POST() {
  try {
    const dayKey = macauDayKey()
    await prisma.brewPulse.upsert({
      where: { dayKey },
      create: { dayKey, count: 1 },
      update: { count: { increment: 1 } },
    })
    const data = await getPulseSnapshot()
    return NextResponse.json(data)
  } catch (error) {
    console.error("[POST /api/pulse]", error)
    return NextResponse.json(
      { error: "無法更新手沖脈搏" },
      { status: 500 },
    )
  }
}
