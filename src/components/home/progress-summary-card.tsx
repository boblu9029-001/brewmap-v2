"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, Award, Cloud, Flame, ShieldCheck } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import {
  BADGE_DEFS,
  BADGE_RECOMPUTE_EVENT,
  getUnlockedBadgeIds,
  type BadgeId,
} from "@/lib/coffee/badges"
import { getBarName } from "@/lib/coffee/bar-rename-storage"
import {
  BREW_DAY_EVENT,
  getBrewDays,
  getBrewOpenCount,
  getCurrentStreak,
} from "@/lib/coffee/brew-log-storage"
import { PERSONA_BY_ID } from "@/lib/coffee/persona"
import { getPersonaResult } from "@/lib/coffee/persona-storage"
import {
  RANK_DEFS,
  evaluateCurrentRank,
  getRankDef,
  getRpgProgress,
  rankIndex,
  type RpgRankId,
} from "@/lib/coffee/rpg-ranks"

type Snapshot = {
  rankId: RpgRankId | null
  openCount: number
  streak: number
  brewDaysCount: number
  badges: BadgeId[]
  personaName: string | null
  barName: string | null
}

const EMPTY_SNAPSHOT: Snapshot = {
  rankId: null,
  openCount: 0,
  streak: 0,
  brewDaysCount: 0,
  badges: [],
  personaName: null,
  barName: null,
}

