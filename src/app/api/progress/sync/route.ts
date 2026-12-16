import { NextResponse } from "next/server"
import { z } from "zod"

import { getCurrentUser } from "@/lib/auth"
import { BADGE_DEFS, type BadgeId } from "@/lib/coffee/badges"
import { PERSONA_BY_ID, type AxisScores, type PersonaId } from "@/lib/coffee/persona"
import { RANK_DEFS, rankIndex, type RpgRankId } from "@/lib/coffee/rpg-ranks"
import { prisma } from "@/lib/db"

const badgeSet = new Set<string>(BADGE_DEFS.map((b) => b.id))
const rankSet = new Set<string>(RANK_DEFS.map((r) => r.id))

const syncSchema = z.object({
  brewDays: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).default([]),
  brewOpenCount: z.number().int().min(0).default(0),
  personaId: z.string().nullable().optional(),
  personaScores: z.record(z.string(), z.number()).nullable().optional(),
  badgesUnlocked: z.array(z.string()).default([]),
  seenRankId: z.string().nullable().optional(),
  barName: z.string().trim().max(40).nullable().optional(),
})

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = syncSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "同步資料格式錯誤" }, { status: 400 })
    }

    const existing = await prisma.userProgress.findUnique({
      where: { userId: user.id },
    })

    const cloudDays = safeParseJson<string[]>(existing?.brewDaysJson, []).filter(
      (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d),
    )
    const mergedDays = Array.from(
      new Set([...cloudDays, ...parsed.data.brewDays]),
    ).sort()

    const mergedOpenCount = Math.max(
      existing?.brewOpenCount ?? 0,
      parsed.data.brewOpenCount,
    )

    const cloudBadges = safeParseJson<string[]>(
      existing?.badgesUnlockedJson,
      [],
    ).filter((b): b is BadgeId => badgeSet.has(b))
    const localBadges = parsed.data.badgesUnlocked.filter((b): b is BadgeId =>
      badgeSet.has(b),
    )
    const mergedBadges = Array.from(new Set([...cloudBadges, ...localBadges]))

    const localPersonaValid =
      parsed.data.personaId && parsed.data.personaId in PERSONA_BY_ID
        ? (parsed.data.personaId as PersonaId)
        : null
    const cloudPersonaValid =
      existing?.personaId && existing.personaId in PERSONA_BY_ID
        ? (existing.personaId as PersonaId)
        : null
    const mergedPersonaId = localPersonaValid ?? cloudPersonaValid

    const cloudScores = safeParseJson<AxisScores | null>(
      existing?.personaScoresJson,
      null,
    )
    const mergedPersonaScores =
      localPersonaValid && parsed.data.personaScores
        ? (parsed.data.personaScores as AxisScores)
        : cloudScores

    const localRank =
      parsed.data.seenRankId && rankSet.has(parsed.data.seenRankId)
        ? (parsed.data.seenRankId as RpgRankId)
        : null
    const cloudRank =
      existing?.seenRankId && rankSet.has(existing.seenRankId)
        ? (existing.seenRankId as RpgRankId)
        : null

    let mergedRank: RpgRankId | null = null
    if (localRank && cloudRank) {
      mergedRank =
        rankIndex(localRank) >= rankIndex(cloudRank) ? localRank : cloudRank
    } else {
      mergedRank = localRank ?? cloudRank
    }

    const mergedBarName = parsed.data.barName || user.barName || null

    await prisma.$transaction([
      prisma.userProgress.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          brewDaysJson: JSON.stringify(mergedDays),
          brewOpenCount: mergedOpenCount,
          personaId: mergedPersonaId,
          personaScoresJson: mergedPersonaScores
            ? JSON.stringify(mergedPersonaScores)
            : null,
          badgesUnlockedJson: JSON.stringify(mergedBadges),
          seenRankId: mergedRank,
        },
        update: {
          brewDaysJson: JSON.stringify(mergedDays),
          brewOpenCount: mergedOpenCount,
          personaId: mergedPersonaId,
          personaScoresJson: mergedPersonaScores
            ? JSON.stringify(mergedPersonaScores)
            : null,
          badgesUnlockedJson: JSON.stringify(mergedBadges),
          seenRankId: mergedRank,
        },
      }),
      ...(mergedBarName && mergedBarName !== user.barName
        ? [
            prisma.user.update({
              where: { id: user.id },
              data: { barName: mergedBarName },
            }),
          ]
        : []),
    ])

    return NextResponse.json({
      brewDays: mergedDays,
      brewOpenCount: mergedOpenCount,
      personaId: mergedPersonaId,
      personaScores: mergedPersonaScores,
      badgesUnlocked: mergedBadges,
      seenRankId: mergedRank,
      barName: mergedBarName,
    })
  } catch (error) {
    console.error("[POST /api/progress/sync]", error)
    return NextResponse.json({ error: "同步失敗" }, { status: 500 })
  }
}
