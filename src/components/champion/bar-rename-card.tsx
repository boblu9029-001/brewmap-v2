"use client"

import { useEffect, useState, type FormEvent } from "react"
import { CheckCircle2, Download, Store, X } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  dispatchBadgeRecompute,
  evaluateBadges,
} from "@/lib/coffee/badges"
import { getBarName, setBarName } from "@/lib/coffee/bar-rename-storage"
import { getCurrentStreak } from "@/lib/coffee/brew-log-storage"
import { PERSONA_BY_ID } from "@/lib/coffee/persona"
import { getPersonaResult } from "@/lib/coffee/persona-storage"
import {
  evaluateCurrentRank,
  getRankDef,
  getRpgProgress,
} from "@/lib/coffee/rpg-ranks"

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = []
  let current = ""
  for (const ch of text) {
    const next = current + ch
    if (ctx.measureText(next).width > maxWidth && current.length > 0) {
      lines.push(current)
      current = ch
      if (lines.length >= maxLines - 1) break
    } else {
      current = next
    }
  }
  if (current) lines.push(current)
  return lines.slice(0, maxLines)
}

export function BarRenameCard({
  onProgressEvent,
}: {
  onProgressEvent?: (messages: string[]) => void
}) {
  const { user, syncProgressNow } = useAuth()
  const [nameInput, setNameInput] = useState("")
  const [savedBarName, setSavedBarName] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [inputErr, setInputErr] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [storyPreviewUrl, setStoryPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    const hydrate = () => {
      const stored = getBarName()
      setSavedBarName(stored)
      if (stored) setNameInput(stored)
    }
    hydrate()
    window.addEventListener("brewmap:progress-synced", hydrate)
    return () => {
      window.removeEventListener("brewmap:progress-synced", hydrate)
    }
  }, [])

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    const trimmed = nameInput.trim()
    if (!trimmed) {
      setInputErr("請先輸入你的吧台名稱再掛牌開張")
      return
    }

    setInputErr(null)
    setBarName(trimmed)
    setSavedBarName(trimmed)

    const newlyUnlocked = evaluateBadges()
    dispatchBadgeRecompute()

    if (user) {
      await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barName: trimmed }),
      }).catch(() => {})
      await syncProgressNow()
    }

    if (onProgressEvent && newlyUnlocked.length > 0) {
      onProgressEvent(newlyUnlocked.map((b) => `badge:${b}`))
    }

    setFeedback("自家吧台已亮燈開張！")
    window.setTimeout(() => setFeedback(null), 3200)
  }

  async function handleGenerateStory() {
    setDownloading(true)
    try {
      const width = 1080
      const height = 1920
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const displayBar = savedBarName || nameInput.trim() || "LAB #0 HOME BAR"
      const personaStored = getPersonaResult()
      const persona = personaStored
        ? PERSONA_BY_ID[personaStored.personaId]
        : null
      const rankId = evaluateCurrentRank(getRpgProgress())
      const rankDef = rankId ? getRankDef(rankId) : null
      const streak = getCurrentStreak()

      // Swiss High-Contrast White Canvas
      ctx.fillStyle = "#FFFFFF"
      ctx.fillRect(0, 0, width, height)

      // Top Matte-Black Hardware Header Band
      ctx.fillStyle = "#160E0A"
      ctx.fillRect(72, 120, width - 144, 520)

      // Crema Gold LED Dot
      ctx.fillStyle = "#E89A52"
      ctx.beginPath()
      ctx.arc(154, 214, 12, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = "#FFFFFF"
      ctx.font = "700 28px 'SF Mono', Menlo, monospace"
      ctx.fillText("BREWMAP · LAB #0 COFFEE BAR", 190, 224)

      ctx.strokeStyle = "rgba(255,255,255,0.18)"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(140, 270)
      ctx.lineTo(width - 140, 270)
      ctx.stroke()

      // Bar Name inside Black Header
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "800 78px 'Helvetica Neue', 'PingFang HK', sans-serif"
      const barLines = wrapCanvasText(ctx, displayBar, width - 280, 3)
      barLines.forEach((line, idx) => {
        ctx.fillText(line, 140, 385 + idx * 96)
      })

      // Swiss Grid Border Frame Below
      ctx.strokeStyle = "#160E0A"
      ctx.lineWidth = 4
      ctx.strokeRect(72, 640, width - 144, 1140)

      // Persona Module
      ctx.fillStyle = "#C4661F"
      ctx.font = "700 28px 'SF Mono', Menlo, monospace"
      ctx.fillText("01 / TASTE PERSONA", 140, 745)

      ctx.fillStyle = "#160E0A"
      ctx.font = "800 64px 'Helvetica Neue', 'PingFang HK', sans-serif"
      ctx.fillText(persona ? persona.name : "尚未測驗口味人格", 140, 845)

      ctx.fillStyle = "#5C4C40"
      ctx.font = "600 34px 'Helvetica Neue', 'PingFang HK', sans-serif"
      const taglineText = persona
        ? `「${persona.tagline}」`
        : "把每一杯手沖，變成可重現的風味實驗"
      const tagLines = wrapCanvasText(ctx, taglineText, width - 280, 2)
      tagLines.forEach((l, i) => {
        ctx.fillText(l, 140, 925 + i * 50)
      })

      // Horizontal Grid Divider
      ctx.strokeStyle = "#160E0A"
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(72, 1080)
      ctx.lineTo(width - 72, 1080)
      ctx.stroke()

      // Vertical Grid Divider (Rank | Streak)
      ctx.beginPath()
      ctx.moveTo(width / 2, 1080)
      ctx.lineTo(width / 2, 1440)
      ctx.stroke()

      ctx.fillStyle = "#5C4C40"
      ctx.font = "700 26px 'SF Mono', Menlo, monospace"
      ctx.fillText("02 / RANK", 140, 1165)
      ctx.fillText("03 / STREAK", width / 2 + 60, 1165)

      ctx.fillStyle = "#160E0A"
      ctx.font = "800 50px 'Helvetica Neue', 'PingFang HK', sans-serif"
      ctx.fillText(rankDef ? rankDef.name : "新手注水員", 140, 1270)

      ctx.fillStyle = "#C4661F"
      ctx.font = "800 64px 'SF Mono', Menlo, monospace"
      ctx.fillText(`${streak} DAYS`, width / 2 + 60, 1275)

      // Bottom Divider
      ctx.strokeStyle = "#160E0A"
      ctx.beginPath()
      ctx.moveTo(72, 1440)
      ctx.lineTo(width - 72, 1440)
      ctx.stroke()

      // Status & Hashtag Footer
      ctx.fillStyle = "#157359"
      ctx.beginPath()
      ctx.arc(154, 1545, 10, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = "#160E0A"
      ctx.font = "700 32px 'Helvetica Neue', 'PingFang HK', sans-serif"
      ctx.fillText("OPEN NOW · 把每一杯手沖變成可重現的風味實驗", 184, 1556)

      ctx.fillStyle = "#5C4C40"
      ctx.font = "700 30px 'SF Mono', Menlo, monospace"
      ctx.fillText("#BrewMap  #Lab0  #零號實驗室", 140, 1635)

      // Subtle Brand Handle & Domain Watermark for IG Story Tagging
      ctx.fillStyle = "rgba(92, 76, 64, 0.78)"
      ctx.font = "600 26px 'SF Mono', Menlo, monospace"
      ctx.fillText("@brewmaplab.mo · brewmaplab.com", 140, 1705)

      const dataUrl = canvas.toDataURL("image/png")
      setStoryPreviewUrl(dataUrl)

      const link = document.createElement("a")
      link.download = `brewmap-story-${displayBar.replace(/\s+/g, "-")}.png`
      link.href = dataUrl
      link.click()
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section
      id="brewmap-bar-rename"
      className="scroll-mt-20 rounded-lg border border-[#E2D7CC] bg-[#F7F3EE] p-5 sm:p-7"
    >
      <div className="border-b border-[#E2D7CC] pb-4">
        <h2 className="flex items-center gap-2 font-editorial text-2xl font-extrabold text-[#160E0A]">
          <Store className="size-5 text-[#C4661F]" aria-hidden="true" />
          <span>自家吧台改名卡</span>
        </h2>
        <p className="mt-1 text-sm text-[#5C4C40]">
          為你的手沖吧台命名掛牌，立即解鎖「吧台開張燈」徽章，並輸出高對比瑞士平面風格 9:16 IG Story 海報。
        </p>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <form onSubmit={handleSave} className="space-y-3.5 lg:col-span-6">
          <label
            htmlFor="bar-rename-input"
            className="block space-y-1.5 text-sm font-bold text-[#160E0A]"
          >
            <span>輸入你的吧台名字</span>
            <Input
              id="bar-rename-input"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value)
                if (inputErr) setInputErr(null)
              }}
              maxLength={32}
              placeholder="例如：LAB #0 窗邊手沖角"
            />
          </label>

          {inputErr ? (
            <p role="alert" className="text-sm font-semibold text-[#BE123C]">
              {inputErr}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2.5">
            <Button type="submit" variant="default">
              <span>掛牌開張</span>
            </Button>
            <Button
              type="button"
              variant="accent"
              disabled={downloading}
              onClick={() => void handleGenerateStory()}
            >
              <Download className="size-4" aria-hidden="true" />
              <span>
                {downloading ? "生成海報中…" : "生成 IG Story 海報"}
              </span>
            </Button>
          </div>

          {feedback ? (
            <p
              role="status"
              aria-live="polite"
              className="flex items-center gap-1.5 text-sm font-bold text-[#157359]"
            >
              <CheckCircle2 className="size-4" aria-hidden="true" />
              <span>{feedback}</span>
            </p>
          ) : null}
        </form>

        {/* Anodized Matte-Black Plaque Preview */}
        <div className="flex flex-col justify-between rounded-lg border border-[#160E0A] bg-[#160E0A] p-5 text-white lg:col-span-6">
          <div className="flex items-center justify-between font-telemetry text-xs text-[#B8A696]">
            <span>BREWMAP HOME BAR PLAQUE</span>
            <span className="inline-flex items-center gap-1.5 font-bold text-white">
              <span
                className={`size-2 rounded-full ${
                  savedBarName ? "bg-[#157359]" : "bg-[#786557]"
                }`}
                aria-hidden="true"
              />
              <span>{savedBarName ? "OPEN" : "STANDBY"}</span>
            </span>
          </div>
          <div className="my-5">
            <p className="font-editorial text-2xl leading-snug font-extrabold tracking-tight text-white">
              {savedBarName || nameInput.trim() || "未命名手沖吧台"}
            </p>
            <p className="mt-1.5 text-sm text-[#B8A696]">
              把每一杯手沖，變成可重現的風味實驗 · Lab #0
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/12 pt-3 font-telemetry text-xs text-[#B8A696]">
            <span>@brewmaplab.mo · brewmaplab.com</span>
            <span className="text-[#B8A696]/80">1080×1920 PNG</span>
          </div>
        </div>
      </div>

      {storyPreviewUrl ? (
        <div className="mt-5 rounded-lg border border-[#160E0A] bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#160E0A]">
              海報已生成（IG 內建瀏覽器請直接長按圖片儲存至相簿）
            </p>
            <button
              type="button"
              onClick={() => setStoryPreviewUrl(null)}
              className="inline-flex size-10 items-center justify-center rounded-md text-[#5C4C40] hover:bg-[#F7F3EE]"
              aria-label="關閉海報預覽"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={storyPreviewUrl}
              alt="BrewMap IG Story 吧台海報"
              className="max-h-[420px] w-auto rounded border border-[#E2D7CC]"
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}
