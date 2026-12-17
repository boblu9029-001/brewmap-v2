"use client"

import Link from "next/link"
import { useState } from "react"
import { Check, CheckCircle2, Crown } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"

const FREE_FEATURES = [
  "濃度與萃取率計算機（免登入無限試算）",
  "小白沖煮規則引擎（產地 × 處理法 × 品種）",
  "14 套世界冠軍與經典配方庫（含粉量換算）",
  "30 秒口味人格測驗 ＋ 自家吧台 IG Story 海報",
  "手沖段位與 8 枚徽章 ＋ 最多 5 條雲端配方 / 5 筆萃取紀錄",
]

const PRO_FEATURES = [
  "包含全部 Free 功能，解除所有儲存上限",
  "無限雲端沖煮方案 ＋ 完整多配方對比圖表",
  "無限萃取率紀錄 ＋ 金杯 18–22% 歷史趨勢曲線",
  "自動解鎖全 6 章《個人手沖課》（價值 HK$19.9）",
  "跨裝置實時同步段位、徽章、人格與吧台設定",
  "優先體驗零號實驗室藍牙秤與進階實驗模組",
]

export default function PricingPage() {
  const { user, openAuthModal, refreshSession } = useAuth()
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly")
  const [loadingCheckout, setLoadingCheckout] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function triggerCheckout(productType: "PRO_MONTHLY" | "PRO_YEARLY") {
    setError(null)
    setFeedback(null)
    setLoadingCheckout(true)
    try {
      const res = await fetch("/api/checkout/creem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productType }),
      })
      const data = (await res.json()) as {
        mock?: boolean
        checkoutUrl?: string
        error?: string
        requireAuth?: boolean
      }
      if (res.status === 401 || data.requireAuth) {
        openAuthModal({
          tab: "register",
          prompt: "升級 Pro 會員前請先登入或免費建立帳號，以便綁定會員資格。",
          onSuccess: () => {
            void triggerCheckout(productType)
          },
        })
        return
      }
      if (!res.ok) {
        setError(data.error ?? "建立結帳失敗")
        return
      }
      if (!data.mock && data.checkoutUrl) {
        window.location.href = data.checkoutUrl
        return
      }
      setFeedback("已升級為 BrewMap Pro 會員！全部進階功能與六章課程現已解鎖。")
      await refreshSession()
    } catch {
      setError("連線異常，請重試")
    } finally {
      setLoadingCheckout(false)
    }
  }

  function handleUpgrade() {
    const productType = billing === "yearly" ? "PRO_YEARLY" : "PRO_MONTHLY"
    if (!user) {
      openAuthModal({
        tab: "register",
        prompt: "先註冊或登入帳號，再透過 Creem 升級 BrewMap Pro。",
        onSuccess: () => {
          void triggerCheckout(productType)
        },
      })
      return
    }
    void triggerCheckout(productType)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-6 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <p className="font-telemetry text-xs font-bold text-[#C4661F]">
          CREEM CHECKOUT · MACAU &amp; HK SUPPORTED
        </p>
        <h1 className="font-editorial text-3xl font-extrabold text-[#160E0A] sm:text-4xl">
          簡單透明的實驗室方案
        </h1>
        <p className="text-[15px] text-[#5C4C40]">
          核心手沖儀表永久免費試玩；需要無限豆單、萃取趨勢圖與全套六章課程時隨時升級 Pro。
        </p>

        <div className="inline-flex items-center rounded-md border border-[#160E0A] bg-[#F7F3EE] p-1">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={`min-h-10 rounded px-4 text-xs font-bold transition ${
              billing === "monthly"
                ? "bg-[#160E0A] text-white"
                : "text-[#5C4C40] hover:text-[#160E0A]"
            }`}
          >
            月費方案
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={`min-h-10 rounded px-4 text-xs font-bold transition ${
              billing === "yearly"
                ? "bg-[#160E0A] text-white"
                : "text-[#5C4C40] hover:text-[#160E0A]"
            }`}
          >
            年費方案（現省 28%）
          </button>
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          className="mx-auto flex max-w-2xl items-center gap-2 rounded-md border border-[#157359]/35 bg-[#157359]/10 px-4 py-3 text-sm font-semibold text-[#157359]"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mx-auto max-w-2xl rounded-md border border-[#BE123C]/30 bg-[#BE123C]/8 px-4 py-3 text-sm text-[#BE123C]"
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Free Tier */}
        <div className="flex flex-col justify-between rounded-lg border border-[#E2D7CC] bg-white p-6 sm:p-8">
          <div className="space-y-4">
            <div>
              <span className="rounded bg-[#F7F3EE] px-2.5 py-1 font-telemetry text-xs font-bold text-[#160E0A]">
                FREE
              </span>
              <h2 className="mt-3 font-editorial text-2xl font-extrabold text-[#160E0A]">
                免費實驗員
              </h2>
              <p className="mt-1 text-sm text-[#5C4C40]">
                適合從 IG 影片過來即刻實測手沖科學工具的玩家
              </p>
            </div>

            <div className="border-y border-[#E2D7CC] py-4 font-telemetry">
              <span className="text-4xl font-extrabold text-[#160E0A]">
                HK$0
              </span>
              <span className="ml-1.5 text-xs text-[#5C4C40]">/ 永久免費</span>
            </div>

            <ul className="space-y-2.5 text-sm text-[#160E0A]">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#157359]"
                    aria-hidden="true"
                  />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/calculator"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md border-[1.5px] border-[#160E0A] bg-white text-sm font-bold text-[#160E0A] transition hover:bg-[#160E0A] hover:text-white"
          >
            免費開始使用
          </Link>
        </div>

        {/* Pro Tier: Matte-Black Flagship Hardware Card */}
        <div className="relative flex flex-col justify-between rounded-lg border-2 border-[#160E0A] bg-[#160E0A] p-6 text-white sm:p-8">
          <span className="absolute -top-3 right-6 rounded bg-[#C4661F] px-3 py-0.5 font-telemetry text-[11px] font-bold text-white">
            RECOMMENDED · 含六章課
          </span>

          <div className="space-y-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2.5 py-1 font-telemetry text-xs font-bold text-white">
                <Crown className="size-3 text-[#C4661F]" aria-hidden="true" />
                <span>PRO</span>
              </span>
              <h2 className="mt-3 font-editorial text-2xl font-extrabold text-white">
                BrewMap Pro 會員
              </h2>
              <p className="mt-1 text-sm text-[#B8A696]">
                給穩定手沖、想建立系統風味資料庫與完整學習的進階玩家
              </p>
            </div>

            <div className="border-y border-white/15 py-4 font-telemetry">
              {billing === "yearly" ? (
                <>
                  <span className="text-4xl font-extrabold text-white">
                    HK$249
                  </span>
                  <span className="ml-1.5 text-xs text-[#B8A696]">
                    / 年（月均 HK$20.7）
                  </span>
                </>
              ) : (
                <>
                  <span className="text-4xl font-extrabold text-white">
                    HK$29
                  </span>
                  <span className="ml-1.5 text-xs text-[#B8A696]">/ 月</span>
                </>
              )}
            </div>

            <ul className="space-y-2.5 text-sm text-[#E2D7CC]">
              {PRO_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#C4661F]"
                    aria-hidden="true"
                  />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            {user?.plan === "PRO" ? (
              <div className="flex min-h-12 items-center justify-center gap-1.5 rounded-md bg-[#157359] text-sm font-bold text-white">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                <span>你已經是 BrewMap Pro 會員</span>
              </div>
            ) : (
              <Button
                type="button"
                size="lg"
                variant="accent"
                disabled={loadingCheckout}
                onClick={handleUpgrade}
                className="w-full"
              >
                {loadingCheckout
                  ? "連線結帳中…"
                  : billing === "yearly"
                    ? "升級 Pro 年費方案（Creem）"
                    : "升級 Pro 月費方案（Creem）"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E2D7CC] bg-[#F7F3EE] p-5 sm:p-6">
        <div className="space-y-1">
          <p className="text-sm font-bold text-[#160E0A]">
            只想單獨購買《個人手沖課》六章手冊？
          </p>
          <p className="text-xs text-[#5C4C40]">
            推廣價只需 HK$19.9 一次買斷，支援 Creem 刷卡或個人轉帳解鎖碼。
          </p>
        </div>
        <Link
          href="/course"
          className="inline-flex min-h-10 items-center rounded-md border border-[#160E0A] bg-white px-4 text-xs font-bold text-[#160E0A] transition hover:bg-[#160E0A] hover:text-white"
        >
          前往課程解鎖頁
        </Link>
      </div>
    </div>
  )
}
