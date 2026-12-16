import { NextResponse } from "next/server"

import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 })
  }

  const { id } = await context.params
  const existing = await prisma.extractionCalculation.findUnique({
    where: { id },
  })
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: "找不到該紀錄" }, { status: 404 })
  }

  await prisma.extractionCalculation.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
