/** BrewMap 課頁參數筆記 — localStorage only（同裝置；不設跨裝置帳號） */

export const COURSE_PARAM_NOTES_STORAGE_KEY = "brewmap.courseParamNotes"
export const COURSE_PARAM_NOTES_EVENT = "brewmap:course-param-notes"

export type CourseParamNote = {
  id: string
  createdAt: string
  dose: string
  ratio: string
  temp: string
  grind: string
  totalTime: string
  sensory: string
}

/** Stable empty list for useSyncExternalStore (same reference every call). */
export const EMPTY_COURSE_PARAM_NOTES: readonly CourseParamNote[] = []

function isNote(value: unknown): value is CourseParamNote {
  if (!value || typeof value !== "object") return false
  const n = value as Record<string, unknown>
  return (
    typeof n.id === "string" &&
    typeof n.createdAt === "string" &&
    typeof n.dose === "string" &&
    typeof n.ratio === "string" &&
    typeof n.temp === "string" &&
    typeof n.grind === "string" &&
    typeof n.totalTime === "string" &&
    typeof n.sensory === "string"
  )
}

function parseNotes(raw: string | null): CourseParamNote[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isNote)
  } catch {
    return []
  }
}

/** Cache so useSyncExternalStore getSnapshot returns a stable reference. */
let cachedRaw: string | null | undefined = undefined
let cachedNotes: CourseParamNote[] = EMPTY_COURSE_PARAM_NOTES as CourseParamNote[]

function readRaw(): string | null {
  if (typeof window === "undefined") return null
  try {
    return window.localStorage.getItem(COURSE_PARAM_NOTES_STORAGE_KEY)
  } catch {
    return null
  }
}

function notesFromRaw(raw: string | null): CourseParamNote[] {
  if (raw === cachedRaw) return cachedNotes
  cachedRaw = raw
  const parsed = parseNotes(raw)
  cachedNotes =
    parsed.length === 0
      ? (EMPTY_COURSE_PARAM_NOTES as CourseParamNote[])
      : parsed
  return cachedNotes
}

function invalidateCache(): void {
  cachedRaw = undefined
}

function notify(): void {
  if (typeof window === "undefined") return
  window.dispatchEvent(new Event(COURSE_PARAM_NOTES_EVENT))
}

/** All param notes on this device, oldest → newest. */
export function getCourseParamNotes(): CourseParamNote[] {
  if (typeof window === "undefined") {
    return EMPTY_COURSE_PARAM_NOTES as CourseParamNote[]
  }
  return notesFromRaw(readRaw())
}

/**
 * Snapshot for useSyncExternalStore — same array reference until storage changes.
 */
export function getCourseParamNotesSnapshot(): CourseParamNote[] {
  return getCourseParamNotes()
}

export function getCourseParamNotesServerSnapshot(): CourseParamNote[] {
  return EMPTY_COURSE_PARAM_NOTES as CourseParamNote[]
}

function writeNotes(notes: CourseParamNote[]): void {
  if (typeof window === "undefined") return
  try {
    const raw = JSON.stringify(notes)
    window.localStorage.setItem(COURSE_PARAM_NOTES_STORAGE_KEY, raw)
    cachedRaw = raw
    cachedNotes =
      notes.length === 0
        ? (EMPTY_COURSE_PARAM_NOTES as CourseParamNote[])
        : notes
    notify()
  } catch {
    // ignore quota / private mode
  }
}

export type CourseParamNoteInput = {
  dose: string
  ratio: string
  temp: string
  grind: string
  totalTime: string
  sensory: string
}

/** Append one note (same device only). Returns the saved note or null on failure. */
export function addCourseParamNote(
  input: CourseParamNoteInput,
): CourseParamNote | null {
  if (typeof window === "undefined") return null
  const note: CourseParamNote = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    dose: input.dose.trim(),
    ratio: input.ratio.trim(),
    temp: input.temp.trim(),
    grind: input.grind.trim(),
    totalTime: input.totalTime.trim(),
    sensory: input.sensory.trim(),
  }
  const next = [...getCourseParamNotes(), note]
  writeNotes(next)
  return note
}

/** Last two notes for side-by-side compare (newest pair). */
export function getLastTwoCourseParamNotes(): CourseParamNote[] {
  const notes = getCourseParamNotes()
  if (notes.length < 2) return []
  return notes.slice(-2)
}

export function subscribeCourseParamNotes(
  onStoreChange: () => void,
): () => void {
  if (typeof window === "undefined") return () => {}
  const wrapped = () => {
    invalidateCache()
    onStoreChange()
  }
  window.addEventListener(COURSE_PARAM_NOTES_EVENT, wrapped)
  window.addEventListener("storage", wrapped)
  return () => {
    window.removeEventListener(COURSE_PARAM_NOTES_EVENT, wrapped)
    window.removeEventListener("storage", wrapped)
  }
}
