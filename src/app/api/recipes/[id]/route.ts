import { NextResponse } from "next/server"
import { z } from "zod"

import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"

const updateRecipeSchema = z.object({
  method: z.string().trim().min(1).max(50).optional(),
  beanName: z.string().trim().min(1).max(120).optional(),
  doseG: z.coerce.number().positive().max(200).optional(),
  waterMl: z.coerce.number().positive().max(3000).optional(),
  ratio: z.coerce.number().positive().max(100).optional(),
  temperatureC: z.coerce.number().min(50).max(100).nullable().optional(),
  grind: z.string().trim().max(80).nullable().optional(),
  brewTime: z.string().trim().max(40).nullable().optional(),
  technique: z.string().trim().max(1000).nullable().optional(),
  flavorNotes: z.string().trim().max(300).nullable().optional(),
  rating: z.coerce.number().int().min(1).max(10).nullable().optional(),
})

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 })
  }

  const { id } = await context.params
  const existing = await prisma.userRecipe.findUnique({ where: { id } })
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: "找不到該配方" }, { status: 404 })
  }

  try {
    const body = await req.json()
    const parsed = updateRecipeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "更新欄位有誤" },
        { status: 400 },
      )
    }

    const d = parsed.data
    const nextDose = d.doseG ?? existing.doseG
    const nextWater = d.waterMl ?? existing.waterMl
    const nextRatio =
      d.ratio ?? Number((nextWater / nextDose).toFixed(2))

    const recipe = await prisma.userRecipe.update({
      where: { id },
      data: {
        ...d,
        ratio: nextRatio,
      },
    })

    return NextResponse.json({ recipe })
  } catch (error) {
    console.error("[PATCH /api/recipes/:id]", error)
    return NextResponse.json({ error: "更新配方失敗" }, { status: 500 })
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 })
  }

  const { id } = await context.params
  const existing = await prisma.userRecipe.findUnique({ where: { id } })
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: "找不到該配方" }, { status: 404 })
  }

  await prisma.userRecipe.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
