"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  BookmarkPlus,
  CheckCircle2,
  Crown,
  Droplets,
  Info,
  Scale,
  Trash2,
} from "lucide-react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ExtractionCalculation } from "@/lib/coffee/types"

type CalcMode = "full" | "ratio_only"

function getExtractionAssessment(ey: number) {
  if (ey <= 0) {
    return {
      label: "WAITING INPUT",
      title: "請輸入粉量、液重與 TDS",
      tone: "text-[#5C4C40] bg-[#F7F3EE] border-[#E2D7CC]",
      tip: "輸入這杯的粉量、液重與 TDS 濃度，即可即時判定萃取落點。",
      inIdeal: false,
    }
  }
  if (ey < 18) {
    return {
      label: "UNDER-EXTRACTED",
      title: "萃取不足（< 18%）",
      tone: "text-[#B45309] bg-[#B45309]/8 border-[#B45309]/30",
      tip: "風味容易偏酸、偏薄或帶青草感。下次先只調整一個變數：研磨調細一格、水溫提高 1–2°C，或稍微拉長萃取時間。",
      inIdeal: false,
    }
  }
  if (ey <= 22) {
    return {
      label: "GOLDEN CUP IDEAL",
      title: "金杯理想區間（18–22%）",
      tone: "text-[#157359] bg-[#157359]/10 border-[#157359]/35",
      tip: "已落入 SCA 金杯黃金萃取帶，酸甜苦平衡度最高。建議儲存為基準杯供日後對照。",
      inIdeal: true,
    }
  }
  return {
    label: "OVER-EXTRACTED",
    title: "過度萃取（> 22%）",
    tone: "text-[#BE123C] bg-[#BE123C]/8 border-[#BE123C]/30",
    tip: "尾韻容易出現苦澀、乾口或雜味。下次可先嘗試研磨調粗半格至一格、降低水溫，或減少注水攪動。",
    inIdeal: false,
  }
}