export function ProgressSummaryCard() {
  const { user, syncStatus, openAuthModal } = useAuth()
  const [snap, setSnap] = useState<Snapshot>(EMPTY_SNAPSHOT)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const refresh = () => {
      const progress = getRpgProgress()
      const rankId = evaluateCurrentRank(progress)
      const persona = getPersonaResult()
      setSnap({
        rankId,
        openCount: getBrewOpenCount(),
        streak: getCurrentStreak(),
        brewDaysCount: getBrewDays().length,
        badges: getUnlockedBadgeIds(),
        personaName: persona
          ? PERSONA_BY_ID[persona.personaId]?.name ?? null
          : null,
        barName: getBarName(),
      })
      setHydrated(true)
    }

    refresh()
    window.addEventListener(BREW_DAY_EVENT, refresh)
    window.addEventListener(BADGE_RECOMPUTE_EVENT, refresh)
    window.addEventListener("brewmap:progress-synced", refresh)
    return () => {
      window.removeEventListener(BREW_DAY_EVENT, refresh)
      window.removeEventListener(BADGE_RECOMPUTE_EVENT, refresh)
      window.removeEventListener("brewmap:progress-synced", refresh)
    }
  }, [])

  const hasAnyProgress =
    snap.openCount > 0 ||
    snap.badges.length > 0 ||
    Boolean(snap.personaName) ||
    Boolean(snap.barName)

  const currentRankDef = snap.rankId ? getRankDef(snap.rankId) : null
  const nextRankDef = snap.rankId
    ? RANK_DEFS[rankIndex(snap.rankId) + 1] ?? null
    : RANK_DEFS[0]

  const progressPct = nextRankDef
    ? Math.min(
        100,
        Math.round(
          (snap.openCount / Math.max(1, nextRankDef.minOpenCount)) * 100,
        ),
      )
    : 100

  if (hydrated && !hasAnyProgress) {
    return (
      <section className="rounded-xl border border-[#E2D7CC] bg-[#160E0A] p-6 text-[#F7F3EE]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="font-editorial text-xl font-extrabold text-white">
              建立你的手沖實驗檔案
            </h2>
            <p className="text-sm leading-relaxed text-[#C7B8A9]">
              完成 30 秒口味人格測驗或開啟 1 套冠軍配方，即自動追蹤五階段位與 8 枚手沖徽章，免登入即時記錄。
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              href="/champion#brewmap-persona"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#C4661F] px-4 text-sm font-bold text-white transition hover:bg-[#A85416]"
            >
              <span>開始第一筆記錄</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            {!user ? (
              <button
                type="button"
                onClick={() =>
                  openAuthModal({
                    tab: "register",
                    prompt:
                      "建立帳號後，本機的段位、徽章、口味人格與吧台名會自動雲端同步至所有裝置。",
                  })
                }
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-4 text-sm font-semibold text-white transition hover:border-[#E89A52]"
              >
                <Cloud className="size-4 text-[#E89A52]" aria-hidden="true" />
                <span>開啟雲端同步</span>
              </button>
            ) : null}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#E2D7CC] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#160E0A] px-5 py-4 text-white sm:px-6">
        <div>
          <h2 className="font-editorial text-xl font-extrabold text-white">
            {snap.barName ? `${snap.barName} · 實驗檔案` : "我的手沖段位與徽章"}
          </h2>
          <p className="mt-0.5 text-sm text-[#C7B8A9]">
            免登入即時記錄於本機，登入後跨裝置雲端同步。
          </p>
        </div>

        {user ? (
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#34D399]/35 bg-[#34D399]/12 px-3 text-xs font-bold text-[#34D399]">
            <Cloud className="size-3.5" aria-hidden="true" />
            <span>
              {syncStatus === "syncing" ? "同步中…" : "已啟用雲端同步"}
            </span>
          </span>
        ) : (
          <button
            type="button"
            onClick={() =>
              openAuthModal({
                tab: "register",
                prompt:
                  "註冊或登入帳號，即時備份你的手沖段位、8 枚徽章與口味人格。",
              })
            }
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#E89A52]/50 bg-[#E89A52]/12 px-3.5 text-xs font-bold text-white transition hover:bg-[#C4661F]"
          >
            <Cloud className="size-3.5" aria-hidden="true" />
            <span>登入開啟雲端備份</span>
          </button>
        )}
      </div>

      <div className="grid divide-y divide-[#E2D7CC] md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C4C40]">目前段位</span>
            <Award className="size-4 text-[#C4661F]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-editorial text-2xl font-extrabold text-[#1A110C]">
            {currentRankDef ? currentRankDef.name : "尚未定級"}
          </p>
          <p className="mt-1 text-sm text-[#5C4C40]">
            {currentRankDef
              ? currentRankDef.unlockLine
              : "開啟任一冠軍方案即可升為「新手注水員」"}
          </p>
          {nextRankDef ? (
            <div className="mt-4 space-y-1.5">
              <div className="flex justify-between font-telemetry text-xs text-[#5C4C40]">
                <span>下一段位：{nextRankDef.name}</span>
                <span className="font-bold text-[#1A110C]">
                  {snap.openCount}/{nextRankDef.minOpenCount}
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE8DF]"
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`距離下一段位進度 ${progressPct}%`}
              >
                <div
                  className="h-full rounded-full bg-[#C4661F] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C4C40]">
              手沖實測數據
            </span>
            <Flame className="size-4 text-[#C4661F]" aria-hidden="true" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-telemetry">
            <div>
              <p className="text-2xl font-bold text-[#1A110C]">
                {snap.openCount}
              </p>
              <p className="mt-0.5 text-xs text-[#5C4C40]">開啟配方</p>
            </div>
            <div>
              <p
                className={`text-2xl font-bold ${
                  snap.streak > 0 ? "text-[#157359]" : "text-[#1A110C]"
                }`}
              >
                {snap.streak}
              </p>
              <p className="mt-0.5 text-xs text-[#5C4C40]">連續天數</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#1A110C]">
                {snap.brewDaysCount}
              </p>
              <p className="mt-0.5 text-xs text-[#5C4C40]">累計日數</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-[#5C4C40]">
            口味人格：
            <span className="font-bold text-[#1A110C]">
              {snap.personaName ?? "尚未測驗"}
            </span>
          </p>
        </div>

        <div className="flex flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#5C4C40]">
                已解鎖徽章（
                <span className="font-telemetry">
                  {snap.badges.length}/{BADGE_DEFS.length}
                </span>
                ）
              </span>
              <ShieldCheck
                className={`size-4 ${
                  snap.badges.length > 0 ? "text-[#157359]" : "text-[#5C4C40]"
                }`}
                aria-hidden="true"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {BADGE_DEFS.map((b) => {
                const unlocked = snap.badges.includes(b.id)
                return (
                  <span
                    key={b.id}
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                      unlocked
                        ? "border-[#157359]/35 bg-[#157359]/10 text-[#157359]"
                        : "border-[#E2D7CC] bg-[#F7F3EE] text-[#5C4C40]"
                    }`}
                  >
                    {b.name}
                  </span>
                )
              })}
            </div>
          </div>

          <Link
            href="/champion#brewmap-rpg"
            className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#B85D19] hover:underline"
          >
            <span>查看完整段位與徽章牆</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
