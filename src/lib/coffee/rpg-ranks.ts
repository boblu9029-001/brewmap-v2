/** BrewMap #1 — RPG five ranks (always visible; localStorage progress) */

import { getBrewDays, getBrewOpenCount, getMaxStreak } from "@/lib/coffee/brew-log-storage"
import { getPersonaResult } from "@/lib/coffee/persona-storage"

export const RPG_RANK_SEEN_STORAGE_KEY = "brewmap.rpgRankSeen"

export type RpgRankId =
  | "novice"
  | "aroma"
  | "traveler"
  | "noter"
  | "master"

export type RpgRankDef = {
  id: RpgRankId
  name: string
  unlockLine: string
  /** Display / docs threshold for open count (rank 1 also allows persona) */
  minOpenCount: number
}

export type RpgProgress = {
  openCount: number
  hasPersona: boolean
  maxStreak: number
}

export const RPG_SECTION_TITLE = "手沖段位"
export const RPG_SECTION_SUBTITLE = "沖多幾杯，段位自然升"
export const RPG_NOT_REACHED_LABEL = "未達"

export function rpgCurrentLabel(name: string): string {
  return `而家：${name}`
}

export function rpgRankUpToast(name: string): string {
  return `升咗級：${name}`
}

/** #1 locked copy + thresholds — do not invent */
export const RANK_DEFS: readonly RpgRankDef[] = [
  {
    id: "novice",
    name: "新手注水員",
    unlockLine: "熱水啱啱識搵路，你都係。",
    minOpenCount: 1,
  },
  {
    id: "aroma",
    name: "香氣學徒",
    unlockLine: "開始聞得出——今日偏亮定偏甜。",
    minOpenCount: 5,
  },
  {
    id: "traveler",
    name: "濾杯旅人",
    unlockLine: "杯子係地圖，你喺度收集路線。",
    minOpenCount: 15,
  },
  {
    id: "noter",
    name: "風味筆記官",
    unlockLine: "你唔止喝，仲會替味道改名。",
    minOpenCount: 30,
  },
  {
    id: "master",
    name: "爐邊大師",
    unlockLine: "火候喺心裡。可以帶人入你嘅味道宇宙。",
    minOpenCount: 100,
  },
] as const

const RANK_ID_SET = new Set<string>(RANK_DEFS.map((r) => r.id))

function isRpgRankId(value: unknown): value is RpgRankId {
  return typeof value === "string" && RANK_ID_SET.has(value)
}

export function getRankDef(id: RpgRankId): RpgRankDef | undefined {
  return RANK_DEFS.find((r) => r.id === id)
}

export function rankIndex(id: RpgRankId): number {
  return RANK_DEFS.findIndex((r) => r.id === id)
}

/** Snapshot progress from localStorage (browser only). */
export function getRpgProgress(): RpgProgress {
  return {
    openCount: getBrewOpenCount(),
    hasPersona: getPersonaResult() != null,
    maxStreak: getMaxStreak(getBrewDays()),
  }
}

/**
 * Engineering-plan thresholds (嘉勤 OK):
 * 1 novice: openCount ≥ 1 OR persona saved
 * 2 aroma: openCount ≥ 5
 * 3 traveler: ≥ 15
 * 4 noter: ≥ 30
 * 5 master: openCount ≥ 100 AND maxStreak ≥ 7
 */
export function isRankReached(
  rankId: RpgRankId,
  progress: RpgProgress,
): boolean {
  const n = Number.isFinite(progress.openCount)
    ? Math.max(0, Math.floor(progress.openCount))
    : 0
  const maxStreak = Number.isFinite(progress.maxStreak)
    ? Math.max(0, Math.floor(progress.maxStreak))
    : 0

  switch (rankId) {
    case "novice":
      return n >= 1 || progress.hasPersona
    case "aroma":
      return n >= 5
    case "traveler":
      return n >= 15
    case "noter":
      return n >= 30
    case "master":
      return n >= 100 && maxStreak >= 7
    default:
      return false
  }
}

/**
 * Highest reached rank, or null if none.
 */
export function evaluateCurrentRank(
  progress: RpgProgress = getRpgProgress(),
): RpgRankId | null {
  let current: RpgRankId | null = null
  for (const def of RANK_DEFS) {
    if (isRankReached(def.id, progress)) current = def.id
  }
  return current
}

/** Last rank id the user has already been toasted for (or hydrated as seen). */
export function getSeenRankId(): RpgRankId | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(RPG_RANK_SEEN_STORAGE_KEY)
    if (!raw) return null
    return isRpgRankId(raw) ? raw : null
  } catch {
    return null
  }
}

export function setSeenRankId(id: RpgRankId): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(RPG_RANK_SEEN_STORAGE_KEY, id)
  } catch {
    // ignore quota / private mode
  }
}

/**
 * If current rank is higher than last seen, advance seen storage and return
 * the new current id (for toast). Returns null when no rank-up to announce.
 * Call with announce=false on first hydrate to sync seen without toasting.
 */
export function syncRankSeen(
  progress: RpgProgress = getRpgProgress(),
  options: { announce: boolean } = { announce: true },
): RpgRankId | null {
  const current = evaluateCurrentRank(progress)
  if (!current) return null
  const seen = getSeenRankId()
  const currentIdx = rankIndex(current)
  const seenIdx = seen ? rankIndex(seen) : -1
  if (currentIdx <= seenIdx) return null
  setSeenRankId(current)
  return options.announce ? current : null
}
