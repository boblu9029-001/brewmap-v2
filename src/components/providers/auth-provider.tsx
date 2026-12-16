"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"

import {
  BADGES_UNLOCKED_STORAGE_KEY,
  BADGE_RECOMPUTE_EVENT,
  dispatchBadgeRecompute,
  evaluateBadges,
  getUnlockedBadgeIds,
} from "@/lib/coffee/badges"
import { getBarName, setBarName } from "@/lib/coffee/bar-rename-storage"
import {
  BREW_DAYS_STORAGE_KEY,
  BREW_DAY_EVENT,
  BREW_OPEN_COUNT_STORAGE_KEY,
  getBrewDays,
  getBrewOpenCount,
} from "@/lib/coffee/brew-log-storage"
import type { AxisScores, PersonaId } from "@/lib/coffee/persona"
import {
  getPersonaResult,
  setPersonaResult,
} from "@/lib/coffee/persona-storage"
import {
  getSeenRankId,
  setSeenRankId,
  type RpgRankId,
} from "@/lib/coffee/rpg-ranks"

export type ClientUser = {
  id: string
  email: string
  plan: "FREE" | "PRO"
  barName: string | null
  showOnLeaderboard: boolean
  createdAt: string
}

export type CourseAccessState = {
  unlocked: boolean
  source: "PRO" | "CREEM" | "UNLOCK_CODE" | null
}

type AuthModalOptions = {
  tab?: "login" | "register"
  prompt?: string
  onSuccess?: () => void
}

type AuthContextValue = {
  user: ClientUser | null
  courseAccess: CourseAccessState
  loading: boolean
  syncStatus: "idle" | "syncing" | "synced"
  authModalOpen: boolean
  authModalTab: "login" | "register"
  authModalPrompt: string | null
  openAuthModal: (options?: AuthModalOptions) => void
  closeAuthModal: () => void
  completeAuthSuccess: () => void
  refreshSession: () => Promise<ClientUser | null>
  logout: () => Promise<void>
  syncProgressNow: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null)
  const [courseAccess, setCourseAccess] = useState<CourseAccessState>({
    unlocked: false,
    source: null,
  })
  const [loading, setLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "synced">(
    "idle",
  )
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authModalTab, setAuthModalTab] = useState<"login" | "register">("login")
  const [authModalPrompt, setAuthModalPrompt] = useState<string | null>(null)

  const onSuccessRef = useRef<(() => void) | null>(null)
  const syncingRef = useRef(false)
  const userRef = useRef<ClientUser | null>(null)

  useEffect(() => {
    userRef.current = user
  }, [user])

  const syncProgressNow = useCallback(async () => {
    if (!userRef.current || syncingRef.current || typeof window === "undefined") {
      return
    }
    syncingRef.current = true
    setSyncStatus("syncing")
    try {
      const persona = getPersonaResult()
      const payload = {
        brewDays: getBrewDays(),
        brewOpenCount: getBrewOpenCount(),
        personaId: persona?.personaId ?? null,
        personaScores: persona?.scores ?? null,
        badgesUnlocked: getUnlockedBadgeIds(),
        seenRankId: getSeenRankId(),
        barName: getBarName(),
      }

      const res = await fetch("/api/progress/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        setSyncStatus("idle")
        return
      }

      const merged = (await res.json()) as {
        brewDays: string[]
        brewOpenCount: number
        personaId: PersonaId | null
        personaScores: AxisScores | null
        badgesUnlocked: string[]
        seenRankId: RpgRankId | null
        barName: string | null
      }

      try {
        window.localStorage.setItem(
          BREW_DAYS_STORAGE_KEY,
          JSON.stringify(merged.brewDays),
        )
        window.localStorage.setItem(
          BREW_OPEN_COUNT_STORAGE_KEY,
          String(merged.brewOpenCount),
        )
        if (merged.personaId && merged.personaScores) {
          setPersonaResult(merged.personaId, merged.personaScores)
        }
        window.localStorage.setItem(
          BADGES_UNLOCKED_STORAGE_KEY,
          JSON.stringify(merged.badgesUnlocked),
        )
        if (merged.seenRankId) {
          setSeenRankId(merged.seenRankId)
        }
        if (merged.barName) {
          setBarName(merged.barName)
        }
      } catch {
        // ignore storage restrictions
      }

      evaluateBadges()
      window.dispatchEvent(new CustomEvent("brewmap:progress-synced"))
      setSyncStatus("synced")
    } catch {
      setSyncStatus("idle")
    } finally {
      syncingRef.current = false
    }
  }, [])

  const refreshSession = useCallback(async (): Promise<ClientUser | null> => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" })
      if (!res.ok) {
        setUser(null)
        userRef.current = null
        return null
      }
      const data = (await res.json()) as {
        user: ClientUser | null
        courseAccess: CourseAccessState
      }
      setUser(data.user)
      userRef.current = data.user
      setCourseAccess(
        data.courseAccess ?? { unlocked: false, source: null },
      )
      if (data.user) {
        await syncProgressNow()
      } else {
        setSyncStatus("idle")
      }
      return data.user
    } catch {
      return null
    } finally {
      setLoading(false)
    }
  }, [syncProgressNow])

  useEffect(() => {
    void refreshSession()
  }, [refreshSession])

  // Auto-sync when brew days or badges update while logged in
  useEffect(() => {
    if (typeof window === "undefined") return
    let timer: number | null = null

    const scheduleSync = () => {
      if (!userRef.current) return
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        void syncProgressNow()
      }, 600)
    }

    window.addEventListener(BREW_DAY_EVENT, scheduleSync)
    window.addEventListener(BADGE_RECOMPUTE_EVENT, scheduleSync)
    return () => {
      if (timer) window.clearTimeout(timer)
      window.removeEventListener(BREW_DAY_EVENT, scheduleSync)
      window.removeEventListener(BADGE_RECOMPUTE_EVENT, scheduleSync)
    }
  }, [syncProgressNow])

  const openAuthModal = useCallback((options?: AuthModalOptions) => {
    setAuthModalTab(options?.tab ?? "login")
    setAuthModalPrompt(options?.prompt ?? null)
    onSuccessRef.current = options?.onSuccess ?? null
    setAuthModalOpen(true)
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false)
    setAuthModalPrompt(null)
    onSuccessRef.current = null
  }, [])

  const completeAuthSuccess = useCallback(() => {
    const cb = onSuccessRef.current
    setAuthModalOpen(false)
    setAuthModalPrompt(null)
    onSuccessRef.current = null
    void refreshSession().then(() => {
      dispatchBadgeRecompute()
      if (cb) cb()
    })
  }, [refreshSession])

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
    userRef.current = null
    setSyncStatus("idle")
    await refreshSession()
  }, [refreshSession])

  return (
    <AuthContext.Provider
      value={{
        user,
        courseAccess,
        loading,
        syncStatus,
        authModalOpen,
        authModalTab,
        authModalPrompt,
        openAuthModal,
        closeAuthModal,
        completeAuthSuccess,
        refreshSession,
        logout,
        syncProgressNow,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return ctx
}
