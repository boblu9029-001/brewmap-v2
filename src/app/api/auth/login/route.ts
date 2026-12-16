import { NextResponse } from "next/server"
import { z } from "zod"

import { setSessionCookie, verifyPassword } from "@/lib/auth"
import { prisma } from "@/lib/db"

const loginSchema = z.object({
  email: z.string().trim().email("請輸入有效的 Email 格式"),
  password: z.string().min(1, "請輸入密碼"),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "輸入資料有誤" },
        { status: 400 },
      )
    }

    const email = parsed.data.email.toLowerCase()
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json(
        { error: "Email 或密碼不正確" },
        { status: 401 },
      )
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash)
    if (!valid) {
      return NextResponse.json(
        { error: "Email 或密碼不正確" },
        { status: 401 },
      )
    }

    await setSessionCookie({ id: user.id, email: user.email })

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        plan: user.plan === "PRO" ? "PRO" : "FREE",
        barName: user.barName,
        showOnLeaderboard: user.showOnLeaderboard,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    console.error("[POST /api/auth/login]", error)
    return NextResponse.json({ error: "登入失敗，請稍後再試" }, { status: 500 })
  }
}
