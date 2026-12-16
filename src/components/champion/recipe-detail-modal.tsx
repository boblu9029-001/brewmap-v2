"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BookmarkPlus, CheckCircle2, Flame, Gauge, Timer, X } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import type { ChampionRecipe } from "@/lib/coffee/types"

export function RecipeDetailModal({
  recipe,
  onClose,
}: {
  recipe: ChampionRecipe | null
  onClose: () => void
}) {
  const { user, openAuthModal } = useAuth()
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)
  const [saveErr, setSaveErr] = useState<string | null>(null)
  const [customDose, setCustomDose] = useState<number | null>(null)

  useEffect(() => {
    setSavedMsg(null)
    setSaveErr(null)
    setCustomDose(null)
  }, [recipe?.id])

  useEffect(() => {
    if (!recipe) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [recipe, onClose])

  if (!recipe) return null

  const activeDose = customDose ?? recipe.dose_g
  const scaleFactor = recipe.dose_g > 0 ? activeDose / recipe.dose_g : 1
  const activeWater = Math.round(recipe.water_ml * scaleFactor)
  const ratio =
    recipe.dose_g > 0 ? (recipe.water_ml / recipe.dose_g).toFixed(1) : "—"

  async function doSave(target: ChampionRecipe, dose: number, water: number) {
    setSaving(true)
    setSaveErr(null)
    setSavedMsg(null)
    try {
      const res = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: target.method,
          beanName: `${target.title}（${target.champion}）`,
          doseG: dose,
          waterMl: water,
          ratio: Number((water / dose).toFixed(2)),
          temperatureC: target.temperature_c,
          grind: target.grind,
          brewTime: target.brew_time,
          technique: target.technique,
          flavorNotes: target.flavor_notes,
          rating: 9,
        }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setSaveErr(data.error ?? "儲存失敗")
        return
      }
      setSavedMsg(`已以 ${dose}g 粉／${water}ml 水複製到「我的沖煮方案」！`)
    } catch {
      setSaveErr("連線異常，請稍後再試")
    } finally {
      setSaving(false)
    }
  }

  function handleSave() {
    if (!recipe) return
    const current = recipe
    const d = activeDose
    const w = activeWater
    if (!user) {
      openAuthModal({
        tab: "login",
        prompt: "登入後即可將這條世界冠軍方案存入你的個人配方庫微調。",
        onSuccess: () => {
          void doSave(current, d, w)
        },
      })
      return
    }
    void doSave(current, d, w)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#160E0A]/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border-2 border-[#160E0A] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Matte-Black Hardware Spec Header */}
        <div className="relative bg-[#160E0A] p-5 text-white sm:p-6">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-md text-[#B8A696] transition hover:bg-white/10 hover:text-white"
            aria-label="關閉方案詳情"
          >
            <X className="size-5" />
          </button>

          <div className="space-y-1.5 pr-11">
            <div className="flex flex-wrap items-center gap-2 font-telemetry text-xs">
              <span className="rounded bg-[#C4661F] px-2 py-0.5 font-bold text-white">
                {recipe.method}
              </span>
              {recipe.year ? (
                <span className="rounded border border-white/20 px-2 py-0.5 font-bold text-white">
                  {recipe.year}
                </span>
              ) : null}
              {recipe.competition ? (
                <span className="text-[#B8A696]">{recipe.competition}</span>
              ) : null}
            </div>
            <h3
              id="recipe-modal-title"
              className="pt-1 font-editorial text-2xl font-extrabold text-white"
            >
              {recipe.title}
            </h3>
            <p className="text-sm text-[#B8A696]">
              {recipe.champion}
              {recipe.origin ? ` · 產地：${recipe.origin}` : ""}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 font-telemetry sm:grid-cols-4">
            <div>
              <p className="text-[11px] text-[#B8A696]">DOSE</p>
              <p className="mt-0.5 text-lg font-bold text-white">
                {activeDose}g
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#B8A696]">WATER (1:{ratio})</p>
              <p className="mt-0.5 text-lg font-bold text-white">
                {activeWater}ml
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] text-[#B8A696]">
                <Flame className="size-3 text-[#C4661F]" aria-hidden="true" />
                <span>TEMP</span>
              </p>
              <p className="mt-0.5 text-lg font-bold text-white">
                {recipe.temperature_c != null ? `${recipe.temperature_c}°C` : "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] text-[#B8A696]">
                <Timer className="size-3 text-[#B8A696]" aria-hidden="true" />
                <span>TIME</span>
              </p>
              <p className="mt-0.5 text-lg font-bold text-white">
                {recipe.brew_time ?? "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {/* Dose Scaling Accelerator */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E2D7CC] bg-[#F7F3EE] px-3.5 py-2.5 text-xs">
            <span className="font-bold text-[#160E0A]">按家用粉量等比換算</span>
            <div className="flex gap-1.5">
              {[
                { label: `原配方 ${recipe.dose_g}g`, value: null },
                { label: "15g", value: 15 },
                { label: "20g", value: 20 },
              ].map((opt) => {
                const selected = customDose === opt.value
                return (
                  <button
                    key={opt.label}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCustomDose(opt.value)}
                    className={`min-h-9 rounded border px-3 font-telemetry text-xs font-bold transition ${
                      selected
                        ? "border-[#160E0A] bg-[#160E0A] text-white"
                        : "border-[#D4C6B8] bg-white text-[#160E0A] hover:border-[#160E0A]"
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-3.5 text-sm leading-relaxed">
            {recipe.grind ? (
              <div>
                <p className="flex items-center gap-1.5 font-bold text-[#160E0A]">
                  <Gauge className="size-4 text-[#C4661F]" aria-hidden="true" />
                  <span>研磨度</span>
                </p>
                <p className="mt-1 text-[#160E0A]">{recipe.grind}</p>
              </div>
            ) : null}

            {recipe.technique ? (
              <div className="border-t border-[#E2D7CC] pt-3.5">
                <p className="font-bold text-[#160E0A]">分段手法拆解</p>
                <p className="mt-1 whitespace-pre-line text-[#5C4C40]">
                  {recipe.technique}
                </p>
              </div>
            ) : null}

            {recipe.flavor_notes ? (
              <div className="border-t border-[#E2D7CC] pt-3.5">
                <p className="font-bold text-[#160E0A]">風味指向</p>
                <p className="mt-1 font-semibold text-[#C4661F]">
                  {recipe.flavor_notes}
                </p>
              </div>
            ) : null}

            {recipe.source ? (
              <p className="border-t border-[#E2D7CC] pt-2.5 font-telemetry text-xs text-[#5C4C40]">
                SOURCE: {recipe.source}
              </p>
            ) : null}
          </div>

          <div className="space-y-3 border-t border-[#E2D7CC] pt-4">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="accent"
                onClick={handleSave}
                disabled={saving}
                className="flex-1"
              >
                <BookmarkPlus className="size-4" aria-hidden="true" />
                <span>{saving ? "存入中…" : "一鍵存入我的方案"}</span>
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                關閉
              </Button>
            </div>

            {savedMsg ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#157359]/30 bg-[#157359]/10 px-3.5 py-2.5 text-sm text-[#157359]"
              >
                <span className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>{savedMsg}</span>
                </span>
                <Link href="/my-recipes" className="font-bold underline">
                  前往我的方案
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
        </div>
      </div>
    </div>
  )
}