export default function CalculatorPage() {
  const { user, openAuthModal } = useAuth()

  const [mode, setMode] = useState<CalcMode>("full")
  const [doseG, setDoseG] = useState("15")
  const [waterMl, setWaterMl] = useState("240")
  const [beverageWeightG, setBeverageWeightG] = useState("210")
  const [tds, setTds] = useState("1.38")
  const [comment, setComment] = useState("")

  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [limitReached, setLimitReached] = useState(false)

  const [history, setHistory] = useState<ExtractionCalculation[]>([])
  const [historyLimit, setHistoryLimit] = useState<number | null>(5)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const fetchHistory = useCallback(async () => {
    if (!user) {
      setHistory([])
      return
    }
    setLoadingHistory(true)
    try {
      const res = await fetch("/api/calculations", { cache: "no-store" })
      if (!res.ok) return
      const data = (await res.json()) as {
        calculations: ExtractionCalculation[]
        limit: number | null
      }
      setHistory(data.calculations)
      setHistoryLimit(data.limit)
    } finally {
      setLoadingHistory(false)
    }
  }, [user])

  useEffect(() => {
    void fetchHistory()
  }, [fetchHistory])

  const computed = useMemo(() => {
    const dose = Number.parseFloat(doseG)
    const water = Number.parseFloat(waterMl)
    const bev = Number.parseFloat(beverageWeightG)
    const tdsVal = Number.parseFloat(tds)

    const validDose = Number.isFinite(dose) && dose > 0
    const validWater = Number.isFinite(water) && water > 0
    const ratio = validDose && validWater ? water / dose : 0
    const estYieldWeight =
      validDose && validWater ? Math.max(0, water - dose * 2) : 0

    const ey =
      mode === "full" &&
      validDose &&
      Number.isFinite(bev) &&
      bev > 0 &&
      Number.isFinite(tdsVal) &&
      tdsVal > 0
        ? (bev * tdsVal) / dose
        : 0

    return {
      dose: validDose ? dose : 0,
      water: validWater ? water : 0,
      bev: Number.isFinite(bev) && bev > 0 ? bev : 0,
      tdsVal: Number.isFinite(tdsVal) && tdsVal > 0 ? tdsVal : 0,
      ratio,
      estYieldWeight,
      ey,
    }
  }, [doseG, waterMl, beverageWeightG, tds, mode])

  const assessment = getExtractionAssessment(computed.ey)
  const gaugePct = Math.max(
    0,
    Math.min(100, ((computed.ey - 14) / (26 - 14)) * 100),
  )

  function applyQuickRatio(targetRatio: number) {
    const dose = Number.parseFloat(doseG)
    if (!Number.isFinite(dose) || dose <= 0) return
    const nextWater = Math.round(dose * targetRatio)
    setWaterMl(String(nextWater))
    setBeverageWeightG(String(Math.max(0, Math.round(nextWater - dose * 2))))
  }

  async function doSaveCalculation() {
    setSaveError(null)
    setSaveMessage(null)
    setLimitReached(false)

    if (computed.dose <= 0 || computed.water <= 0) {
      setSaveError("請輸入大於 0 的粉量與注水量")
      return
    }
    if (mode === "full" && (computed.bev <= 0 || computed.tdsVal <= 0)) {
      setSaveError(
        "完整萃取模式需輸入大於 0 的咖啡液重與 TDS；如未有濃度計，可切換「只算粉水比」。",
      )
      return
    }

    setSaving(true)
    try {
      const payload = {
        doseG: computed.dose,
        waterMl: computed.water,
        beverageWeightG:
          mode === "full"
            ? computed.bev
            : Number(computed.estYieldWeight.toFixed(1)),
        tds: mode === "full" ? computed.tdsVal : 0,
        extractionYield: mode === "full" ? Number(computed.ey.toFixed(2)) : 0,
        ratio: Number(computed.ratio.toFixed(2)),
        comment: comment.trim() || null,
      }

      const res = await fetch("/api/calculations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = (await res.json()) as { error?: string; code?: string }
      if (!res.ok) {
        if (data.code === "PLAN_LIMIT_REACHED") {
          setLimitReached(true)
        }
        setSaveError(data.error ?? "儲存失敗")
        return
      }

      setComment("")
      setSaveMessage("已儲存至你的雲端萃取紀錄！")
      await fetchHistory()
      window.setTimeout(() => setSaveMessage(null), 3500)
    } catch {
      setSaveError("連線異常，無法儲存，請稍後再試")
    } finally {
      setSaving(false)
    }
  }

  function handleSaveClick() {
    if (!user) {
      openAuthModal({
        tab: "login",
        prompt:
          "免登入即可無限計算；登入後可把萃取紀錄存上雲端（Free 免費存 5 筆，Pro 無限＋歷史曲線對比）。",
        onSuccess: () => {
          void doSaveCalculation()
        },
      })
      return
    }
    void doSaveCalculation()
  }

  async function confirmDelete(id: string) {
    setDeleteError(null)
    try {
      const res = await fetch(`/api/calculations/${id}`, { method: "DELETE" })
      if (!res.ok) {
        setDeleteError("刪除紀錄失敗，請稍後再試")
        return
      }
      setHistory((prev) => prev.filter((item) => item.id !== id))
      setPendingDeleteId(null)
      setLimitReached(false)
    } catch {
      setDeleteError("連線異常，未能刪除該筆紀錄")
    }
  }

  const chartData = useMemo(() => {
    return [...history]
      .filter((h) => h.extractionYield > 0)
      .reverse()
      .map((item, idx) => ({
        name: `#${idx + 1}`,
        ey: Number(item.extractionYield.toFixed(2)),
        tds: Number(item.tds.toFixed(2)),
        ratio: Number(item.ratio.toFixed(1)),
      }))
  }, [history])

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-4 py-6 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b-2 border-[#160E0A] pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl font-extrabold text-[#160E0A] sm:text-4xl">
            濃度與萃取率計算機
          </h1>
          <p className="max-w-xl text-[15px] leading-relaxed text-[#5C4C40]">
            免登入即時計算粉水比與萃取率，精準對照{" "}
            <span className="font-telemetry font-bold text-[#157359]">
              18–22%
            </span>{" "}
            SCA 金杯區間。
          </p>
        </div>

        {/* Single-line Hardware Mode Toggle */}
        <div
          className="grid grid-cols-2 gap-1 rounded-md border border-[#160E0A] bg-[#F7F3EE] p-1 sm:w-auto"
          role="tablist"
          aria-label="計算模式"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "full"}
            onClick={() => setMode("full")}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded px-4 text-sm font-bold whitespace-nowrap transition ${
              mode === "full"
                ? "bg-[#160E0A] text-white"
                : "text-[#5C4C40] hover:text-[#160E0A]"
            }`}
          >
            <Droplets className="size-4" aria-hidden="true" />
            <span>有 TDS 計</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "ratio_only"}
            onClick={() => setMode("ratio_only")}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded px-4 text-sm font-bold whitespace-nowrap transition ${
              mode === "ratio_only"
                ? "bg-[#160E0A] text-white"
                : "text-[#5C4C40] hover:text-[#160E0A]"
            }`}
          >
            <Scale className="size-4" aria-hidden="true" />
            <span>只算粉水比</span>
          </button>
        </div>
      </div>

      {/* Mobile Instant OLED Telemetry Bar (above inputs so Casey sees live output) */}
      <div
        className="grid grid-cols-2 divide-x divide-white/15 rounded-lg bg-[#160E0A] text-white font-telemetry lg:hidden"
        aria-live="polite"
      >
        <div className="p-4">
          <p className="text-[11px] text-[#B8A696]">即時粉水比 RATIO</p>
          <p className="mt-1 text-2xl font-bold">
            {computed.ratio > 0 ? `1 : ${computed.ratio.toFixed(1)}` : "—"}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] text-[#B8A696]">
            {mode === "full" ? "萃取率 EY" : "預估液重"}
          </p>
          <p
            className={`mt-1 text-2xl font-bold ${
              mode === "full" && assessment.inIdeal
                ? "text-[#34D399]"
                : "text-white"
            }`}
          >
            {mode === "full"
              ? computed.ey > 0
                ? `${computed.ey.toFixed(2)}%`
                : "—"
              : `${computed.estYieldWeight.toFixed(0)} g`}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Machined Input Panel */}
        <section className="space-y-5 rounded-lg border-[1.5px] border-[#160E0A] bg-white p-5 sm:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D7CC] pb-3.5">
            <h2 className="font-editorial text-lg font-extrabold text-[#160E0A]">
              沖煮參數輸入
            </h2>
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="快速套用粉水比"
            >
              {[15, 16, 17].map((r) => {
                const isSelected =
                  computed.ratio > 0 && Math.abs(computed.ratio - r) < 0.08
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => applyQuickRatio(r)}
                    className={`min-h-10 rounded-md border px-3 font-telemetry text-xs font-bold transition ${
                      isSelected
                        ? "border-[#160E0A] bg-[#160E0A] text-white"
                        : "border-[#D4C6B8] bg-[#F7F3EE] text-[#160E0A] hover:border-[#160E0A]"
                    }`}
                  >
                    1:{r}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label
              htmlFor="calc-dose"
              className="space-y-1.5 text-sm font-semibold text-[#160E0A]"
            >
              <span>咖啡粉量（g）</span>
              <Input
                id="calc-dose"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="1"
                value={doseG}
                onChange={(e) => setDoseG(e.target.value)}
                className="font-telemetry font-bold"
              />
            </label>

            <label
              htmlFor="calc-water"
              className="space-y-1.5 text-sm font-semibold text-[#160E0A]"
            >
              <span>總注水量（ml / g）</span>
              <Input
                id="calc-water"
                type="number"
                inputMode="decimal"
                step="1"
                min="10"
                value={waterMl}
                onChange={(e) => setWaterMl(e.target.value)}
                className="font-telemetry font-bold"
              />
            </label>

            {mode === "full" ? (
              <>
                <label
                  htmlFor="calc-bev"
                  className="space-y-1.5 text-sm font-semibold text-[#160E0A]"
                >
                  <span>咖啡液重（g）</span>
                  <Input
                    id="calc-bev"
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    min="1"
                    value={beverageWeightG}
                    onChange={(e) => setBeverageWeightG(e.target.value)}
                    className="font-telemetry font-bold"
                  />
                  <span className="block text-xs font-normal text-[#5C4C40]">
                    一般約為注水量減去 2 倍粉量
                  </span>
                </label>

                <label
                  htmlFor="calc-tds"
                  className="space-y-1.5 text-sm font-semibold text-[#160E0A]"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span>TDS 濃度（%）</span>
                    <button
                      type="button"
                      onClick={() => setMode("ratio_only")}
                      className="text-xs font-bold text-[#C4661F] underline"
                    >
                      無濃度計？
                    </button>
                  </span>
                  <Input
                    id="calc-tds"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0.1"
                    max="20"
                    value={tds}
                    onChange={(e) => setTds(e.target.value)}
                    className="font-telemetry font-bold"
                  />
                  <span className="block text-xs font-normal text-[#5C4C40]">
                    溶解濃度，手沖目標 1.15–1.45%
                  </span>
                </label>
              </>
            ) : (
              <div className="rounded-md border border-[#E2D7CC] bg-[#F7F3EE] p-4 text-sm text-[#5C4C40] sm:col-span-2">
                <div className="flex items-start gap-2.5">
                  <Info
                    className="mt-0.5 size-4 shrink-0 text-[#C4661F]"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">
                    依粉重 2 倍吸水推算，預估產出液重約{" "}
                    <strong className="font-telemetry text-[#160E0A]">
                      {computed.estYieldWeight.toFixed(0)} g
                    </strong>
                    。若口感偏淡，可縮短粉水比（如 1:15）或將研磨調細半格。
                  </p>
                </div>
              </div>
            )}
          </div>

          <label
            htmlFor="calc-comment"
            className="block space-y-1.5 text-sm font-semibold text-[#160E0A]"
          >
            <span>風味備註（選填）</span>
            <Input
              id="calc-comment"
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="例如：埃塞俄比亞水洗、92°C、白花香微甜"
            />
          </label>

          <div className="space-y-2.5 pt-1">
            <Button
              type="button"
              variant="accent"
              onClick={handleSaveClick}
              disabled={saving}
              className="w-full"
              size="lg"
            >
              <BookmarkPlus className="size-4" aria-hidden="true" />
              <span>
                {saving
                  ? "儲存中…"
                  : user
                    ? "儲存今次萃取紀錄"
                    : "登入並儲存紀錄"}
              </span>
            </Button>

            {saveMessage ? (
              <p
                role="status"
                aria-live="polite"
                className="flex items-center gap-1.5 text-sm font-bold text-[#157359]"
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                <span>{saveMessage}</span>
              </p>
            ) : null}

            {saveError ? (
              <div
                role="alert"
                className="rounded-md border border-[#B45309]/30 bg-[#B45309]/8 p-3.5 text-sm text-[#B45309]"
              >
                <p className="font-medium">{saveError}</p>
                {limitReached ? (
                  <Link
                    href="/pricing"
                    className="mt-2 inline-flex min-h-10 items-center gap-1.5 font-bold text-[#C4661F] underline"
                  >
                    <Crown className="size-4" aria-hidden="true" />
                    <span>查看 Pro 方案（解鎖無限紀錄與歷史曲線）</span>
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>

        {/* Right: Matte-Black Acaia OLED Telemetry Display + Diagnostic Panel */}
        <section
          className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#160E0A] bg-white lg:col-span-6"
          aria-live="polite"
        >
          {/* Matte-Black Hardware Readout Top */}
          <div className="bg-[#160E0A] p-5 text-white sm:p-6">
            <div className="flex items-center justify-between border-b border-white/15 pb-3 font-telemetry text-xs">
              <span className="font-bold text-white">LIVE TELEMETRY</span>
              <span className="text-[#B8A696]">EY = BEV × TDS ÷ DOSE</span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 font-telemetry">
              <div>
                <p className="text-[11px] text-[#B8A696]">BREW RATIO</p>
                <p className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                  {computed.ratio > 0 ? `1:${computed.ratio.toFixed(1)}` : "—"}
                </p>
                <p className="mt-1 text-xs text-[#B8A696]">
                  {computed.dose}g / {computed.water}ml
                </p>
              </div>

              <div>
                <p className="text-[11px] text-[#B8A696]">
                  {mode === "full" ? "EXTRACTION YIELD" : "EST. YIELD"}
                </p>
                <p
                  className={`mt-1 text-3xl font-bold tracking-tight sm:text-4xl ${
                    mode === "full" && assessment.inIdeal
                      ? "text-[#34D399]"
                      : "text-white"
                  }`}
                >
                  {mode === "full"
                    ? computed.ey > 0
                      ? `${computed.ey.toFixed(2)}%`
                      : "—"
                    : `${computed.estYieldWeight.toFixed(0)}g`}
                </p>
                <p className="mt-1 text-xs text-[#B8A696]">
                  {mode === "full" ? "GOAL 18.0–22.0%" : "DOSE × 2 ABSORB"}
                </p>
              </div>
            </div>

            {mode === "full" ? (
              <div className="mt-6 space-y-2 border-t border-white/15 pt-4 font-telemetry">
                <div className="flex justify-between text-[11px] text-[#B8A696]">
                  <span>14%</span>
                  <span className="font-bold text-[#34D399]">
                    18% — GOLDEN CUP — 22%
                  </span>
                  <span>26%</span>
                </div>
                <div
                  role="meter"
                  aria-label="金杯萃取率量表"
                  aria-valuemin={14}
                  aria-valuemax={26}
                  aria-valuenow={
                    computed.ey > 0 ? Number(computed.ey.toFixed(2)) : 0
                  }
                  aria-valuetext={
                    computed.ey > 0
                      ? `萃取率 ${computed.ey.toFixed(2)}%，${assessment.title}`
                      : "尚未計算"
                  }
                  className="relative h-4 w-full overflow-hidden rounded-xs bg-white/12"
                >
                  <div
                    className="absolute inset-y-0 bg-[#157359]"
                    style={{ left: "33.33%", width: "33.34%" }}
                  />
                  {computed.ey > 0 ? (
                    <div
                      className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 bg-[#C4661F]"
                      style={{ left: `${gaugePct}%` }}
                    />
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          {/* Crisp White Diagnostic Output */}
          <div className="flex flex-1 flex-col justify-between space-y-4 p-5 sm:p-6">
            {mode === "full" ? (
              <div
                className={`rounded-md border p-4 text-sm leading-relaxed ${assessment.tone}`}
              >
                <p className="font-telemetry text-[11px] font-bold tracking-wider">
                  {assessment.label}
                </p>
                <p className="mt-0.5 text-base font-bold">{assessment.title}</p>
                <p className="mt-1.5 text-[#160E0A]">{assessment.tip}</p>
              </div>
            ) : (
              <div className="rounded-md border border-[#E2D7CC] bg-[#F7F3EE] p-4 text-sm leading-relaxed">
                <p className="font-bold text-[#160E0A]">無儀器手沖比例速查</p>
                <ul className="mt-2 space-y-1.5 font-telemetry text-xs text-[#5C4C40]">
                  <li>1:14–1:15 · 口感紮實、甜感集中（日曬／中深焙）</li>
                  <li>1:15.5–1:16.5 · 黃金萬用平衡點（多數水洗單品）</li>
                  <li>1:17–1:18 · 茶感清爽、香氣舒展（高海拔藝妓）</li>
                </ul>
              </div>
            )}

            <div className="border-t border-[#E2D7CC] pt-3.5 text-xs font-medium text-[#5C4C40]">
              {user ? (
                <span className="font-telemetry">
                  PLAN: {user.plan} · SAVED {history.length}
                  {historyLimit ? `/${historyLimit}` : " (UNLIMITED)"}
                </span>
              ) : (
                <span>
                  免登入隨時試算；登入免費保存 5 筆，升級 Pro 解鎖無限紀錄與趨勢圖。
                </span>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Saved History & Pro Curve Comparison */}
      {user ? (
        <section className="space-y-5 rounded-lg border border-[#E2D7CC] bg-[#F7F3EE] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-extrabold text-[#160E0A]">
                歷史萃取紀錄
              </h2>
              <p className="mt-0.5 text-sm text-[#5C4C40]">
                追蹤每次調參後的萃取率與 TDS 變化
              </p>
            </div>
            {user.plan !== "PRO" ? (
              <Link
                href="/pricing"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-[#160E0A] px-3.5 text-xs font-bold text-white hover:bg-[#2F2017]"
              >
                <Crown className="size-3.5 text-[#C4661F]" aria-hidden="true" />
                <span>升級 Pro 解鎖無限紀錄與趨勢圖</span>
              </Link>
            ) : null}
          </div>

          {deleteError ? (
            <p
              role="alert"
              className="rounded-md border border-[#BE123C]/30 bg-[#BE123C]/8 px-3.5 py-2 text-sm text-[#BE123C]"
            >
              {deleteError}
            </p>
          ) : null}

          {user.plan === "PRO" && chartData.length >= 2 ? (
            <div className="rounded-md border border-[#E2D7CC] bg-white p-4">
              <p className="mb-3 text-sm font-bold text-[#160E0A]">
                歷史萃取率（%）趨勢對比（綠帶為 18–22% 金杯區間）
              </p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2D7CC" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: "#5C4C40" }}
                    />
                    <YAxis
                      domain={[14, 26]}
                      tick={{ fontSize: 12, fill: "#5C4C40" }}
                      unit="%"
                    />
                    <Tooltip />
                    <ReferenceArea
                      y1={18}
                      y2={22}
                      fill="#157359"
                      fillOpacity={0.14}
                    />
                    <Line
                      type="monotone"
                      dataKey="ey"
                      name="萃取率 %"
                      stroke="#C4661F"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#160E0A" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : null}

          {loadingHistory ? (
            <p className="text-sm text-[#5C4C40]">載入紀錄中…</p>
          ) : history.length === 0 ? (
            <p className="rounded-md border border-dashed border-[#D4C6B8] bg-white p-6 text-center text-sm text-[#5C4C40]">
              尚未有儲存紀錄——算完這杯後，按下「儲存今次萃取紀錄」即可建立檔案。
            </p>
          ) : (
            <div className="divide-y divide-[#E2D7CC] overflow-hidden rounded-md border border-[#E2D7CC] bg-white">
              {history.map((item) => {
                const inIdeal =
                  item.extractionYield >= 18 && item.extractionYield <= 22
                const isConfirming = pendingDeleteId === item.id
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="space-y-1 text-sm">
                      <div className="flex flex-wrap items-center gap-2 font-telemetry">
                        <span className="font-bold text-[#160E0A]">
                          1:{item.ratio.toFixed(1)}
                        </span>
                        {item.extractionYield > 0 ? (
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-bold ${
                              inIdeal
                                ? "bg-[#157359]/12 text-[#157359]"
                                : "bg-[#F7F3EE] text-[#C4661F]"
                            }`}
                          >
                            EY {item.extractionYield.toFixed(2)}%
                          </span>
                        ) : (
                          <span className="rounded bg-[#F7F3EE] px-2 py-0.5 text-xs font-semibold text-[#5C4C40]">
                            純粉水比
                          </span>
                        )}
                        {item.tds > 0 ? (
                          <span className="text-xs text-[#5C4C40]">
                            TDS {item.tds.toFixed(2)}%
                          </span>
                        ) : null}
                      </div>
                      <p className="font-telemetry text-xs text-[#5C4C40]">
                        DOSE {item.doseG}g · WATER {item.waterMl}ml · BEV{" "}
                        {item.beverageWeightG}g
                      </p>
                      {item.comment ? (
                        <p className="text-sm text-[#160E0A]">{item.comment}</p>
                      ) : null}
                    </div>

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => void confirmDelete(item.id)}
                        >
                          確認刪除
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setPendingDeleteId(null)}
                        >
                          取消
                        </Button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(item.id)}
                        className="inline-flex size-11 items-center justify-center rounded-md text-[#5C4C40] transition hover:bg-[#BE123C]/10 hover:text-[#BE123C]"
                        aria-label="刪除此筆萃取紀錄"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      ) : null}
    </div>
  )
}
