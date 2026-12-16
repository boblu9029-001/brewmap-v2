/** BrewMap #2a/#2b — streak + event badges */

import { getBarName } from "@/lib/coffee/bar-rename-storage"
import {
  countBrewDaysInCurrentWeek,
  getBrewDays,
  getBrewOpenCount,
  getCurrentStreak,
  isComebackEligible,
} from "@/lib/coffee/brew-log-storage"
import { getPersonaResult } from "@/lib/coffee/persona-storage"

export const BADGES_UNLOCKED_STORAGE_KEY = "brewmap.badgesUnlocked"
export const BADGE_RECOMPUTE_EVENT = "brewmap:badges-recompute"

export type BadgeId =
  | "first_brew"
  | "persona"
  | "bar"
  | "week_active"
  | "brew_100"
  | "streak_3"
  | "streak_7"
  | "comeback"

export type BadgeDef = {
  id: BadgeId
  name: string
  unlockLine: string
  kind: "streak" | "event"
  /** Minimum current streak to unlock (streak badges only) */
  streakMin?: number
}

export const BADGE_SECTION_TITLE = "手沖徽章"
export const BADGE_SECTION_SUBTITLE = "做完動作就解鎖——唔靠好友榜"
export const BADGE_LOCKED_LABEL = "未解鎖"

export function badgeUnlockToast(name: string): string {
  return `解鎖咗：${name}`
}

/** #2a/#2b locked copy — do not invent names or lines */
export const BADGE_DEFS: readonly BadgeDef[] = [
  {
    id: "first_brew",
    name: "首沖香印",
    unlockLine: "第一杯落地，香氣印章蓋上。",
    kind: "event",
  },
  {
    id: "persona",
    name: "人格覺醒章",
    unlockLine: "你終於有名——口味人格覺醒。",
    kind: "event",
  },
  {
    id: "bar",
    name: "吧台開張燈",
    unlockLine: "自家吧台亮燈，今日起開張。",
    kind: "event",
  },
  {
    id: "week_active",
    name: "週活躍星",
    unlockLine: "呢週有嚟：火未熄。",
    kind: "event",
  },
  {
    id: "brew_100",
    name: "百次手感章",
    unlockLine: "一百次之後，手比腦更早知水溫。",
    kind: "event",
  },
  {
    id: "streak_3",
    name: "三日微熱",
    unlockLine: "三日——手感開始記得熱水溫度。",
    kind: "streak",
    streakMin: 3,
  },
  {
    id: "streak_7",
    name: "一週小火苗",
    unlockLine: "七日不斷線，小火苗駐心。",
    kind: "streak",
    streakMin: 7,
  },
  {
    id: "comeback",
    name: "斷線回歸章",
    unlockLine: "冇事，返嚟就得。火苗可以重新點。",
    kind: "event",
  },
] as const

const BADGE_ID_SET = new Set<string>(BADGE_DEFS.map((b) => b.id))

function isBadgeId(value: unknown): value is BadgeId {
  return typeof value === "string" && BADGE_ID_SET.has(value)
}

export function getUnlockedBadgeIds(): BadgeId[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(BADGES_UNLOCKED_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return Array.from(new Set(parsed.filter(isBadgeId)))
  } catch {
    return []
  }
}

function writeUnlocked(ids: BadgeId[]): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(
      BADGES_UNLOCKED_STORAGE_KEY,
      JSON.stringify(Array.from(new Set(ids))),
    )
  } catch {
    // ignore quota / private mode
  }
}

/** Persist unlock; already-unlocked stays unlocked. Returns true if newly unlocked. */
export function unlockBadge(id: BadgeId): boolean {
  const current = getUnlockedBadgeIds()
  if (current.includes(id)) return false
  writeUnlocked([...current, id])
  return true
}

function isEarned(id: BadgeId, streak: number): boolean {
  switch (id) {
    case "first_brew":
      return getBrewDays().length >= 1
    case "persona":
      return getPersonaResult() != null
    case "bar": {
      const name = getBarName()
      return name != null && name.length > 0
    }
    case "week_active":
      return countBrewDaysInCurrentWeek() >= 3
    case "brew_100":
      return getBrewOpenCount() >= 100
    case "streak_3":
      return streak >= 3
    case "streak_7":
      return streak >= 7
    case "comeback":
      return isComebackEligible()
    default:
      return false
  }
}

/**
 * Evaluate all badge conditions; unlock newly earned.
 * Returns ids unlocked in this call (for toasts). Already-unlocked are kept.
 */
export function evaluateBadges(streak: number = getCurrentStreak()): BadgeId[] {
  const newly: BadgeId[] = []
  for (const def of BADGE_DEFS) {
    if (isEarned(def.id, streak)) {
      if (unlockBadge(def.id)) newly.push(def.id)
    }
  }
  return newly
}

export function getBadgeDef(id: BadgeId): BadgeDef | undefined {
  return BADGE_DEFS.find((b) => b.id === id)
}

export function dispatchBadgeRecompute(): void {
  if (typeof window === "undefined") return
  try {
    window.dispatchEvent(new CustomEvent(BADGE_RECOMPUTE_EVENT))
  } catch {
    // ignore
  }
}
