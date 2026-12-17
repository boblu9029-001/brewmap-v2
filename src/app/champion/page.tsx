"use client"

import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import {
  Activity,
  Award,
  ChevronDown,
  ChevronUp,
  Flame,
  Search,
  Trophy,
  X,
} from "lucide-react"

import { BarRenameCard } from "@/components/champion/bar-rename-card"
import { PersonaQuizCard } from "@/components/champion/persona-quiz-card"
import { RecipeDetailModal } from "@/components/champion/recipe-detail-modal"
import { RpgBadgesSection } from "@/components/champion/rpg-badges-section"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CHAMPION_RECIPES } from "@/data/champions"
import {
  badgeUnlockToast,
  dispatchBadgeRecompute,
  evaluateBadges,
  getBadgeDef,
  type BadgeId,
} from "@/lib/coffee/badges"
import {
  countBrewDaysInCurrentWeek,
  getBrewOpenCount,
  getCurrentStreak,
  recordBrewDay,
} from "@/lib/coffee/brew-log-storage"
import {
  getRankDef,
  rpgRankUpToast,
  syncRankSeen,
  type RpgRankId,
} from "@/lib/coffee/rpg-ranks"
import type { ChampionRecipe } from "@/lib/coffee/types"

const METHOD_FILTERS = ["全部", "手沖", "愛樂壓", "虹吸"]

const ANCHOR_NAV = [
  { href: "#brewmap-champion-recipes", label: "冠軍方案庫" },
  { href: "#brewmap-persona", label: "口味人格測驗" },
  { href: "#brewmap-bar-rename", label: "吧台改名卡" },
  { href: "#brewmap-pulse", label: "手沖脈搏" },
  { href: "#brewmap-rpg", label: "段位與徽章" },
]

type PulseState = {
  dayKey: string
  todayCount: number
  totalCount: number
}

