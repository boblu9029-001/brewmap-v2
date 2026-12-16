"use client"

import Image from "next/image"
import Link from "next/link"
import { useMemo, useState } from "react"
import { BookmarkPlus, CheckCircle2, Flame, Gauge, Timer } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { recommendBrew } from "@/lib/coffee/recommend"

const ORIGIN_PRESETS = [
  "埃塞俄比亞",
  "肯亞",
  "哥倫比亞",
  "巴西",
  "瓜地馬拉",
  "巴拿馬",
  "印尼",
  "其他",
]

const PROCESS_PRESETS = ["水洗", "日曬", "蜜處理", "厭氧"]

const VARIETY_PRESETS = [
  "原生種 Heirloom",
  "藝妓 Geisha",
  "卡杜拉 Caturra",
  "波旁 Bourbon",
  "羅布斯塔",
]

const DOSE_OPTIONS = [15, 18, 20] as const

function parseFirstNumber(str: string, fallback: number): number {
  const match = str.match(/(\d+(?:\.\d+)?)/)
  if (!match) return fallback
  const n = Number.parseFloat(match[1])
  return Number.isFinite(n) ? n : fallback
}

export default function BeginnerPage() {
  const { user, openAuthModal } = useAuth()

  const [origin, setOrigin] = useState("埃塞俄比亞")
  const [process, setProcess] = useState("水洗")
  const [variety, setVariety] = useState("原生種 Heirloom")
  const [saveDose, setSaveDose] = useState<number>(15)

  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)
  const [saveErr, setSaveErr] = useState<string | null>(null)

  const recommendation = useMemo(
    () => recommendBrew({ origin, process, variety }),
    [origin, process, variety],
  )

  const previewWaterMl = useMemo(() => {
    const ratioNum = parseFirstNumber(
      recommendation.ratio.replace("1:", ""),
      15.5,
    )
    return Math.round(saveDose * ratioNum)
  }, [recommendation.ratio, saveDose])

  async function saveToMyRecipes() {
    setSaveErr(null)
    setSavedMsg(null)
    setSaving(true)
    try {
      const ratioNum = parseFirstNumber(
        recommendation.ratio.replace("1:", ""),
        15.5,
      )
      const waterMl = Math.round(saveDose * ratioNum)
      const tempNum = parseFirstNumber(recommendation.temperature, 91)

      const res = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: recommendation.method,
          beanName: `${origin} ${process}${variety ? `（${variety}）` : ""}`,
          doseG: saveDose,
          waterMl,
          ratio: Number(ratioNum.toFixed(1)),
          temperatureC: tempNum,
          grind: recommendation.grind,
          brewTime: recommendation.brew_time,
          technique: recommendation.technique,
          flavorNotes: recommendation.summary,
          rating: 8,
        }),
      })

      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setSaveErr(data.error ?? "儲存失敗")
        return
      }
      setSavedMsg(`已以 ${saveDose}g 粉／${waterMl}ml 水存入「我的沖煮方案」！`)
      window.setTimeout(() => setSavedMsg(null), 4500)
    } catch {
      setSaveErr("連線異常，請稍後再試")
    } finally {
      setSaving(false)
    }
  }

  function handleOneClickSave() {
    if (!user) {
      openAuthModal({
        tab: "login",
        prompt:
          "登入後即可將建議參數一鍵存入「我的沖煮方案」，方便日後微調對比。",
        onSuccess: () => {
          void saveToMyRecipes()
        },
      })
      return
    }
    void saveToMyRecipes()
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-4 py-6 sm:px-6 sm:py-10">
      <div className="relative overflow-hidden rounded-2xl border border-[#2C1E16] bg-[#120B08] p-5 text-white sm:p-7">
        <div className="absolute inset-0">
          <Image
            src="/images/coffee-beans-macro.jpg"
            alt="淺中焙單品咖啡豆與手沖研磨咖啡粉微距"
            fill
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover object-right opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#120B08] via-[#120B08]/88 to-[#120B08]/40" />
        </div>
        <div className="relative space-y-1.5">
          <h1 className="font-editorial text-3xl font-extrabold text-white sm:text-4xl">
            小白沖煮指南
          </h1>
          <p className="max-w-2xl text-[15px] leading-relaxed text-[#E2D7CC]">
            免登入即用。按豆袋標示的「產地 × 處理法 × 品種」即時推算基準粉水比、水溫、研磨度與注水手法。
          </p>
        </div>
      </div>

      {/* Mobile Instant OLED Spec Bar */}
      <div
        className="grid grid-cols-3 divide-x divide-white/15 rounded-lg bg-[#160E0A] text-center font-telemetry text-white lg:hidden"
        aria-live="polite"
      >
        <div className="p-3">
          <p className="text-[11px] text-[#B8A696]">粉水比</p>
          <p className="mt-0.5 text-sm font-bold">{recommendation.ratio}</p>
        </div>
        <div className="p-3">
          <p className="text-[11px] text-[#B8A696]">建議水溫</p>
          <p className="mt-0.5 text-sm font-bold text-[#C4661F]">
            {recommendation.temperature}
          </p>
        </div>
        <div className="p-3">
          <p className="text-[11px] text-[#B8A696]">總時間</p>
          <p className="mt-0.5 text-sm font-bold">{recommendation.brew_time}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Selector Panel: Industrial Tactile Keys */}
        <section className="space-y-6 rounded-lg border border-[#E2D7CC] bg-[#F7F3EE] p-5 sm:p-6 lg:col-span-6">
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-bold text-[#160E0A]">
              01 · 產地 Origin
            </legend>
            <div className="flex flex-wrap gap-2">
              {ORIGIN_PRESETS.map((o) => {
                const active = origin === o
                return (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOrigin(o)}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border px-3.5 text-sm font-semibold transition ${
                      active
                        ? "border-[#160E0A] bg-[#160E0A] text-white"
                        : "border-[#D4C6B8] bg-white text-[#160E0A] hover:border-[#160E0A]"
                    }`}
                  >
                    {active ? (
                      <span
                        className="size-1.5 rounded-full bg-[#C4661F]"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>{o}</span>
                  </button>
                )
              })}
            </div>
            <label htmlFor="beginner-origin-input" className="sr-only">
              自行輸入產地名稱
            </label>
            <Input
              id="beginner-origin-input"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="或自行輸入產地名稱"
            />
          </fieldset>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-bold text-[#160E0A]">
              02 · 處理法 Process
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PROCESS_PRESETS.map((p) => {
                const active = process === p
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setProcess(p)}
                    className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border px-3 text-sm font-bold transition ${
                      active
                        ? "border-[#160E0A] bg-[#160E0A] text-white"
                        : "border-[#D4C6B8] bg-white text-[#160E0A] hover:border-[#160E0A]"
                    }`}
                  >
                    {active ? (
                      <span
                        className="size-1.5 rounded-full bg-[#C4661F]"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>{p}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-bold text-[#160E0A]">
              03 · 品種 Variety（可選）
            </legend>
            <div className="flex flex-wrap gap-2">
              {VARIETY_PRESETS.map((v) => {
                const active = variety === v
                return (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setVariety(v)}
                    className={`min-h-11 rounded-md border px-3 text-xs font-semibold transition ${
                      active
                        ? "border-[#160E0A] bg-[#160E0A] text-white"
                        : "border-[#D4C6B8] bg-white text-[#160E0A] hover:border-[#160E0A]"
                    }`}
                  >
                    {v}
                  </button>
                )
              })}
            </div>
            <label htmlFor="beginner-variety-input" className="sr-only">
              自行輸入品種名稱
            </label>
            <Input
              id="beginner-variety-input"
              value={variety}
              onChange={(e) => setVariety(e.target.value)}
              placeholder="例如：藝妓 / 原生種 / 卡杜拉"
            />
          </fieldset>
        </section>

        {/* Recommendation Spec Sheet (Matte-Black Header + Crisp White Protocol) */}
        <section
          className="flex flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[#160E0A] bg-white lg:col-span-6"
          aria-live="polite"
        >
          <div>
            {/* Matte-Black Hardware Parameter Banner */}
            <div className="bg-[#160E0A] p-5 text-white sm:p-6">
              <p className="font-telemetry text-[11px] font-bold text-[#C4661F]">
                BREW SPECIFICATION
              </p>
              <h2 className="mt-1.5 font-editorial text-xl leading-snug font-extrabold text-white sm:text-2xl">
                {recommendation.summary}
              </h2>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 font-telemetry">
                <div>
                  <p className="text-[11px] text-[#B8A696]">METHOD</p>
                  <p className="mt-0.5 text-base font-bold text-white">
                    {recommendation.method}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#B8A696]">RATIO</p>
                  <p className="mt-0.5 text-base font-bold text-white">
                    {recommendation.ratio}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-[11px] text-[#B8A696]">
                    <Flame className="size-3 text-[#C4661F]" aria-hidden="true" />
                    <span>TEMP</span>
                  </p>
                  <p className="mt-0.5 text-base font-bold text-white">
                    {recommendation.temperature}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-[11px] text-[#B8A696]">
                    <Timer className="size-3 text-[#B8A696]" aria-hidden="true" />
                    <span>TIME</span>
                  </p>
                  <p className="mt-0.5 text-base font-bold text-white">
                    {recommendation.brew_time}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-5 text-sm leading-relaxed sm:p-6">
              <div>
                <p className="flex items-center gap-1.5 font-bold text-[#160E0A]">
                  <Gauge className="size-4 text-[#C4661F]" aria-hidden="true" />
                  <span>建議研磨度</span>
                </p>
                <p className="mt-1 text-[#160E0A]">{recommendation.grind}</p>
              </div>
              <div className="border-t border-[#E2D7CC] pt-4">
                <p className="font-bold text-[#160E0A]">注水與悶蒸手法</p>
                <p className="mt-1 text-[#5C4C40]">{recommendation.technique}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-[#E2D7CC] bg-[#F7F3EE] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#5C4C40]">
                存入粉量基準（對應約{" "}
                <strong className="font-telemetry text-[#160E0A]">
                  {previewWaterMl} ml
                </strong>{" "}
                水）
              </span>
              <div className="flex gap-1.5">
                {DOSE_OPTIONS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={saveDose === g}
                    onClick={() => setSaveDose(g)}
                    className={`min-h-9 rounded-md border px-3 font-telemetry text-xs font-bold transition ${
                      saveDose === g
                        ? "border-[#160E0A] bg-[#160E0A] text-white"
                        : "border-[#D4C6B8] bg-white text-[#160E0A] hover:border-[#160E0A]"
                    }`}
                  >
                    {g}g
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              variant="accent"
              size="lg"
              className="w-full"
              disabled={saving}
              onClick={handleOneClickSave}
            >
              <BookmarkPlus className="size-4" aria-hidden="true" />
              <span>
                {saving
                  ? "存入中…"
                  : `以 ${saveDose}g 粉一鍵存入我的方案`}
              </span>
            </Button>

            {savedMsg ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#157359]/30 bg-[#157359]/10 px-3.5 py-2.5 text-sm font-semibold text-[#157359]"
              >
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>{savedMsg}</span>
                </span>
                <Link href="/my-recipes" className="underline">
                  前往查看
                </Link>
              </div>
            ) : null}

            {saveErr ? (
              <p
                role="alert"
                className="rounded-md border border-[#B45309]/30 bg-[#B45309]/8 px-3.5 py-2.5 text-sm text-[#B45309]"
              >
                {saveErr}
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  )
}
