import { NextResponse } from "next/server"
import { z } from "zod"

import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

const FREE_RECIPE_LIMIT = 5

const recipeSchema = z.object({
  method: z.string().trim().min(1, "請輸入沖煮方式").max(50),
  beanName: z.string().trim().min(1, "請輸入豆名或產區").max(120),
  doseG: z.coerce.number().positive("粉量須大於 0").max(200),
  waterMl: z.coerce.number().positive("水量須大於 0").max(3000),
  ratio: z.coerce.number().positive().max(100).optional(),
  temperatureC: z.coerce.number().min(50).max(100).nullable().optional(),
  grind: z.string().trim().max(80).nullable().optional(),
  brewTime: z.string().trim().max(40).nullable().optional(),
  technique: z.string().trim().max(1000).nullable().optional(),
  flavorNotes: z.string().trim().max(300).nullable().optional(),
  rating: z.coerce.number().int().min(1).max(10).nullable().optional(),
})

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 })
  }

  const recipes = await prisma.userRecipe.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({
    recipes,
    limit: user.plan === "PRO" ? null : FREE_RECIPE_LIMIT,
    plan: user.plan,
  })
}

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "請先登入以儲存方案" }, { status: 401 })
  }

  try {
    if (user.plan !== "PRO") {
      const count = await prisma.userRecipe.count({
        where: { userId: user.id },
      })
      if (count >= FREE_RECIPE_LIMIT) {
        return NextResponse.json(
          {
            error: `Free 方案最多可存 ${FREE_RECIPE_LIMIT} 條雲端配方，升級 Pro 解鎖無限儲存`,
            code: "PLAN_LIMIT_REACHED",
          },
          { status: 403 },
        )
      }
    }

    const body = await req.json()
    const parsed = recipeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "配方欄位格式錯誤" },
        { status: 400 },
      )
    }

    const d = parsed.data
    const computedRatio =
      d.ratio && Number.isFinite(d.ratio)
        ? Number(d.ratio.toFixed(2))
        : Number((d.waterMl / d.doseG).toFixed(2))

    const recipe = await prisma.userRecipe.create({
      data: {
        userId: user.id,
        method: d.method,
        beanName: d.beanName,
        doseG: d.doseG,
        waterMl: d.waterMl,
        ratio: computedRatio,
        temperatureC: d.temperatureC ?? null,
        grind: d.grind || null,
        brewTime: d.brewTime || null,
        technique: d.technique || null,
        flavorNotes: d.flavorNotes || null,
        rating: d.rating ?? null,
      },
    })

    return NextResponse.json({ recipe }, { status: 201 })
  } catch (error) {
    console.error("[POST /api/recipes]", error)
    return NextResponse.json({ error: "建立配方失敗" }, { status: 500 })
  }
}
