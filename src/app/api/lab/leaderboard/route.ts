import { NextResponse } from "next/server"

import {
  countBrewDaysInCurrentWeek,
  getCurrentStreak,
  getMaxStreak,
} from "@/lib/coffee/brew-log-storage"
import { PERSONA_BY_ID, type PersonaId } from "@/lib/coffee/persona"
import { evaluateCurrentRank, getRankDef } from "@/lib/coffee/rpg-ranks"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

function safeParseArray(raw: string | null | undefined): string[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : []
  } catch {
    return []
  }
}

function maskEmail(email: string): string {
  const [name] = email.split("@")
  if (!name) return "手沖實驗員"
  if (name.length <= 2) return `${name[0]}* 的吧台`
  return `${name.slice(0, 2)}*** 的吧台`
}

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: { showOnLeaderboard: true },
      select: {
        id: true,
        email: true,
        barName: true,
        plan: true,
        progress: true,
      },
    })

    const entries = users
      .map((u) => {
        const brewDays = safeParseArray(u.progress?.brewDaysJson)
        const brewOpenCount = u.progress?.brewOpenCount ?? 0
        const weekDays = countBrewDaysInCurrentWeek(brewDays)
        const currentStreak = getCurrentStreak(brewDays)
        const maxStreak = getMaxStreak(brewDays)
        const hasPersona = Boolean(
          u.progress?.personaId && u.progress.personaId in PERSONA_BY_ID,
        )
        const rankId = evaluateCurrentRank({
          openCount: brewOpenCount,
          hasPersona,
          maxStreak,
        })
        const rankName = rankId ? getRankDef(rankId)?.name ?? "新手注水員" : "尚未定級"
        const personaName =
          hasPersona && u.progress?.personaId
            ? PERSONA_BY_ID[u.progress.personaId as PersonaId]?.name ?? null
            : null

        return {
          id: u.id,
          displayName: u.barName || maskEmail(u.email),
          isPro: u.plan === "PRO",
          weekDays,
          currentStreak,
          totalDays: brewDays.length,
          brewOpenCount,
          rankId,
          rankName,
          personaName,
        }
      })
      .sort((a, b) => {
        if (b.weekDays !== a.weekDays) return b.weekDays - a.weekDays
        if (b.currentStreak !== a.currentStreak) {
          return b.currentStreak - a.currentStreak
        }
        return b.brewOpenCount - a.brewOpenCount
      })
      .slice(0, 50)

    return NextResponse.json({ entries })
  } catch (error) {
    console.error("[GET /api/lab/leaderboard]", error)
    return NextResponse.json({ entries: [] })
  }
}
