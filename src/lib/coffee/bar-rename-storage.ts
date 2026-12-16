const STORAGE_KEY = "brewmap.barName"

export function getBarName(): string | null {
  if (typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    if (!value) return null
    const trimmed = value.trim()
    return trimmed.length > 0 ? trimmed : null
  } catch {
    return null
  }
}

export function setBarName(name: string): void {
  if (typeof window === "undefined") return
  const trimmed = name.trim()
  if (!trimmed) return
  try {
    window.localStorage.setItem(STORAGE_KEY, trimmed)
  } catch {
    // ignore quota / private mode
  }
}

export function clearBarName(): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
