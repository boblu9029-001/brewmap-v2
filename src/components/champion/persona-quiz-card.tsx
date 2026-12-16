"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, Check, Compass, Copy, RotateCcw, Trophy } from "lucide-react"
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts"

import { Button } from "@/components/ui/button"
import { CHAMPION_RECIPES } from "@/data/champions"
import {
  dispatchBadgeRecompute,
  evaluateBadges,
} from "@/lib/coffee/badges"
import {
  AXIS_LABEL,
  AXIS_ORDER,
  IDLE_SUBTITLE,
  PERSONA_BY_ID,
  QUESTIONS,
  QUIZ_CTA,
  QUIZ_HINT,
  RESULT_TITLE,
  SAVE_SHARE_CTA,
  displayScores,
  progressLabel,
  scoreAnswers,
  shareLine,
  type AxisScores,
  type PersonaAxis,
  type PersonaId,
} from "@/lib/coffee/persona"
import {
  RECIPES_CTA,
  RECIPES_EMPTY,
  RECIPES_SECTION_SUBTITLE,
  RECIPES_SECTION_TITLE,
  pickRecipesForPersona,
} from "@/lib/coffee/persona-recipes"
import {
  getPersonaResult,
  setPersonaResult,
} from "@/lib/coffee/persona-storage"
import { syncRankSeen } from "@/lib/coffee/rpg-ranks"
import type { ChampionRecipe } from "@/lib/coffee/types"

