"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, Award, Crown, Flame, Shield, Trophy } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"

type LeaderboardEntry = {
  id: string
  displayName: string
  isPro: boolean
  weekDays: number
  currentStreak: number
  totalDays: number
  brewOpenCount: number
  rankId: string | null
  rankName: string
  personaName: string | null
}

export default function LeaderboardPage() {
  const { user, openAuthModal, refreshSession } = useAuth()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(false)

  const fetchBoard = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/lab/leaderboard", { cache: "no-store" })
      if (!res.ok) return
      const data = (await res.json()) as { entries: LeaderboardEntry[] }
      setEntries(data.entries)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchBoard()
  }, [fetchBoard])

  async function toggleOptIn() {
    if (!user) {
      openAuthModal({
        tab: "login",
        prompt: "登入後即可自由開關是否公開參與本週手沖排行榜。",
      })
      return
    }

    setToggling(true)
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showOnLeaderboard: !user.showOnLeaderboard }),
      })
      if (res.ok) {
        await refreshSession()
        await fetchBoard()
      }
    } finally {
      setToggling(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="space-y-3 border-b-2 border-[#160E0A] pb-5">
        <Link
          href="/lab"
          className="inline-flex min-h-10 items-center gap-1 text-xs font-bold text-[#5C4C40] hover:text-[#160E0A]"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>返回實驗室進階區</span>
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-telemetry text-xs font-bold text-[#157359]">
              OPT-IN WEEKLY BOARD · MACAU MON–SUN
            </p>
            <h1 className="mt-1 font-editorial text-3xl font-extrabold text-[#160E0A]">
              手沖排行榜
            </h1>
            <p className="mt-1 text-sm text-[#5C4C40]">
              絕不顯示 Email，只展示自家吧台名稱、本週沖煮天數與段位。隨時一鍵退出。
            </p>
          </div>

          <Button
            type="button"
            variant={user?.showOnLeaderboard ? "outline" : "accent"}
            disabled={toggling}
            onClick={() => void toggleOptIn()}
          >
            <Shield className="size-4" aria-hidden="true" />
            <span>
              {toggling
                ? "更新中…"
                : user?.showOnLeaderboard
                  ? "已公開上榜（點擊隱藏）"
                  : "自願加入本週排行"}
            </span>
          </Button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#5C4C40]">載入排行榜中…</p>
      ) : entries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D4C6B8] bg-[#F7F3EE] p-10 text-center">
          <Trophy
            className="mx-auto size-8 text-[#160E0A]"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-bold text-[#160E0A]">
            本週排行榜尚在虛位以待
          </p>
          <p className="mt-1 text-xs text-[#5C4C40]">
            點擊右上角「自願加入本週排行」，成為第一個亮燈上榜的吧台。
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E2D7CC] overflow-hidden rounded-lg border border-[#160E0A] bg-white">
          {entries.map((entry, idx) => {
            const isMe = user?.id === entry.id
            return (
              <div
                key={entry.id}
                className={`flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-5 ${
                  isMe ? "bg-[#F7F3EE]" : "bg-white"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded font-telemetry text-sm font-bold ${
                      idx === 0
                        ? "bg-[#C4661F] text-white"
                        : idx === 1
                          ? "bg-[#160E0A] text-white"
                          : idx === 2
                            ? "bg-[#5C4C40] text-white"
                            : "bg-[#F7F3EE] text-[#5C4C40]"
                    }`}
                  >
                    #{idx + 1}
                  </span>

                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-[#160E0A]">
                        {entry.displayName}
                      </span>
                      {entry.isPro ? (
                        <span className="inline-flex items-center gap-0.5 rounded bg-[#C4661F] px-1.5 py-0.5 font-telemetry text-[10px] font-bold text-white">
                          <Crown className="size-2.5" aria-hidden="true" />
                          PRO
                        </span>
                      ) : null}
                      {isMe ? (
                        <span className="rounded bg-[#160E0A] px-2 py-0.5 text-[10px] font-bold text-white">
                          YOU
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#5C4C40]">
                      <span className="inline-flex items-center gap-1">
                        <Award
                          className="size-3 text-[#C4661F]"
                          aria-hidden="true"
                        />
                        {entry.rankName}
                      </span>
                      {entry.personaName ? (
                        <span>· {entry.personaName}</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-right font-telemetry">
                  <div>
                    <p className="text-lg font-bold text-[#157359]">
                      {entry.weekDays} 日
                    </p>
                    <p className="text-[11px] text-[#5C4C40]">本週沖煮</p>
                  </div>
                  <div>
                    <p className="flex items-center justify-end gap-1 text-base font-bold text-[#160E0A]">
                      <Flame
                        className="size-3.5 text-[#C4661F]"
                        aria-hidden="true"
                      />
                      {entry.currentStreak}
                    </p>
                    <p className="text-[11px] text-[#5C4C40]">連續天數</p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-base font-bold text-[#160E0A]">
                      {entry.brewOpenCount}
                    </p>
                    <p className="text-[11px] text-[#5C4C40]">累計開沖</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
