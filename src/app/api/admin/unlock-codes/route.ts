import crypto from "crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getAdminSecret } from "@/lib/auth"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

function isAuthorized(req: Request): boolean {
  const header = req.headers.get("x-admin-secret") ?? ""
  return header.length > 0 && header === getAdminSecret()
}

function generateUnlockCode(prefix = "LAB0"): string {
  const part1 = crypto.randomBytes(2).toString("hex").toUpperCase()
  const part2 = crypto.randomBytes(2).toString("hex").toUpperCase()
  return `${prefix}-${part1}-${part2}`
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "管理員驗證失敗" }, { status: 401 })
  }

  const codes = await prisma.unlockCode.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  })

  return NextResponse.json({ codes })
}

const createSchema = z.object({
  count: z.coerce.number().int().min(1).max(20).default(1),
  maxUses: z.coerce.number().int().min(1).max(100).default(1),
  note: z.string().trim().max(120).optional(),
  customCode: z.string().trim().max(32).optional(),
})

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "管理員驗證失敗" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = createSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "參數有誤" },
        { status: 400 },
      )
    }

    const { count, maxUses, note, customCode } = parsed.data
    const created = []

    if (customCode && customCode.length >= 4) {
      const normalized = customCode.toUpperCase()
      const row = await prisma.unlockCode.create({
        data: {
          code: normalized,
          maxUses,
          note: note || "HK$19.9 個人轉帳解鎖碼",
        },
      })
      created.push(row)
    } else {
      for (let i = 0; i < count; i++) {
        const code = generateUnlockCode()
        const row = await prisma.unlockCode.create({
          data: {
            code,
            maxUses,
            note: note || "HK$19.9 個人轉帳解鎖碼",
          },
        })
        created.push(row)
      }
    }

    return NextResponse.json({ created }, { status: 201 })
  } catch (error) {
    console.error("[POST /api/admin/unlock-codes]", error)
    return NextResponse.json(
      { error: "建立解鎖碼失敗（可能代碼重複）" },
      { status: 400 },
    )
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
})

export async function PATCH(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "管理員驗證失敗" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "參數有誤" }, { status: 400 })
    }

    const updated = await prisma.unlockCode.update({
      where: { id: parsed.data.id },
      data: { isActive: parsed.data.isActive },
    })

    return NextResponse.json({ code: updated })
  } catch (error) {
    console.error("[PATCH /api/admin/unlock-codes]", error)
    return NextResponse.json({ error: "更新失敗" }, { status: 500 })
  }
}