export default function ChampionPage() {
  const [query, setQuery] = useState("")
  const [methodFilter, setMethodFilter] = useState("全部")
  const [expanded, setExpanded] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState<ChampionRecipe | null>(
    null,
  )
  const [toasts, setToasts] = useState<string[]>([])
  const [pulse, setPulse] = useState<PulseState | null>(null)
  const [myStats, setMyStats] = useState({ weekDays: 0, streak: 0, openCount: 0 })

  useEffect(() => {
    syncRankSeen(undefined, { announce: false })

    const refreshMyStats = () => {
      setMyStats({
        weekDays: countBrewDaysInCurrentWeek(),
        streak: getCurrentStreak(),
        openCount: getBrewOpenCount(),
      })
    }
    refreshMyStats()

    fetch("/api/pulse", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: PulseState | null) => {
        if (d) setPulse(d)
      })
      .catch(() => {})

    window.addEventListener("brewmap:progress-synced", refreshMyStats)
    return () => {
      window.removeEventListener("brewmap:progress-synced", refreshMyStats)
    }
  }, [])

  function pushToasts(rawCodes: string[]) {
    const texts: string[] = []
    for (const item of rawCodes) {
      if (item.startsWith("rank:")) {
        const id = item.slice(5) as RpgRankId
        const def = getRankDef(id)
        if (def) texts.push(rpgRankUpToast(def.name))
      } else if (item.startsWith("badge:")) {
        const id = item.slice(6) as BadgeId
        const def = getBadgeDef(id)
        if (def) texts.push(badgeUnlockToast(def.name))
      }
    }
    if (texts.length === 0) return
    setToasts(texts)
    window.setTimeout(() => setToasts([]), 4500)
  }

  function handleOpenRecipe(recipe: ChampionRecipe) {
    setSelectedRecipe(recipe)
    recordBrewDay()
    const newBadges = evaluateBadges()
    const newRank = syncRankSeen(undefined, { announce: true })
    dispatchBadgeRecompute()

    setMyStats({
      weekDays: countBrewDaysInCurrentWeek(),
      streak: getCurrentStreak(),
      openCount: getBrewOpenCount(),
    })

    const codes: string[] = []
    if (newRank) codes.push(`rank:${newRank}`)
    for (const b of newBadges) codes.push(`badge:${b}`)
    pushToasts(codes)

    fetch("/api/pulse", { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: PulseState | null) => {
        if (d) setPulse(d)
      })
      .catch(() => {})
  }

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CHAMPION_RECIPES.filter((r) => {
      if (methodFilter !== "全部" && r.method !== methodFilter) return false
      if (!q) return true
      return (
        r.title.toLowerCase().includes(q) ||
        r.champion.toLowerCase().includes(q) ||
        (r.flavor_notes ?? "").toLowerCase().includes(q) ||
        (r.origin ?? "").toLowerCase().includes(q)
      )
    })
  }, [query, methodFilter])

  const isSearching = query.trim().length > 0 || methodFilter !== "全部"
  const visibleRecipes =
    expanded || isSearching ? filteredRecipes : filteredRecipes.slice(0, 3)

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-6 sm:px-6 sm:py-10">
      {/* High-Contrast Hardware Toast */}
      {toasts.length > 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-5 z-[60] flex max-w-xs flex-col gap-2"
        >
          {toasts.map((msg) => (
            <div
              key={msg}
              className="flex items-center justify-between gap-3 rounded-md border border-[#C4661F] bg-[#160E0A] px-4 py-3 text-sm font-bold text-white shadow-2xl"
            >
              <span className="flex items-center gap-2">
                <Award
                  className="size-4 shrink-0 text-[#C4661F]"
                  aria-hidden="true"
                />
                <span>{msg}</span>
              </span>
              <button
                type="button"
                onClick={() => setToasts([])}
                className="inline-flex size-7 items-center justify-center rounded text-[#B8A696] hover:bg-white/10 hover:text-white"
                aria-label="關閉通知"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {/* Photographic Coffee Bar Masthead + 1:1 DOM-Ordered Quick Anchor Pills */}
      <div className="relative overflow-hidden rounded-2xl border border-[#2C1E16] bg-[#120B08] p-5 text-white sm:p-7">
        <div className="absolute inset-0">
          <Image
            src="/images/champion-brew-bar.jpg"
            alt="深色精品手沖吧台上的玻璃 V60 濾杯與琥珀色手沖咖啡"
            fill
            sizes="(max-width: 1024px) 100vw, 1152px"
            className="object-cover object-right opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#120B08] via-[#120B08]/88 to-[#120B08]/45" />
        </div>

        <div className="relative space-y-4">
          <div className="space-y-1.5">
            <h1 className="font-editorial text-3xl font-extrabold text-white sm:text-4xl">
              冠軍方案與口味人格
            </h1>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#E2D7CC]">
              免登入查閱 {CHAMPION_RECIPES.length} 套世界冠軍與經典曲線。開啟詳情拆解手法即自動打卡手沖脈搏、累積段位與解鎖徽章。
            </p>
          </div>

          <nav
            aria-label="頁面快速跳轉"
            className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {ANCHOR_NAV.map((a) => (
              <a
                key={a.href}
                href={a.href}
                className="inline-flex min-h-10 shrink-0 items-center rounded-lg border border-white/20 bg-[#120B08]/75 px-3.5 text-xs font-bold text-[#F7F3EE] backdrop-blur-xs transition hover:border-[#E89A52] hover:bg-[#C4661F] hover:text-white"
              >
                {a.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* #brewmap-champion-recipes */}
      <section id="brewmap-champion-recipes" className="scroll-mt-20 space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-editorial text-2xl font-extrabold text-[#160E0A]">
              <Trophy className="size-5 text-[#C4661F]" aria-hidden="true" />
              <span className="tabular-nums">
                世界冠軍方案庫（{CHAMPION_RECIPES.length} 套）
              </span>
            </h2>
            <p className="mt-0.5 text-sm text-[#5C4C40]">
              按年份降冪排序，點擊任一方案支援 15g / 20g 家用等比換算
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="relative sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#5C4C40]"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="搜尋冠軍、風味或產地"
                placeholder="搜尋冠軍、風味、產地…"
                className="pr-10 pl-10"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清除搜尋字詞"
                  className="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded text-[#5C4C40] hover:bg-[#F7F3EE] hover:text-[#160E0A]"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="依沖煮器具篩選"
            >
              {METHOD_FILTERS.map((m) => {
                const active = methodFilter === m
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMethodFilter(m)}
                    className={`min-h-11 rounded-md border px-3.5 text-sm font-bold transition ${
                      active
                        ? "border-[#160E0A] bg-[#160E0A] text-white"
                        : "border-[#D4C6B8] bg-white text-[#5C4C40] hover:border-[#160E0A] hover:text-[#160E0A]"
                    }`}
                  >
                    {m}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {visibleRecipes.length === 0 ? (
          <div className="space-y-3 rounded-lg border border-dashed border-[#D4C6B8] bg-[#F7F3EE] p-8 text-center">
            <p className="text-sm font-semibold text-[#160E0A]">
              找不到符合「{query || methodFilter}」的冠軍配方
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("")
                setMethodFilter("全部")
              }}
            >
              清除搜尋與篩選
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {visibleRecipes.map((recipe) => {
              const ratio = (recipe.water_ml / recipe.dose_g).toFixed(1)
              return (
                <article
                  key={recipe.id}
                  className="flex flex-col justify-between rounded-lg border border-[#E2D7CC] bg-white p-5 transition-colors hover:border-[#160E0A]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 font-telemetry text-xs">
                      <span className="rounded bg-[#160E0A] px-2 py-0.5 font-bold text-white">
                        {recipe.method}
                      </span>
                      <span className="font-semibold text-[#5C4C40]">
                        {recipe.year ? `${recipe.year}` : "CLASSIC"}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-[#160E0A]">
                        {recipe.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#5C4C40]">
                        {recipe.champion}
                        {recipe.competition ? ` · ${recipe.competition}` : ""}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 divide-x divide-[#E2D7CC] rounded-md border border-[#E2D7CC] bg-[#F7F3EE] py-2.5 text-center font-telemetry text-xs">
                      <div className="px-1">
                        <p className="text-[10px] text-[#5C4C40]">DOSE/WATER</p>
                        <p className="mt-0.5 font-bold text-[#160E0A]">
                          {recipe.dose_g}g/{recipe.water_ml}
                        </p>
                      </div>
                      <div className="px-1">
                        <p className="text-[10px] text-[#5C4C40]">RATIO</p>
                        <p className="mt-0.5 font-bold text-[#160E0A]">
                          1:{ratio}
                        </p>
                      </div>
                      <div className="px-1">
                        <p className="text-[10px] text-[#5C4C40]">TEMP</p>
                        <p className="mt-0.5 font-bold text-[#160E0A]">
                          {recipe.temperature_c != null
                            ? `${recipe.temperature_c}°C`
                            : "—"}
                        </p>
                      </div>
                    </div>

                    {recipe.flavor_notes ? (
                      <p className="text-sm font-semibold text-[#C4661F]">
                        風味：{recipe.flavor_notes}
                      </p>
                    ) : null}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="mt-4 w-full"
                    onClick={() => handleOpenRecipe(recipe)}
                  >
                    查看完整手法與打卡
                  </Button>
                </article>
              )
            })}
          </div>
        )}

        {!isSearching && filteredRecipes.length > 3 ? (
          <div className="flex justify-center pt-1">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? (
                <>
                  <ChevronUp className="size-4" aria-hidden="true" />
                  <span>收合列表（只顯示前 3 套）</span>
                </>
              ) : (
                <>
                  <ChevronDown className="size-4" aria-hidden="true" />
                  <span>展開全部 {filteredRecipes.length} 套冠軍方案</span>
                </>
              )}
            </Button>
          </div>
        ) : null}
      </section>

      {/* #brewmap-persona */}
      <PersonaQuizCard
        onSelectRecipe={handleOpenRecipe}
        onProgressEvent={pushToasts}
      />

      {/* #brewmap-bar-rename */}
      <BarRenameCard onProgressEvent={pushToasts} />

      {/* #brewmap-pulse */}
      <section
        id="brewmap-pulse"
        className="scroll-mt-20 overflow-hidden rounded-lg border border-[#160E0A] bg-white"
      >
        <div className="flex items-center justify-between border-b border-[#E2D7CC] bg-[#160E0A] px-5 py-4 text-white sm:px-6">
          <div>
            <h2 className="flex items-center gap-2 font-editorial text-xl font-extrabold text-white">
              <Activity className="size-5 text-[#34D399]" aria-hidden="true" />
              <span>手沖脈搏（澳門時區）</span>
            </h2>
            <p className="mt-0.5 text-sm text-[#B8A696]">
              社群累計沖煮數據與你本週的穩定練習節奏
            </p>
          </div>
          <span className="hidden font-telemetry text-xs text-[#B8A696] sm:inline">
            ASIA/MACAU
          </span>
        </div>

        <div className="grid divide-y divide-[#E2D7CC] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <p className="font-telemetry text-xs font-bold text-[#5C4C40]">
              LAB PULSE
            </p>
            <p className="mt-1.5 font-telemetry text-3xl font-bold text-[#160E0A]">
              {pulse
                ? pulse.todayCount >= 20
                  ? `${pulse.todayCount}`
                  : `${pulse.totalCount}`
                : "—"}
              <span className="ml-1 text-sm font-medium text-[#5C4C40]">
                {pulse && pulse.todayCount >= 20 ? "人次" : "次"}
              </span>
            </p>
            <p className="mt-1 text-xs text-[#5C4C40]">
              {pulse && pulse.todayCount >= 20
                ? `今日（${pulse.dayKey}）社群沖煮`
                : "累計實驗沖煮總次數"}
            </p>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-1.5 font-telemetry text-xs font-bold text-[#5C4C40]">
              <Flame className="size-3.5 text-[#C4661F]" aria-hidden="true" />
              <span>THIS WEEK (MON–SUN)</span>
            </div>
            <p
              className={`mt-1.5 font-telemetry text-3xl font-bold ${
                myStats.weekDays >= 3 ? "text-[#157359]" : "text-[#160E0A]"
              }`}
            >
              {myStats.weekDays} / 7
              <span className="ml-1 text-sm font-medium text-[#5C4C40]">
                日
              </span>
            </p>
            <p className="mt-1 text-xs text-[#5C4C40]">
              本週滿 3 日自動解鎖「週活躍星」徽章
            </p>
          </div>

          <div className="p-5">
            <p className="font-telemetry text-xs font-bold text-[#5C4C40]">
              STREAK / OPENS
            </p>
            <p className="mt-1.5 font-telemetry text-3xl font-bold text-[#160E0A]">
              {myStats.streak}
              <span className="mx-1 text-sm font-medium text-[#5C4C40]">日</span>
              · {myStats.openCount}
              <span className="ml-1 text-sm font-medium text-[#5C4C40]">次</span>
            </p>
            <p className="mt-1 text-xs text-[#5C4C40]">
              每次開啟冠軍方案詳情即自動打卡
            </p>
          </div>
        </div>
      </section>

      {/* #brewmap-rpg */}
      <RpgBadgesSection />

      {/* Recipe Detail Modal */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
      />
    </div>
  )
}