export function PersonaQuizCard({
  onSelectRecipe,
  onProgressEvent,
}: {
  onSelectRecipe: (recipe: ChampionRecipe) => void
  onProgressEvent?: (messages: string[]) => void
}) {
  const [phase, setPhase] = useState<"idle" | "quiz" | "result">("idle")
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<PersonaAxis[]>([])
  const [savedPersonaId, setSavedPersonaId] = useState<PersonaId | null>(null)
  const [savedScores, setSavedScores] = useState<AxisScores | null>(null)
  const [copied, setCopied] = useState(false)
  const [copyFallbackText, setCopyFallbackText] = useState<string | null>(null)

  useEffect(() => {
    const loadStored = () => {
      const stored = getPersonaResult()
      if (stored) {
        setSavedPersonaId(stored.personaId)
        setSavedScores(stored.scores)
        setPhase("result")
      }
    }
    loadStored()
    window.addEventListener("brewmap:progress-synced", loadStored)
    return () => {
      window.removeEventListener("brewmap:progress-synced", loadStored)
    }
  }, [])

  function startQuiz() {
    setAnswers([])
    setStep(0)
    setCopyFallbackText(null)
    setPhase("quiz")
  }

  function handlePrevStep() {
    if (step <= 0) return
    setAnswers((prev) => prev.slice(0, step - 1))
    setStep((s) => Math.max(0, s - 1))
  }

  function handleCancelQuiz() {
    setAnswers([])
    setStep(0)
    setPhase(savedPersonaId ? "result" : "idle")
  }

  function chooseOption(axis: PersonaAxis) {
    const nextAnswers = [...answers.slice(0, step), axis]
    if (nextAnswers.length < QUESTIONS.length) {
      setAnswers(nextAnswers)
      setStep(nextAnswers.length)
      return
    }

    const result = scoreAnswers(nextAnswers)
    setPersonaResult(result.persona.id, result.scores)
    setSavedPersonaId(result.persona.id)
    setSavedScores(result.scores)
    setPhase("result")

    const newBadges = evaluateBadges()
    const newRank = syncRankSeen(undefined, { announce: true })
    dispatchBadgeRecompute()

    if (onProgressEvent) {
      const msgs: string[] = []
      if (newRank) msgs.push(`rank:${newRank}`)
      for (const b of newBadges) msgs.push(`badge:${b}`)
      if (msgs.length > 0) onProgressEvent(msgs)
    }
  }

  const persona = savedPersonaId ? PERSONA_BY_ID[savedPersonaId] : null

  const radarData = useMemo(() => {
    if (!savedScores) return []
    const mapped = displayScores(savedScores)
    return AXIS_ORDER.map((axis) => ({
      axis: AXIS_LABEL[axis],
      value: mapped[axis],
      fullMark: 5,
    }))
  }, [savedScores])

  const recommendedRecipes = useMemo(() => {
    if (!savedPersonaId) return []
    return pickRecipesForPersona(savedPersonaId, CHAMPION_RECIPES)
  }, [savedPersonaId])

  async function handleCopyShare() {
    if (!persona) return
    const text = shareLine(persona)
    setCopyFallbackText(null)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2400)
        return
      }
      setCopyFallbackText(text)
    } catch {
      setCopyFallbackText(text)
    }
  }

  const quizPct = Math.round(((step + 1) / QUESTIONS.length) * 100)

  return (
    <section
      id="brewmap-persona"
      className="scroll-mt-20 rounded-lg border-[1.5px] border-[#160E0A] bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2D7CC] pb-4">
        <div>
          <h2 className="font-editorial text-2xl font-extrabold text-[#160E0A]">
            口味人格測驗
          </h2>
          <p className="mt-1 text-sm text-[#5C4C40]">{IDLE_SUBTITLE}</p>
        </div>
        {phase === "result" ? (
          <Button type="button" variant="outline" size="sm" onClick={startQuiz}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>重新測驗</span>
          </Button>
        ) : null}
      </div>

      {phase === "idle" ? (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <p className="text-base font-bold text-[#160E0A]">
              5 題直覺選擇，生成你的六軸風味雷達圖
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-[#5C4C40]">
              {QUIZ_HINT}。測完自動匹配 2 條最貼合你口味的世界冠軍曲線，並解鎖「人格覺醒章」。
            </p>
          </div>
          <Button
            type="button"
            variant="accent"
            size="lg"
            onClick={startQuiz}
            className="w-full sm:w-auto"
          >
            <Compass className="size-4" aria-hidden="true" />
            <span>{QUIZ_CTA}</span>
          </Button>
        </div>
      ) : null}

      {phase === "quiz" ? (
        <div className="mt-5 space-y-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-telemetry font-bold text-[#C4661F]">
              {progressLabel(step + 1, QUESTIONS.length)}
            </span>
            <span className="text-[#5C4C40]">{QUIZ_HINT}</span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={step + 1}
            aria-valuemin={1}
            aria-valuemax={QUESTIONS.length}
            aria-label={`口味人格測驗進度：第 ${step + 1} 題，共 ${QUESTIONS.length} 題`}
            className="h-1.5 w-full overflow-hidden rounded-xs bg-[#E2D7CC]"
          >
            <div
              className="h-full bg-[#C4661F] transition-all"
              style={{ width: `${quizPct}%` }}
            />
          </div>

          <h3 className="pt-1 font-editorial text-xl font-extrabold text-[#160E0A]">
            {QUESTIONS[step].prompt}
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            {QUESTIONS[step].options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => chooseOption(opt.axis)}
                className="min-h-14 rounded-md border border-[#D4C6B8] bg-[#F7F3EE] px-4 py-3.5 text-left text-[15px] font-semibold text-[#160E0A] transition hover:border-[#160E0A] hover:bg-[#160E0A] hover:text-white"
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-[#E2D7CC] pt-3">
            {step > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handlePrevStep}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>上一題</span>
              </Button>
            ) : (
              <span />
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancelQuiz}
            >
              離開測驗
            </Button>
          </div>
        </div>
      ) : null}

      {phase === "result" && persona ? (
        <div className="mt-5 space-y-6">
          <div className="grid divide-y divide-[#E2D7CC] overflow-hidden rounded-md border border-[#E2D7CC] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="space-y-4 p-5 sm:p-6 lg:col-span-7">
              <div>
                <p className="font-telemetry text-xs font-bold text-[#C4661F]">
                  TASTE PROFILE RESULT
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-extrabold text-[#160E0A] sm:text-3xl">
                  {RESULT_TITLE(persona.name)}
                </h3>
                <p className="mt-1.5 text-base font-bold text-[#C4661F]">
                  「{persona.tagline}」
                </p>
              </div>

              <p className="text-[15px] leading-relaxed text-[#5C4C40]">
                {persona.description}
              </p>

              <div className="rounded-md border border-[#E2D7CC] bg-[#F7F3EE] p-4 text-sm leading-relaxed text-[#160E0A]">
                <span className="font-bold">調參建議：</span>
                {persona.brewTip}
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleCopyShare()}
                  >
                    {copied ? (
                      <>
                        <Check className="size-4" aria-hidden="true" />
                        <span>已複製分享文案</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-4" aria-hidden="true" />
                        <span>{SAVE_SHARE_CTA}</span>
                      </>
                    )}
                  </Button>
                  <span className="text-xs text-[#5C4C40]">
                    {shareLine(persona)}
                  </span>
                </div>

                {copyFallbackText ? (
                  <div className="space-y-1 rounded-md border border-[#E2D7CC] bg-[#F7F3EE] p-3">
                    <p className="text-xs font-medium text-[#5C4C40]">
                      請長按下方文案複製分享：
                    </p>
                    <input
                      type="text"
                      readOnly
                      value={copyFallbackText}
                      onFocus={(e) => e.currentTarget.select()}
                      aria-label="分享文案"
                      className="w-full rounded border border-[#D4C6B8] bg-white px-2.5 py-2 text-sm text-[#160E0A]"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center bg-[#F7F3EE] p-5 lg:col-span-5">
              <p className="font-telemetry text-xs font-bold text-[#160E0A]">
                6-AXIS RADAR PROFILE
              </p>
              <div className="h-60 w-full" aria-hidden="true">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="72%">
                    <PolarGrid stroke="#D4C6B8" />
                    <PolarAngleAxis
                      dataKey="axis"
                      tick={{ fill: "#160E0A", fontSize: 12, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 5]}
                      tick={false}
                      axisLine={false}
                    />
                    <Radar
                      name="口味分數"
                      dataKey="value"
                      stroke="#C4661F"
                      fill="#C4661F"
                      fillOpacity={0.28}
                      strokeWidth={2.5}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <dl className="sr-only">
                {radarData.map((d) => (
                  <div key={d.axis}>
                    <dt>{d.axis}</dt>
                    <dd>{d.value} / 5</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-[#160E0A]">
                <Trophy className="size-4 text-[#C4661F]" aria-hidden="true" />
                <span>{RECIPES_SECTION_TITLE}</span>
              </h3>
              <p className="mt-0.5 text-sm text-[#5C4C40]">
                {RECIPES_SECTION_SUBTITLE}
              </p>
            </div>

            {recommendedRecipes.length === 0 ? (
              <p className="text-sm text-[#5C4C40]">{RECIPES_EMPTY}</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {recommendedRecipes.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between rounded-md border border-[#E2D7CC] bg-[#F7F3EE] p-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 font-telemetry text-xs">
                        <span className="rounded bg-[#160E0A] px-2 py-0.5 font-bold text-white">
                          {r.method}
                        </span>
                        <span className="text-[#5C4C40]">
                          {r.dose_g}g/{r.water_ml}ml ·{" "}
                          {r.temperature_c != null
                            ? `${r.temperature_c}°C`
                            : "STD"}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-[#160E0A]">
                        {r.title}
                      </h4>
                      <p className="text-sm text-[#5C4C40]">
                        {r.champion}
                        {r.flavor_notes ? ` · ${r.flavor_notes}` : ""}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-4 w-full"
                      onClick={() => onSelectRecipe(r)}
                    >
                      {RECIPES_CTA}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  )
}
