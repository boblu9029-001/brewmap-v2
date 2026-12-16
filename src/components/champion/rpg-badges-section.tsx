"use client"

import { useEffect, useState } from "react"
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Cloud,
  Lock,
  ShieldCheck,
} from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import {
  BADGE_DEFS,
  BADGE_LOCKED_LABEL,
  BADGE_RECOMPUTE_EVENT,
  BADGE_SECTION_SUBTITLE,
  BADGE_SECTION_TITLE,
  getUnlockedBadgeIds,
  type BadgeId,
} from "@/lib/coffee/badges"
import { BREW_DAY_EVENT } from "@/lib/coffee/brew-log-storage"
import {
  RANK_DEFS,
  RPG_NOT_REACHED_LABEL,
  RPG_SECTION_SUBTITLE,
  RPG_SECTION_TITLE,
  evaluateCurrentRank,
  getRankDef,
  getRpgProgress,
  isRankReached,
  type RpgProgress,
  type RpgRankId,
} from "@/lib/coffee/rpg-ranks"

const BADGE_ACTION_HREF: Partial<
  Record<BadgeId, { href: string; label: string }>
> = {
  first_brew: { href: "#brewmap-champion-recipes", label: "開啟冠軍方案" },
  persona: { href: "#brewmap-persona", label: "去做測驗" },
  bar: { href: "#brewmap-bar-rename", label: "幫吧台改名" },
}

export function RpgBadgesSection() {
  const { user } = useAuth()
  const [progress, setProgress] = useState<RpgProgress>({
    openCount: 0,
    hasPersona: false,
    maxStreak: 0,
  })
  const [currentRankId, setCurrentRankId] = useState<RpgRankId | null>(null)
  const [unlockedBadges, setUnlockedBadges] = useState<BadgeId[]>([])

  useEffect(() => {
    const refresh = () => {
      const p = getRpgProgress()
      setProgress(p)
      setCurrentRankId(evaluateCurrentRank(p))
      setUnlockedBadges(getUnlockedBadgeIds())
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

  const currentRankDef = currentRankId ? getRankDef(currentRankId) : null

  return (
    <section
      id="brewmap-rpg"
      className="scroll-mt-20 space-y-6 rounded-lg border border-[#160E0A] bg-white p-5 sm:p-7"
    >
      {/* RPG Five Ranks */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E2D7CC] pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-editorial text-2xl font-extrabold text-[#160E0A]">
              <Award className="size-5 text-[#C4661F]" aria-hidden="true" />
              <span>{RPG_SECTION_TITLE}</span>
            </h2>
            <p className="mt-1 text-sm text-[#5C4C40]">{RPG_SECTION_SUBTITLE}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {currentRankDef ? (
              <span className="rounded bg-[#160E0A] px-3 py-1 text-xs font-bold text-white">
                而家：{currentRankDef.name}
              </span>
            ) : null}
            {user ? (
              <span className="inline-flex items-center gap-1.5 rounded bg-[#157359]/12 px-3 py-1 text-xs font-bold text-[#157359]">
                <Cloud className="size-3.5" aria-hidden="true" />
                <span>已啟用雲端同步</span>
              </span>
            ) : null}
          </div>
        </div>

        <div className="grid divide-y divide-[#E2D7CC] overflow-hidden rounded-md border border-[#E2D7CC] sm:grid-cols-2 sm:divide-x lg:grid-cols-5 lg:divide-y-0">
          {RANK_DEFS.map((rank, index) => {
            const reached = isRankReached(rank.id, progress)
            const isCurrent = currentRankId === rank.id
            return (
              <div
                key={rank.id}
                className={`p-4 ${
                  isCurrent
                    ? "bg-[#160E0A] text-white"
                    : reached
                      ? "bg-white text-[#160E0A]"
                      : "bg-[#F7F3EE] text-[#160E0A]"
                }`}
              >
                <div className="flex items-center justify-between font-telemetry text-xs">
                  <span
                    className={`font-bold ${
                      isCurrent ? "text-[#C4661F]" : "text-[#5C4C40]"
                    }`}
                  >
                    LV.0{index + 1}
                  </span>
                  {reached ? (
                    <span
                      className={`inline-flex items-center ${
                        isCurrent ? "text-[#34D399]" : "text-[#157359]"
                      }`}
                    >
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      <span className="sr-only">已達成</span>
                    </span>
                  ) : (
                    <span className="text-[#5C4C40]">
                      {RPG_NOT_REACHED_LABEL}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-base font-extrabold">{rank.name}</p>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isCurrent ? "text-[#D4C6B8]" : "text-[#5C4C40]"
                  }`}
                >
                  {rank.unlockLine}
                </p>
                <p
                  className={`mt-2.5 font-telemetry text-[11px] font-bold ${
                    isCurrent ? "text-[#C4661F]" : "text-[#160E0A]"
                  }`}
                >
                  {rank.id === "novice"
                    ? "開啟 1 次方案或測驗"
                    : rank.id === "master"
                      ? `≥ ${rank.minOpenCount} 次且連沖 ≥ 7 日`
                      : `累計開啟 ≥ ${rank.minOpenCount} 次`}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* 8 Badges */}
      <div className="space-y-4 border-t border-[#E2D7CC] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-editorial text-xl font-extrabold text-[#160E0A]">
              <ShieldCheck
                className="size-5 text-[#157359]"
                aria-hidden="true"
              />
              <span>{BADGE_SECTION_TITLE}</span>
            </h3>
            <p className="mt-0.5 text-sm text-[#5C4C40]">
              {BADGE_SECTION_SUBTITLE}
              {user?.showOnLeaderboard
                ? " · 你已於實驗室啟用自願公開排行榜"
                : ""}
            </p>
          </div>
          <span className="rounded border border-[#E2D7CC] bg-[#F7F3EE] px-3 py-1 font-telemetry text-xs font-bold text-[#160E0A]">
            {unlockedBadges.length} / {BADGE_DEFS.length} UNLOCKED
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BADGE_DEFS.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id)
            const action = !unlocked ? BADGE_ACTION_HREF[badge.id] : undefined
            return (
              <div
                key={badge.id}
                className={`flex flex-col justify-between rounded-md border p-4 ${
                  unlocked
                    ? "border-[#160E0A] bg-white"
                    : "border-[#E2D7CC] bg-[#F7F3EE]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#160E0A]">
                      {badge.name}
                    </span>
                    {unlocked ? (
                      <span className="inline-flex items-center text-[#157359]">
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                        <span className="sr-only">已解鎖</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5C4C40]">
                        <Lock className="size-3" aria-hidden="true" />
                        <span>{BADGE_LOCKED_LABEL}</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C4C40]">
                    {badge.unlockLine}
                  </p>
                </div>

                {action ? (
                  <a
                    href={action.href}
                    className="mt-3 inline-flex items-center gap-0.5 text-xs font-bold text-[#C4661F] hover:underline"
                  >
                    <span>{action.label}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
