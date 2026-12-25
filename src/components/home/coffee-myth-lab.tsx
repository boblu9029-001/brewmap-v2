"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Play,
  X,
} from "lucide-react"

import {
  COFFEE_REELS,
  IG_HANDLE,
  IG_PROFILE_URL,
  type CoffeeReelEpisode,
} from "@/data/reels"

export function CoffeeMythLab() {
  const [selected, setSelected] = useState<CoffeeReelEpisode | null>(null)

  useEffect(() => {
    if (!selected) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [selected])

  return (
    <section
      id="myth-lab"
      aria-labelledby="myth-lab-heading"
      className="scroll-mt-24 space-y-5"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-telemetry text-xs font-bold tracking-wider text-[#C26D3A]">
            <FlaskConical className="size-3.5" aria-hidden="true" />
            <span>COFFEE MYTH LAB · {IG_HANDLE}</span>
          </div>
          <h2
            id="myth-lab-heading"
            className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] text-2xl font-extrabold tracking-tight text-[#181411] sm:text-3xl'
          >
            咖啡迷思實驗室
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[#5C4C40]">
            用萃取科學拆解最常見的手沖迷思。點擊任一集卡片，快速閱讀迷思重點、情境化實戰結論與文獻出處。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
          <Link
            href="/myths"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#E2D7CC] bg-white px-3.5 text-xs font-bold text-[#181411] transition hover:border-[#C26D3A] hover:text-[#C26D3A]"
          >
            <span>瀏覽全部解析</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <a
            href={IG_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#E2D7CC] bg-white px-3.5 text-xs font-bold text-[#181411] transition hover:border-[#C26D3A] hover:text-[#C26D3A]"
          >
            <span>追蹤 {IG_HANDLE}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Two-Zone Editorial Reel Cards — Horizontal Scroll Strip on Mobile, 4-Column Equal-Height Grid on Desktop */}
      <div className="-mx-4 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
        {COFFEE_REELS.map((episode) => {
          const isComingSoon = episode.status === "coming_soon"
          const isPlayable = !isComingSoon || Boolean(episode.videoSrc)

          return (
            <button
              key={episode.id}
              type="button"
              onClick={() => setSelected(episode)}
              aria-label={`${episode.ep}：${episode.question}，點擊查看迷思拆解與實戰結論`}
              className="group flex w-[280px] shrink-0 snap-start self-stretch flex-col overflow-hidden rounded-2xl border border-[#C26D3A]/25 bg-[#181411] text-left text-[#FAF7F2] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C26D3A]/85 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E89A52] sm:w-[300px] lg:h-full lg:w-full lg:min-w-0"
            >
              {/* TOP ZONE — Clean Warm-Oat Poster Area (bg-[#FAF7F2] + mix-blend-multiply, Zero Dark Gradient Scrim) */}
              {episode.posterSrc ? (
                <div className="isolate relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-[#FAF7F2]">
                  <Image
                    src={episode.posterSrc}
                    alt={episode.question}
                    fill
                    sizes="(max-width: 640px) 280px, (max-width: 1024px) 300px, 25vw"
                    className="object-cover object-top mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.03]"
                  />

                  {/* Top-Left: Copper Episode Pill */}
                  <span className="absolute top-3 left-3 z-10 inline-flex items-center rounded-full bg-[#C26D3A] px-2.5 py-0.5 font-telemetry text-[11px] font-bold tracking-wider text-[#FAF7F2] shadow-sm">
                    {episode.ep}
                  </span>

                  {/* Top-Right: Separated Play Button */}
                  <span className="absolute top-3 right-3 z-10 inline-flex size-8 items-center justify-center rounded-full bg-[#181411]/90 text-[#FAF7F2] shadow-sm ring-1 ring-[#C26D3A]/80 transition-transform duration-200 group-hover:scale-105">
                    <Play className="size-3.5 fill-current text-[#C26D3A]" aria-hidden="true" />
                  </span>
                </div>
              ) : (
                <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#181411]">
                  {/* Subtle Lab Grid Pattern */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.07]"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, #E8DDD4 1px, transparent 1px), linear-gradient(to bottom, #E8DDD4 1px, transparent 1px)",
                      backgroundSize: "24px 24px",
                    }}
                    aria-hidden="true"
                  />
                  {/* Warm Radial Espresso Glow */}
                  <div
                    className="pointer-events-none absolute -top-14 -right-14 size-48 rounded-full bg-[#C26D3A]/16 blur-2xl"
                    aria-hidden="true"
                  />
                  {/* Architectural Cross-Section Hairlines */}
                  <svg
                    viewBox="0 0 240 300"
                    fill="none"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-35 transition-opacity duration-300 group-hover:opacity-50"
                    aria-hidden="true"
                  >
                    <circle
                      cx="188"
                      cy="92"
                      r="68"
                      stroke="#C26D3A"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                    <circle
                      cx="188"
                      cy="92"
                      r="40"
                      stroke="#E8DDD4"
                      strokeOpacity="0.22"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                    />
                    <line
                      x1="0"
                      y1="232"
                      x2="240"
                      y2="232"
                      stroke="#E8DDD4"
                      strokeOpacity="0.14"
                      strokeWidth="1"
                    />
                    <line
                      x1="188"
                      y1="16"
                      x2="188"
                      y2="168"
                      stroke="#E8DDD4"
                      strokeOpacity="0.12"
                      strokeWidth="1"
                    />
                  </svg>

                  {/* Top-Left: Copper Episode Pill */}
                  <span className="absolute top-3 left-3 z-10 inline-flex items-center rounded-full bg-[#C26D3A] px-2.5 py-0.5 font-telemetry text-[11px] font-bold tracking-wider text-white">
                    {episode.ep}
                  </span>

                  {/* Top-Right: Subtle Coming Soon Badge */}
                  <span className="absolute top-3 right-3 z-10 rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-[11px] font-semibold text-[#D4C6B8] backdrop-blur-xs">
                    即將上線
                  </span>

                  {/* Editorial Typographic Centerpiece */}
                  <div className="relative z-10 flex h-full flex-col justify-end p-5">
                    <div className="space-y-2">
                      <p className="font-telemetry text-4xl leading-none font-extrabold tracking-tight text-white/15 select-none">
                        {episode.ep}
                      </p>
                      <div className="h-px w-10 bg-[#C26D3A]/70" />
                      <p className="font-telemetry text-[11px] font-semibold tracking-[0.16em] text-[#FAF7F2]/65 uppercase">
                        BREW SCIENCE REEL
                      </p>
                      {episode.references && episode.references.length > 0 ? (
                        <p className="inline-flex items-center gap-1 font-telemetry text-[11px] text-[#E89A52]">
                          <BookMarked className="size-3" aria-hidden="true" />
                          <span>附 {episode.references.length} 篇研究文獻</span>
                        </p>
                      ) : (
                        <p className="text-xs text-[#FAF7F2]/50">
                          實驗圖解製作中 · 可先讀實戰結論
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* BOTTOM ZONE — Solid #181411 Text Footer (Zero Overflow) */}
              <div className="flex min-w-0 flex-1 flex-col gap-2 bg-[#181411] p-4">
                <p className="font-telemetry text-[11px] font-medium tracking-[0.14em] text-[#C26D3A] uppercase">
                  EXTRACTION MYTH
                </p>

                <h3 className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] line-clamp-2 text-[15px] leading-snug font-semibold whitespace-normal break-words text-[#FAF7F2] transition-colors group-hover:text-[#F3C59B]'>
                  {episode.question}
                </h3>

                <p className="line-clamp-2 text-xs leading-relaxed whitespace-normal break-words text-[#FAF7F2]/70">
                  {episode.takeaway}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-[#FAF7F2]/55">
                  <span className="min-w-0 truncate font-telemetry">
                    {IG_HANDLE}
                  </span>
                  {isPlayable ? (
                    <span className="shrink-0 font-semibold text-[#E89A52]">
                      點擊觀看 →
                    </span>
                  ) : (
                    <span className="shrink-0">即將上線</span>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Accessible Lightweight Detail Modal */}
      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0A0604]/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="myth-lab-modal-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-white/15 bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Dark Espresso Editorial Header (Always Accessible Close Button) */}
            <div className="relative shrink-0 overflow-hidden bg-[#181411] px-5 py-4 text-white sm:px-6 sm:py-5">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #E8DDD4 1px, transparent 1px), linear-gradient(to bottom, #E8DDD4 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
                aria-hidden="true"
              />

              <div className="relative flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#C26D3A] px-2.5 py-0.5 font-telemetry text-[11px] font-bold tracking-wider text-white">
                      {selected.ep}
                    </span>
                    {selected.status === "coming_soon" ? (
                      <span className="rounded-full border border-white/18 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#D4C6B8]">
                        即將上線
                      </span>
                    ) : (
                      <span className="rounded-full border border-[#34D399]/35 bg-[#34D399]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#34D399]">
                        已於 IG 上線
                      </span>
                    )}
                    <span className="font-telemetry text-[11px] text-[#B8A696]">
                      {IG_HANDLE}
                    </span>
                  </div>

                  <h3
                    id="myth-lab-modal-title"
                    className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] text-lg leading-snug font-extrabold text-[#FAF7F2] sm:text-2xl'
                  >
                    {selected.question}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="關閉視窗"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/8 text-[#E2D7CC] transition hover:border-[#C26D3A] hover:bg-[#C26D3A] hover:text-white"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Modal Body: Native 9:16 Video Player + Myth / Takeaway / References / CTAs */}
            <div className="overflow-y-auto overscroll-contain">
              {/* Native 9:16 HTML5 Video Player (Warm-Oat #FAF7F2 + mix-blend-multiply, iOS/IG Safe) */}
              {selected.videoSrc ? (
                <div className="border-b border-[#E8DDD4] bg-[#FAF7F2] px-4 py-4 sm:px-6 sm:py-5">
                  <div className="isolate mx-auto aspect-[9/16] max-h-[70vh] w-full max-w-[calc(70vh*9/16)] overflow-hidden rounded-xl border border-[#E8DDD4] bg-[#FAF7F2] shadow-sm">
                    <video
                      key={selected.id}
                      src={selected.videoSrc}
                      controls
                      playsInline
                      preload="metadata"
                      poster={selected.posterSrc}
                      className="h-full w-full object-contain mix-blend-multiply"
                    >
                      您的瀏覽器不支援內嵌影片播放，請前往 Instagram 觀看。
                    </video>
                  </div>
                </div>
              ) : null}

              {/* Structured Myth + Takeaway + References Body */}
              <div className="space-y-4 px-5 py-5 sm:px-6">
                {/* Block 1: Common Misconception */}
                <div className="rounded-xl border border-[#E2D7CC] bg-[#FAF7F2] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#5C4C40]">
                    <HelpCircle
                      className="size-4 text-[#C26D3A]"
                      aria-hidden="true"
                    />
                    <span>常見迷思</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#2C1810]">
                    {selected.myth}
                  </p>
                </div>

                {/* Block 2: Actionable Scientific Takeaway */}
                <div className="rounded-xl border border-[#C26D3A]/30 bg-[#FDF8F3] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#A85416]">
                    <CheckCircle2
                      className="size-4 text-[#157359]"
                      aria-hidden="true"
                    />
                    <span>實戰結論</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed font-medium text-[#1A110C]">
                    {selected.takeaway}
                  </p>
                </div>

                {/* Optional Compact References Footnote */}
                {selected.references && selected.references.length > 0 ? (
                  <div className="rounded-xl border border-[#E8DDD4] bg-white px-4 py-3">
                    <div className="flex items-center gap-1.5 font-telemetry text-[11px] font-bold tracking-wide text-[#5C4C40]">
                      <BookMarked className="size-3.5" aria-hidden="true" />
                      <span>參考文獻</span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#5C4C40]">
                      {selected.references.map((citation) => (
                        <li
                          key={citation}
                          className="font-telemetry break-words"
                        >
                          • {citation}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Action Buttons */}
                <div className="flex flex-col gap-2.5 pt-1">
                  <a
                    href={
                      selected.status === "published"
                        ? selected.igUrl
                        : IG_PROFILE_URL
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#C26D3A] px-4 text-sm font-bold text-white transition hover:bg-[#A85416]"
                  >
                    <span>
                      {selected.status === "published"
                        ? `前往 Instagram 觀看 (${IG_HANDLE})`
                        : `追蹤 ${IG_HANDLE} 搶先看首播`}
                    </span>
                    <ArrowUpRight
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                  </a>

                  <Link
                    href={selected.relatedHref}
                    onClick={() => setSelected(null)}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E2D7CC] bg-white px-4 text-sm font-bold text-[#1A110C] transition hover:border-[#1A110C] hover:bg-[#F7F3EE]"
                  >
                    <span>{selected.relatedLabel}</span>
                    <ArrowRight
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                  </Link>

                  <Link
                    href={`/myths/${selected.id}`}
                    onClick={() => setSelected(null)}
                    className="inline-flex min-h-9 w-full items-center justify-center gap-1 text-xs font-semibold text-[#5C4C40] transition hover:text-[#C26D3A]"
                  >
                    <span>閱讀完整文字解析 →</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
