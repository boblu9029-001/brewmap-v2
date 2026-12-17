"use client"

import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  CreditCard,
  Crown,
  KeyRound,
  Lock,
} from "lucide-react"

import { CourseParamNotes } from "@/components/coffee/course-param-notes"
import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  COURSE_CHAPTERS,
  COURSE_NEXT_STEP_PREFIX,
  COURSE_PRICE_LABEL,
} from "@/lib/coffee/course-content"

export default function CoursePage() {
  const { user, courseAccess, refreshSession } = useAuth()

  const [unlocked, setUnlocked] = useState(false)
  const [unlockSource, setUnlockSource] = useState<string | null>(null)
  const [checking, setChecking] = useState(true)

  const [codeInput, setCodeInput] = useState("")
  const [unlockingCode, setUnlockingCode] = useState(false)
  const [unlockingCreem, setUnlockingCreem] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function loadStatus() {
      try {
        const res = await fetch("/api/course/status", { cache: "no-store" })
        if (!res.ok) return
        const data = (await res.json()) as {
          unlocked: boolean
          source: string | null
        }
        if (!cancelled) {
          setUnlocked(data.unlocked)
          setUnlockSource(data.source)
        }
      } finally {
        if (!cancelled) setChecking(false)
      }
    }
    void loadStatus()
    return () => {
      cancelled = true
    }
  }, [courseAccess.unlocked, user?.plan])

  async function handleCodeUnlock(e: FormEvent) {
    e.preventDefault()
    if (!codeInput.trim()) {
      setError("請先輸入解鎖碼再兌換")
      return
    }
    setError(null)
    setFeedback(null)
    setUnlockingCode(true)
    try {
      const res = await fetch("/api/course/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeInput.trim() }),
      })
      const data = (await res.json()) as {
        unlocked?: boolean
        source?: string
        message?: string
        error?: string
      }
      if (!res.ok) {
        setError(data.error ?? "解鎖碼驗證失敗，請核對後再試")
        return
      }
      setUnlocked(true)
      setUnlockSource(data.source ?? "UNLOCK_CODE")
      setCodeInput("")
      setFeedback(data.message ?? "已成功解鎖全部六章手沖課！")
      await refreshSession()
    } catch {
      setError("連線異常，請稍後再試")
    } finally {
      setUnlockingCode(false)
    }
  }

  async function handleCreemPurchase() {
    setError(null)
    setFeedback(null)
    setUnlockingCreem(true)
    try {
      const res = await fetch("/api/checkout/creem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productType: "COURSE" }),
      })
      const data = (await res.json()) as {
        mock?: boolean
        checkoutUrl?: string
        error?: string
      }
      if (!res.ok) {
        setError(data.error ?? "無法建立結帳頁面，請稍後再試")
        return
      }

      if (!data.mock && data.checkoutUrl) {
        window.location.href = data.checkoutUrl
        return
      }

      setUnlocked(true)
      setUnlockSource("CREEM")
      setFeedback("個人手沖課已成功解鎖！全部六章教材與課頁參數筆記現已開放。")
      await refreshSession()
    } catch {
      setError("結帳過程發生異常，請稍後再試")
    } finally {
      setUnlockingCreem(false)
    }
  }

  const sourceLabel =
    unlockSource === "PRO"
      ? "Pro 會員自動解鎖"
      : unlockSource === "CREEM"
        ? "線上購買已解鎖"
        : unlockSource === "UNLOCK_CODE"
          ? "轉帳解鎖碼已啟用"
          : "已解鎖"

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      {/* Technical Manual Header */}
      <div className="space-y-3 border-b-2 border-[#160E0A] pb-5">
        <div className="flex flex-wrap items-center gap-2 font-telemetry text-xs">
          <span className="inline-flex items-center gap-1.5 rounded bg-[#160E0A] px-2.5 py-1 font-bold text-white">
            <BookOpen className="size-3.5 text-[#C4661F]" aria-hidden="true" />
            <span>LAB #0 MANUAL · 06 CHAPTERS</span>
          </span>
          <span className="rounded border border-[#D4C6B8] bg-[#F7F3EE] px-2.5 py-1 font-bold text-[#160E0A]">
            {COURSE_PRICE_LABEL}
          </span>
          {unlocked ? (
            <span className="inline-flex items-center gap-1 rounded bg-[#157359]/12 px-2.5 py-1 font-bold text-[#157359]">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>{sourceLabel}</span>
            </span>
          ) : null}
        </div>

        <h1 className="font-editorial text-3xl font-extrabold text-[#160E0A] sm:text-4xl">
          個人手沖課 · 六章系統手冊
        </h1>
        <p className="max-w-prose text-[15px] leading-relaxed text-[#5C4C40]">
          由感官三軸、處理法、烘焙杯型、水質器具到懶人沖煮表與單變數實作，建立可重現的家用手沖操作骨架。每章結尾直連 BrewMap 實戰練習。
        </p>

        {/* Chapter Quick-Jump TOC */}
        <nav
          aria-label="課程章節目錄"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pt-2 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {COURSE_CHAPTERS.map((ch) => (
            <a
              key={ch.id}
              href={`#course-chapter-${ch.id}`}
              className="inline-flex min-h-10 shrink-0 items-center rounded-md border border-[#D4C6B8] bg-[#F7F3EE] px-3 text-xs font-bold text-[#160E0A] transition hover:border-[#160E0A] hover:bg-[#160E0A] hover:text-white"
            >
              0{ch.id} · {ch.title}
            </a>
          ))}
          {unlocked ? (
            <a
              href="#course-param-notes"
              className="inline-flex min-h-10 shrink-0 items-center rounded-md border border-[#C4661F] bg-[#C4661F] px-3 text-xs font-bold text-white transition hover:bg-[#A85416]"
            >
              我的參數筆記
            </a>
          ) : null}
        </nav>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-md border border-[#157359]/35 bg-[#157359]/10 px-4 py-3 text-sm font-semibold text-[#157359]"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {checking ? (
        <div
          aria-busy="true"
          className="h-24 animate-pulse rounded-lg border border-[#E2D7CC] bg-[#F7F3EE] p-6"
        >
          <div className="h-4 w-44 rounded bg-[#E2D7CC]" />
          <div className="mt-3 h-3 w-72 rounded bg-[#E2D7CC]" />
        </div>
      ) : null}

      {/* Unlock Gate */}
      {!checking && !unlocked ? (
        <section className="space-y-5 rounded-lg border-[1.5px] border-[#160E0A] bg-[#F7F3EE] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#160E0A] text-[#C4661F]">
              <Lock className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-xl font-extrabold text-[#160E0A]">
                解鎖全 6 章教材與課頁參數筆記
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#5C4C40]">
                第 1 章開放免費試讀；解鎖後即時閱讀全部六章內容並開放同裝置「我的參數筆記」與並排對比工具。
              </p>
            </div>
          </div>

          <div className="grid divide-y divide-[#E2D7CC] overflow-hidden rounded-md border border-[#E2D7CC] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="flex flex-col justify-between p-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#160E0A]">
                  <CreditCard
                    className="size-4 text-[#C4661F]"
                    aria-hidden="true"
                  />
                  <span>線上單次購買</span>
                </div>
                <p className="text-sm leading-relaxed text-[#5C4C40]">
                  推廣價{" "}
                  <strong className="font-telemetry text-[#160E0A]">
                    HK$19.9
                  </strong>{" "}
                  一次買斷，支援澳門／香港信用卡經 Creem 線上結帳。
                </p>
              </div>
              <Button
                type="button"
                variant="accent"
                disabled={unlockingCreem}
                onClick={() => void handleCreemPurchase()}
                className="mt-4 w-full"
              >
                {unlockingCreem ? "處理中…" : "Creem 購買解鎖"}
              </Button>
            </div>

            <div className="flex flex-col justify-between p-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#160E0A]">
                  <Crown
                    className="size-4 text-[#C4661F]"
                    aria-hidden="true"
                  />
                  <span>Pro 會員自動解鎖</span>
                </div>
                <p className="text-sm leading-relaxed text-[#5C4C40]">
                  升級 BrewMap Pro，自動包含全 6 章手沖課、無限配方儲存與歷史萃取曲線對比。
                </p>
              </div>
              <Link
                href="/pricing"
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md bg-[#160E0A] px-4 text-sm font-bold text-white transition hover:bg-[#2F2017]"
              >
                <span>查看 Pro 方案</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <form
              onSubmit={handleCodeUnlock}
              className="flex flex-col justify-between p-5"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#160E0A]">
                  <KeyRound
                    className="size-4 text-[#C4661F]"
                    aria-hidden="true"
                  />
                  <span>個人轉帳解鎖碼</span>
                </div>
                <p className="text-xs leading-relaxed text-[#5C4C40]">
                  MPay / FPS / PayMe 轉帳 HK$19.9 後，輸入取得的解鎖碼：
                </p>
                <label htmlFor="course-unlock-code" className="sr-only">
                  輸入課程解鎖碼
                </label>
                <Input
                  id="course-unlock-code"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value)
                    if (error) setError(null)
                  }}
                  placeholder="LAB0-XXXX-XXXX"
                  className="font-telemetry uppercase"
                />
              </div>
              <Button
                type="submit"
                variant="outline"
                disabled={unlockingCode}
                className="mt-3 w-full"
              >
                {unlockingCode ? "驗證中…" : "兌換解鎖碼"}
              </Button>
            </form>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-md border border-[#BE123C]/30 bg-[#BE123C]/8 px-3.5 py-2.5 text-sm font-medium text-[#BE123C]"
            >
              {error}
            </p>
          ) : null}
        </section>
      ) : null}

      {/* Chapters: Precision Lab Manual */}
      <div className="space-y-6">
        {COURSE_CHAPTERS.map((chapter, idx) => {
          const canRead = unlocked || idx === 0
          return (
            <article
              key={chapter.id}
              id={`course-chapter-${chapter.id}`}
              className="scroll-mt-20 overflow-hidden rounded-lg border border-[#E2D7CC] bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D7CC] bg-[#F7F3EE] px-5 py-3.5 sm:px-7">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-7 items-center justify-center rounded bg-[#160E0A] font-telemetry text-xs font-bold text-white">
                    0{chapter.id}
                  </span>
                  <h2 className="font-editorial text-xl font-extrabold text-[#160E0A] sm:text-2xl">
                    {chapter.title}
                  </h2>
                </div>
                {!canRead ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C4C40]">
                    <Lock className="size-3.5" aria-hidden="true" />
                    <span>解鎖後閱讀</span>
                  </span>
                ) : idx === 0 && !unlocked ? (
                  <span className="rounded bg-[#160E0A] px-2.5 py-0.5 text-xs font-bold text-white">
                    免費試讀
                  </span>
                ) : null}
              </div>

              <div className="p-5 sm:p-7">
                <p className="text-base font-bold text-[#C4661F]">
                  {chapter.intro}
                </p>

                {canRead ? (
                  <div className="mt-5 max-w-prose space-y-6 text-[15px] leading-7 text-[#160E0A]">
                    <div className="border-y border-[#E2D7CC] py-4">
                      <p className="font-telemetry text-xs font-bold text-[#5C4C40]">
                        OBJECTIVE · 本章目標
                      </p>
                      <p className="mt-1 font-semibold text-[#160E0A]">
                        {chapter.goal}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#5C4C40]">
                        核心重點與步驟
                      </h3>
                      <ol className="mt-3 space-y-3">
                        {chapter.steps.map((s, sIdx) => (
                          <li key={sIdx} className="flex gap-3">
                            <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded bg-[#160E0A] font-telemetry text-xs font-bold text-white">
                              {sIdx + 1}
                            </span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="rounded-md border border-[#B45309]/25 bg-[#B45309]/6 p-4">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-[#B45309]">
                        <AlertTriangle className="size-4" aria-hidden="true" />
                        <span>常見錯</span>
                      </p>
                      <ul className="mt-2 space-y-2 text-sm leading-relaxed text-[#160E0A]">
                        {chapter.mistakes.map((m, mIdx) => (
                          <li key={mIdx}>• {m}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#5C4C40]">
                        為什麼？
                      </h3>
                      <p className="mt-1.5 text-[15px] leading-7 text-[#5C4C40]">
                        {chapter.why}
                      </p>
                    </div>

                    <div className="rounded-md border border-[#160E0A] bg-[#F7F3EE] p-4">
                      <p className="font-telemetry text-xs font-bold text-[#C4661F]">
                        SELF-CHECK · 自我檢核
                      </p>
                      <p className="mt-1 text-[15px] font-semibold text-[#160E0A]">
                        {chapter.check}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2D7CC] pt-5">
                      <p className="text-sm text-[#5C4C40]">
                        {COURSE_NEXT_STEP_PREFIX}
                      </p>
                      <Link
                        href={chapter.ctaHref}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[#160E0A] px-4 text-sm font-bold text-white transition hover:bg-[#C4661F]"
                      >
                        <span>{chapter.ctaLabel}</span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 rounded-md border border-dashed border-[#D4C6B8] bg-[#F7F3EE] p-4 text-sm text-[#5C4C40]">
                    本章包含目標拆解、{chapter.steps.length} 個實操要點、
                    {chapter.mistakes.length} 項常見誤區與實戰練習連結。解鎖課程後立即完整閱讀。
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {/* Unlocked: Mount untouched PR #17 CourseParamNotes clipped onto our industrial lab clipboard */}
      {unlocked ? (
        <div className="space-y-3 rounded-lg border-[1.5px] border-[#160E0A] bg-[#F7F3EE] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D7CC] pb-3">
            <span className="font-telemetry text-xs font-bold text-[#160E0A]">
              FIELD CLIPBOARD · 離線手寫參數便箋
            </span>
            {user ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#157359]">
                <Cloud className="size-3.5" aria-hidden="true" />
                <span>帳號已啟用雲端同步</span>
              </span>
            ) : null}
          </div>
          <CourseParamNotes />
        </div>
      ) : null}
    </div>
  )
}
