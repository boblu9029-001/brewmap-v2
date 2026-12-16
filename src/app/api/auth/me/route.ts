import { NextResponse } from "next/server"
import { z } from "zod"

import { checkCourseAccess, getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentUser()
  const courseAccess = await checkCourseAccess(user)
  return NextResponse.json({ user, courseAccess })
}

const patchMeSchema = z.object({
  barName: z.string().trim().max(40).nullable().optional(),
  showOnLeaderboard: z.boolean().optional(),
})

export async function PATCH(req: Request) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = patchMeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "參數格式有誤" },
        { status: 400 },
      )
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(parsed.data.barName !== undefined
          ? { barName: parsed.data.barName || null }
          : {}),
        ...(parsed.data.showOnLeaderboard !== undefined
          ? { showOnLeaderboard: parsed.data.showOnLeaderboard }
          : {}),
      },
      select: {
        id: true,
        email: true,
        plan: true,
        barName: true,
        showOnLeaderboard: true,
        createdAt: true,
      },
    })

    return NextResponse.json({
      user: {
        ...updated,
        plan: updated.plan === "PRO" ? "PRO" : "FREE",
      },
    })
  } catch (error) {
    console.error("[PATCH /api/auth/me]", error)
    return NextResponse.json({ error: "更新失敗" }, { status: 500 })
  }
}
