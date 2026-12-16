import crypto from "crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getCurrentUser, setCourseAccessCookie } from "@/lib/auth"
import { prisma } from "@/lib/db"

const unlockSchema = z.object({
  code: z.string().trim().min(3, "請輸入有效解鎖碼").max(64),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = unlockSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "解鎖碼格式錯誤" },
        { status: 400 },
      )
    }

    const normalizedCode = parsed.data.code.toUpperCase()
    const user = await getCurrentUser()

    const unlockCode = await prisma.unlockCode.findUnique({
      where: { code: normalizedCode },
    })

    if (!unlockCode || !unlockCode.isActive) {
      return NextResponse.json(
        { error: "解鎖碼無效或已停用，請核對後再試" },
        { status: 404 },
      )
    }

    if (unlockCode.usedCount >= unlockCode.maxUses) {
      return NextResponse.json(
        { error: "此解鎖碼已達使用上限" },
        { status: 409 },
      )
    }

    const accessToken = crypto.randomBytes(24).toString("hex")

    await prisma.$transaction(async (tx) => {
      await tx.unlockCode.update({
        where: { id: unlockCode.id },
        data: {
          usedCount: { increment: 1 },
          usedAt: new Date(),
          usedByEmail: user?.email ?? unlockCode.usedByEmail ?? "guest",
        },
      })

      if (user) {
        await tx.courseAccess.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            accessToken,
            source: "UNLOCK_CODE",
            unlockCodeId: unlockCode.id,
          },
          update: {
            accessToken,
            source: "UNLOCK_CODE",
            unlockCodeId: unlockCode.id,
          },
        })
      } else {
        await tx.courseAccess.create({
          data: {
            accessToken,
            source: "UNLOCK_CODE",
            unlockCodeId: unlockCode.id,
          },
        })
      }
    })

    await setCourseAccessCookie(accessToken, "UNLOCK_CODE")

    return NextResponse.json({
      unlocked: true,
      source: "UNLOCK_CODE",
      message: "個人手沖課已成功解鎖！",
    })
  } catch (error) {
    console.error("[POST /api/course/unlock]", error)
    return NextResponse.json({ error: "解鎖失敗，請稍後再試" }, { status: 500 })
  }
}
