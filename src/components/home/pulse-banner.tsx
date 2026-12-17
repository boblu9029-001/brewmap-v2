"use client"

import { useEffect, useState } from "react"
import { Activity } from "lucide-react"

type PulseResponse = {
  dayKey: string
  todayCount: number
  totalCount: number
  displayMode: "today" | "total"
}

export function PulseBanner({ dark = false }: { dark?: boolean }) {
  const [pulse, setPulse] = useState<PulseResponse | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch("/api/pulse", { cache: "no-store" })
        if (!res.ok) {
          if (!cancelled) setFailed(true)
          return
        }
        const data = (await res.json()) as PulseResponse
        if (!cancelled) setPulse(data)
      } catch {
        if (!cancelled) setFailed(true)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const showToday = pulse && pulse.todayCount >= 20

  if (dark) {
    return (
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 bg-[#120B08]/90 px-4 py-3.5 text-sm text-[#F7F3EE] backdrop-blur-md sm:px-6"
        aria-live="polite"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#34D399] opacity-65 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[#34D399]" />
            </span>
            <span className="font-bold text-white">手沖脈搏</span>
            <span className="font-telemetry text-xs text-[#B8A696]">
              {pulse
                ? `澳門時間 ${pulse.dayKey}`
                : failed
                  ? "澳門時區即時記錄"
                  : "連線中…"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-telemetry text-xs">
            <span className="hidden text-[#B8A696] sm:inline">
              金杯理想區間 <strong className="text-[#34D399]">18–22%</strong>
            </span>
            <span className="hidden text-white/20 sm:inline">|</span>
            {showToday ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/35 bg-[#34D399]/12 px-3 py-1 font-bold text-[#34D399]">
                <span>今日已有 {pulse.todayCount} 人次沖煮</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E89A52]/35 bg-[#E89A52]/12 px-3 py-1 font-bold text-[#E89A52]">
                <Activity className="size-3.5" aria-hidden="true" />
                <span>
                  累計實驗沖煮：
                  {pulse
                    ? `${Math.max(pulse.totalCount, 0)} 次`
                    : failed
                      ? "待同步"
                      : "—"}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2D7CC] bg-white px-4 py-3 text-sm"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5">
        <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full rounded-full bg-[#157359] opacity-65 motion-safe:animate-ping" />
          <span className="relative inline-flex size-2.5 rounded-full bg-[#157359]" />
        </span>
        <span className="font-bold text-[#1A110C]">手沖脈搏</span>
        <span className="font-telemetry text-xs text-[#5C4C40]">
          {pulse
            ? `澳門時間 ${pulse.dayKey}`
            : failed
              ? "澳門時區即時記錄"
              : "連線中…"}
        </span>
      </div>

      <div>
        {showToday ? (
          <div className="inline-flex items-center gap-2 rounded-full bg-[#157359]/12 px-3 py-1 font-telemetry text-xs font-bold text-[#157359]">
            <span>今日沖煮 {pulse.todayCount} 人次</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D7CC] bg-[#F7F3EE] px-3 py-1 font-telemetry text-xs font-bold text-[#1A110C]">
            <Activity className="size-3.5 text-[#C4661F]" aria-hidden="true" />
            <span>
              累計實驗沖煮：
              {pulse
                ? `${Math.max(pulse.totalCount, 0)} 次`
                : failed
                  ? "待同步"
                  : "—"}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
