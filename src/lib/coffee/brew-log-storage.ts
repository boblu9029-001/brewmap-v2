/** BrewMap #2a/#2b — local Macau-day brew log for streak + event badges */

import { macauDayKey } from "@/lib/coffee/pulse"

export const BREW_DAYS_STORAGE_KEY = "brewmap.brewDays"
export const BREW_OPEN_COUNT_STORAGE_KEY = "brewmap.brewOpenCount"
export const BREW_DAY_EVENT = "brewmap:brew-day"

function parseDayKeys(raw: string | null): string[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const days = parsed.filter(
      (d): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d),
    )
    return Array.from(new Set(days)).sort()
  } catch {
    return []
  }
}

/** All recorded Macau calendar days (YYYY-MM-DD), sorted ascending. */
export function getBrewDays(): string[] {
  if (typeof window === "undefined") return []
  try {
    return parseDayKeys(window.localStorage.getItem(BREW_DAYS_STORAGE_KEY))
  } catch {
    return []
  }
}

function writeBrewDays(days: string[]): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(
      BREW_DAYS_STORAGE_KEY,
      JSON.stringify(Array.from(new Set(days)).sort()),
    )
  } catch {
    // ignore quota / private mode
  }
}

/** Total times a champion recipe was opened (not unique days). */
export function getBrewOpenCount(): number {
  if (typeof window === "undefined") return 0
  try {
    const raw = window.localStorage.getItem(BREW_OPEN_COUNT_STORAGE_KEY)
    if (!raw) return 0
    const n = Number.parseInt(raw, 10)
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

function writeBrewOpenCount(count: number): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(
      BREW_OPEN_COUNT_STORAGE_KEY,
      String(Math.max(0, Math.floor(count))),
    )
  } catch {
    // ignore quota / private mode
  }
}

function incrementBrewOpenCount(): number {
  const next = getBrewOpenCount() + 1
  writeBrewOpenCount(next)
  return next
}

/** Shift a YYYY-MM-DD key by `delta` calendar days (Macau wall date as UTC noon). */
export function shiftDayKey(dayKey: string, delta: number): string {
  const [y, m, d] = dayKey.split("-").map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  dt.setUTCDate(dt.getUTCDate() + delta)
  const yy = dt.getUTCFullYear()
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0")
  const dd = String(dt.getUTCDate()).padStart(2, "0")
  return `${yy}-${mm}-${dd}`
}

/**
 * Monday (inclusive) of the Macau natural week containing `dayKey`.
 * Week = Mon–Sun (ISO-style; Sunday → previous Monday).
 */
export function getWeekMonday(dayKey: string): string {
  const [y, m, d] = dayKey.split("-").map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  const dow = dt.getUTCDay() // 0=Sun … 6=Sat
  const offsetToMon = dow === 0 ? -6 : 1 - dow
  return shiftDayKey(dayKey, offsetToMon)
}

/** Distinct brew days in the same Macau Mon–Sun week as today. */
export function countBrewDaysInCurrentWeek(
  days: string[] = getBrewDays(),
  today: string = macauDayKey(),
): number {
  const monday = getWeekMonday(today)
  const sunday = shiftDayKey(monday, 6)
  return days.filter((d) => d >= monday && d <= sunday).length
}

/**
 * Current streak: consecutive Macau days ending at today if today has a brew,
 * else ending yesterday if yesterday has a brew; otherwise 0.
 */
export function getCurrentStreak(days: string[] = getBrewDays()): number {
  if (days.length === 0) return 0
  const set = new Set(days)
  const today = macauDayKey()
  const yesterday = shiftDayKey(today, -1)

  let tip: string | null = null
  if (set.has(today)) tip = today
  else if (set.has(yesterday)) tip = yesterday
  else return 0

  let streak = 0
  let cursor = tip
  while (set.has(cursor)) {
    streak += 1
    cursor = shiftDayKey(cursor, -1)
  }
  return streak
}

/**
 * Longest consecutive Macau-day streak ever in the brew-day log
 * (not limited to the current tip). Used by RPG rank 5.
 */
export function getMaxStreak(days: string[] = getBrewDays()): number {
  if (days.length === 0) return 0
  const sorted = Array.from(new Set(days)).sort()
  let max = 1
  let run = 1
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === shiftDayKey(sorted[i - 1], 1)) {
      run += 1
      if (run > max) max = run
    } else {
      run = 1
    }
  }
  return max
}

/**
 * Comeback eligible: today is a brew day, and the previous brew day
 * was before yesterday (streak had broken).
 */
export function isComebackEligible(
  days: string[] = getBrewDays(),
  today: string = macauDayKey(),
): boolean {
  if (!days.includes(today)) return false
  const prior = days.filter((d) => d < today)
  if (prior.length === 0) return false
  const lastPrior = prior[prior.length - 1]
  const yesterday = shiftDayKey(today, -1)
  return lastPrior < yesterday
}

/**
 * Record today's Macau day as a brew day. Always increments open count.
 * Returns whether the day was newly added.
 * Dispatches `brewmap:brew-day` so BadgesCard can recompute.
 */
export function recordBrewDay(date: Date = new Date()): boolean {
  if (typeof window === "undefined") return false
  incrementBrewOpenCount()
  const day = macauDayKey(date)
  const existing = getBrewDays()
  if (existing.includes(day)) {
    dispatchBrewDayEvent(day, false)
    return false
  }
  writeBrewDays([...existing, day])
  dispatchBrewDayEvent(day, true)
  return true
}

function dispatchBrewDayEvent(day: string, isNew: boolean): void {
  if (typeof window === "undefined") return
  try {
    window.dispatchEvent(
      new CustomEvent(BREW_DAY_EVENT, { detail: { day, isNew } }),
    )
  } catch {
    // ignore
  }
}
