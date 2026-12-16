import { NextResponse } from "next/server"
import { z } from "zod"

import { hashPassword, setSessionCookie } from "@/lib/auth"
import { prisma } from "@/lib/db"

const registerSchema = z.object({
  email: z.string().trim().email("請輸入有效的 Email 格式"),
  password: z.string().min(6, "密碼長度至少需要 6 個字元"),
  barName: z.string().trim().max(40).optional(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "輸入資料有誤" },
        { status: 400 },
      )
    }

    const email = parsed.data.email.toLowerCase()
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { error: "此 Email 已經註冊，請直接登入" },
        { status: 409 },
      )
    }

    const passwordHash = await hashPassword(parsed.data.password)
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        plan: "FREE",
        barName: parsed.data.barName || null,
        progress: {
          create: {},
        },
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

    await setSessionCookie({ id: user.id, email: user.email })

    return NextResponse.json({ user }, { status: 201 })
  } catch (error) {
    console.error("[POST /api/auth/register]", error)
    return NextResponse.json({ error: "註冊失敗，請稍後再試" }, { status: 500 })
  }
}
