import type { AxisScores, PersonaId } from "@/lib/coffee/persona"
import { emptyScores, PERSONA_BY_ID } from "@/lib/coffee/persona"

const STORAGE_KEY = "brewmap.personaResult"

export type StoredPersonaResult = {
  personaId: PersonaId
  scores: AxisScores
  savedAt: string
}

function isPersonaId(value: unknown): value is PersonaId {
  return typeof value === "string" && value in PERSONA_BY_ID
}

function parseScores(raw: unknown): AxisScores | null {
  if (!raw || typeof raw !== "object") return null
  const obj = raw as Record<string, unknown>
  const scores = emptyScores()
  for (const key of Object.keys(scores) as (keyof AxisScores)[]) {
    const n = obj[key]
    if (typeof n !== "number" || !Number.isFinite(n) || n < 0) return null
    scores[key] = Math.floor(n)
  }
  return scores
}

export function getPersonaResult(): StoredPersonaResult | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== "object") return null
    const data = parsed as Record<string, unknown>
    if (!isPersonaId(data.personaId)) return null
    const scores = parseScores(data.scores)
    if (!scores) return null
    const savedAt =
      typeof data.savedAt === "string" ? data.savedAt : new Date().toISOString()
    return { personaId: data.personaId, scores, savedAt }
  } catch {
    return null
  }
}

export function setPersonaResult(
  personaId: PersonaId,
  scores: AxisScores,
): void {
  if (typeof window === "undefined") return
  const payload: StoredPersonaResult = {
    personaId,
    scores,
    savedAt: new Date().toISOString(),
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // ignore quota / private mode
  }
}

export function clearPersonaResult(): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
