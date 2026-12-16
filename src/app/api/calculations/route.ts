import { NextResponse } from "next/server"
import { z } from "zod"

import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

const FREE_CALC_LIMIT = 5

const calcSchema = z.object({
  doseG: z.coerce.number().positive("粉量須大於 0").max(200),
  waterMl: z.coerce.number().positive("注水量須大於 0").max(3000),
  beverageWeightG: z.coerce.number().min(0).max(3000),
  tds: z.coerce.number().min(0).max(25),
  extractionYield: z.coerce.number().min(0).max(100),
  ratio: z.coerce.number().positive().max(100),
  comment: z.string().trim().max(240).nullable().optional(),
})

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 })
  }

  const calculations = await prisma.extractionCalculation.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({
    calculations,
    limit: user.plan === "PRO" ? null : FREE_CALC_LIMIT,
    plan: user.plan,
  })
}

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json(
      { error: "請先登入以儲存萃取紀錄" },
      { status: 401 },
    )
  }

  try {
    if (user.plan !== "PRO") {
      const count = await prisma.extractionCalculation.count({
        where: { userId: user.id },
      })
      if (count >= FREE_CALC_LIMIT) {
        return NextResponse.json(
          {
            error: `Free 方案最多可存 ${FREE_CALC_LIMIT} 筆萃取紀錄，升級 Pro 解鎖無限紀錄與歷史曲線對比`,
            code: "PLAN_LIMIT_REACHED",
          },
          { status: 403 },
        )
      }
    }

    const body = await req.json()
    const parsed = calcSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "萃取數據格式錯誤" },
        { status: 400 },
      )
    }

    const calculation = await prisma.extractionCalculation.create({
      data: {
        userId: user.id,
        doseG: parsed.data.doseG,
        waterMl: parsed.data.waterMl,
        beverageWeightG: parsed.data.beverageWeightG,
        tds: parsed.data.tds,
        extractionYield: parsed.data.extractionYield,
        ratio: parsed.data.ratio,
        comment: parsed.data.comment || null,
      },
    })

    return NextResponse.json({ calculation }, { status: 201 })
  } catch (error) {
    console.error("[POST /api/calculations]", error)
    return NextResponse.json({ error: "儲存萃取紀錄失敗" }, { status: 500 })
  }
}
