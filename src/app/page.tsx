import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  NotebookPen,
  PlayCircle,
  Trophy,
} from "lucide-react"

import { CoffeeMythLab } from "@/components/home/coffee-myth-lab"
import { ProgressSummaryCard } from "@/components/home/progress-summary-card"
import { PulseBanner } from "@/components/home/pulse-banner"
import { CHAMPION_RECIPES } from "@/data/champions"

const SECONDARY_TOOLS = [
  {
    href: "/my-recipes",
    code: "04",
    title: "我的沖煮方案",
    description:
      "記錄個人豆單與沖煮參數，透過多配方對比圖表追蹤不同水溫、粉水比與評分變化。",
    tier: "雲端同步 · Free 存 5 條",
    icon: NotebookPen,
    featured: false,
  },
  {
    href: "/course",
    code: "05",
    title: "個人手沖課（六章）",
    description:
      "六章居家手沖系統手冊：感官三軸、處理法、烘焙杯型、水質器具到單變數實作與課頁參數筆記。",
    tier: "Pro 免費 · 單買 HK$19.9",
    icon: BookOpen,
    featured: true,
  },
  {
    href: "/lab",
    code: "06",
    title: "實驗室進階區",
    description:
      "自願公開制本週沖煮排行榜，以及藍牙電子秤流速儀（支援模擬沖煮與手機手動計時節奏）。",
    tier: "Lab Beta",
    icon: FlaskConical,
    featured: false,
  },
]

export default function HomePage() {
  return (
    <div>
      {/* 1. FULL-BLEED CINEMATIC POUR-OVER COFFEE HERO (Instant coffee identity + maximum first-impression punch) */}
      <section className="relative overflow-hidden bg-[#0A0604] text-white">
        {/* Studio Macro Pour-Over Photography */}
        <div className="absolute inset-0">
          <Image
            src="/images/hero-pourover.jpg"
            alt="霧黑細口手沖壺注入玻璃 V60 濾杯，琥珀色精品手沖咖啡於電子秤上滴濾萃取"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[72%_center] sm:object-right"
          />
          {/* Rich Roasted Espresso Directional Vignette — preserves glowing V60 & kettle on right while guaranteeing AAA legibility on left */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0604] via-[#0A0604]/70 to-[#0A0604]/45 lg:bg-gradient-to-r lg:from-[#0A0604] lg:via-[#0A0604]/82 lg:to-transparent" />
        </div>

        <div className="relative mx-auto flex min-h-[76vh] max-w-6xl flex-col justify-end px-4 pt-14 pb-12 sm:min-h-[78vh] sm:justify-center sm:px-6 sm:py-20">
          <div className="max-w-xl space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2.5 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E89A52]/45 bg-[#1A100A]/80 px-3 py-1 font-telemetry text-[#E89A52] backdrop-blur-xs">
                <span
                  className="size-1.5 rounded-full bg-[#E89A52]"
                  aria-hidden="true"
                />
                <span>零號咖啡萃取實驗室 · LAB #0</span>
              </span>
              <span className="font-telemetry text-[#D4C6B8]">
                {CHAMPION_RECIPES.length} 套世界冠軍手沖曲線
              </span>
            </div>

            <h1 className="font-editorial text-4xl leading-[1.12] font-extrabold tracking-tight text-white drop-shadow-xs sm:text-5xl lg:text-[58px] lg:leading-[1.08]">
              把每一杯手沖，
              <br />
              變成可重現的
              <span className="text-[#E89A52]">風味實驗</span>
            </h1>

            <p className="max-w-lg text-[15px] leading-relaxed text-[#E2D7CC] sm:text-base">
              由 Instagram 咖啡萃取科學影片延伸而成的精品手沖工具組。打開即可實測金杯萃取率、查詢產地處理法參數、完成 30 秒口味人格測驗——全部免登入即用。
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Link
                href="/calculator"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#C4661F] px-6 text-[15px] font-bold text-white shadow-lg transition hover:bg-[#A85416]"
              >
                <Calculator className="size-4" aria-hidden="true" />
                <span>即測今日萃取率</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>

              <Link
                href="/champion#brewmap-persona"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/30 bg-[#120B08]/65 px-6 text-[15px] font-bold text-white backdrop-blur-xs transition hover:border-[#E89A52] hover:bg-[#120B08]"
              >
                <Trophy className="size-4 text-[#E89A52]" aria-hidden="true" />
                <span>30 秒測口味人格</span>
              </Link>
            </div>

            {/* Subtle Brew Bar Reference Specs */}
            <dl className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 font-telemetry">
              <div>
                <dt className="text-[11px] text-[#B8A696]">金杯萃取率</dt>
                <dd className="mt-0.5 text-lg font-bold text-[#34D399]">
                  18–22%
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#B8A696]">黃金粉水比</dt>
                <dd className="mt-0.5 text-lg font-bold text-white">1:16.0</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#B8A696]">世界冠軍庫</dt>
                <dd className="mt-0.5 text-lg font-bold text-[#E89A52]">
                  {CHAMPION_RECIPES.length} 套
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Live Macau Brew Pulse Docked Directly on the Hero's Espresso Rail */}
        <div className="relative">
          <PulseBanner dark />
        </div>
      </section>

      {/* Main Content below Hero on Warm Oat-Milk Canvas (#F7F3EE) */}
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        {/* 2. Photographic Coffee Core Toolkit (Direct match to IG Reels experiments) */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-2xl font-extrabold text-[#1A110C] sm:text-3xl">
              跟著 IG 影片實測 · 核心手沖工具
            </h2>
            <p className="text-sm text-[#5C4C40]">
              免登入即開即用，精準對應每集咖啡萃取實驗主題
            </p>
          </div>

          {/* Lead Tool #1: Extraction Calculator — Dark Espresso OLED Live Showcase */}
          <Link
            href="/calculator"
            className="group grid overflow-hidden rounded-2xl border border-[#2C1E16] bg-[#160E0A] text-white transition hover:border-[#E89A52] lg:grid-cols-12"
          >
            <div className="flex flex-col justify-between space-y-4 p-6 sm:p-8 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C4661F] px-2.5 py-0.5 font-bold text-white">
                    <PlayCircle className="size-3.5" aria-hidden="true" />
                    <span>IG 影片：水溫水量實驗</span>
                  </span>
                  <span className="rounded-full border border-[#34D399]/40 bg-[#34D399]/12 px-2.5 py-0.5 font-semibold text-[#34D399]">
                    免登入即算
                  </span>
                </div>

                <h3 className="font-editorial text-2xl font-extrabold text-white transition-colors group-hover:text-[#E89A52] sm:text-3xl">
                  濃度與萃取率計算機
                </h3>

                <p className="max-w-xl text-[15px] leading-relaxed text-[#D4C6B8]">
                  輸入粉量、注水量、液重與 TDS，即時檢視這杯咖啡是否落入 SCA 18–22% 金杯理想區間；手邊無濃度計亦可切換純粉水比模式。
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E89A52]">
                <span>開啟萃取計算機</span>
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>

            {/* Live Golden Cup Calibration Visual */}
            <div className="flex flex-col justify-center border-t border-white/10 bg-[#0F0906] p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l">
              <div className="flex items-center justify-between font-telemetry text-xs text-[#B8A696]">
                <span>GOLDEN CUP CALIBRATION</span>
                <span className="text-[#34D399]">IDEAL</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 font-telemetry">
                <div>
                  <p className="text-[11px] text-[#B8A696]">EXTRACTION YIELD</p>
                  <p className="mt-1 text-3xl font-bold text-white">
                    19.32<span className="text-lg text-[#E89A52]">%</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#B8A696]">BREW RATIO</p>
                  <p className="mt-1 text-3xl font-bold text-white">1:16.0</p>
                </div>
              </div>
              <div className="mt-5 space-y-2 font-telemetry">
                <div className="flex justify-between text-[11px] text-[#B8A696]">
                  <span>14%</span>
                  <span className="font-bold text-[#34D399]">18–22% 金杯帶</span>
                  <span>26%</span>
                </div>
                <div className="relative h-3 w-full overflow-hidden rounded-full bg-white/12">
                  <div
                    className="absolute inset-y-0 bg-[#157359]"
                    style={{ left: "33.33%", width: "33.34%" }}
                  />
                  <div
                    className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#E89A52]"
                    style={{ left: "44.3%" }}
                  />
                </div>
              </div>
            </div>
          </Link>

          {/* Photographic Feature Pair: Beginner Bean Engine & Champion Brew Bar */}
          <div className="grid gap-5 md:grid-cols-2">
            {/* Beginner Card with Coffee Beans & Grind Macro Photography */}
            <Link
              href="/beginner"
              className="group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-2xl border border-[#2C1E16] bg-[#120B08] p-6 text-white sm:min-h-[340px] sm:p-7"
            >
              <Image
                src="/images/coffee-beans-macro.jpg"
                alt="精品淺中焙咖啡豆與手沖研磨咖啡粉微距特寫"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0805] via-[#0D0805]/72 to-[#0D0805]/25" />

              <div className="relative space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C4661F] px-2.5 py-0.5 font-bold text-white">
                    <PlayCircle className="size-3.5" aria-hidden="true" />
                    <span>IG 影片：悶蒸與處理法</span>
                  </span>
                  <span className="rounded-full border border-white/25 bg-[#120B08]/70 px-2.5 py-0.5 font-semibold text-[#F7F3EE]">
                    免登入即用
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Compass
                    className="size-5 text-[#E89A52]"
                    aria-hidden="true"
                  />
                  <h3 className="font-editorial text-2xl font-extrabold text-white">
                    小白沖煮指南
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-[#E2D7CC]">
                  選擇豆袋上的「產地 × 處理法 × 品種」，3 秒生成精準水溫、粉水比、研磨度與分段悶蒸手法。
                </p>

                <div className="flex items-center justify-between border-t border-white/15 pt-3 text-sm font-bold text-[#E89A52]">
                  <span className="font-telemetry text-xs text-[#D4C6B8]">
                    7 大產區 × 4 種處理法
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span>生成參數</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>

            {/* Champion Archive Card with Competition Brew Bar Photography */}
            <Link
              href="/champion"
              className="group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-2xl border border-[#2C1E16] bg-[#120B08] p-6 text-white sm:min-h-[340px] sm:p-7"
            >
              <Image
                src="/images/champion-brew-bar.jpg"
                alt="深色精品手沖吧台上的玻璃 V60 濾杯與琥珀色咖啡分享壺"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0805] via-[#0D0805]/72 to-[#0D0805]/25" />

              <div className="relative space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C4661F] px-2.5 py-0.5 font-bold text-white">
                    <PlayCircle className="size-3.5" aria-hidden="true" />
                    <span>IG 影片：冠軍手法拆解</span>
                  </span>
                  <span className="rounded-full border border-white/25 bg-[#120B08]/70 px-2.5 py-0.5 font-semibold text-[#F7F3EE]">
                    免登入即用
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Trophy
                    className="size-5 text-[#E89A52]"
                    aria-hidden="true"
                  />
                  <h3 className="font-editorial text-2xl font-extrabold text-white">
                    冠軍方案與口味人格
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-[#E2D7CC]">
                  收錄 {CHAMPION_RECIPES.length} 套世界冠軍手沖與經典曲線（含粉量等比換算）、30 秒六軸口味人格雷達與吧台 IG Story 海報。
                </p>

                <div className="flex items-center justify-between border-t border-white/15 pt-3 text-sm font-bold text-[#E89A52]">
                  <span className="font-telemetry text-xs text-[#D4C6B8]">
                    {CHAMPION_RECIPES.length} 套冠軍曲線
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span>探索冠軍庫</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* 3. Coffee Myth Lab — 9:16 Vertical Scientific Reels Showcase */}
        <CoffeeMythLab />

        {/* 4. Secondary Tools: Clean Ceramic White Ruled Ledger */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-2xl font-extrabold text-[#1A110C]">
              個人檔案、六章課程與實驗室
            </h2>
            <p className="text-sm text-[#5C4C40]">
              雲端豆單對比、系統居家教材與藍牙電子秤實驗區
            </p>
          </div>

          <div className="divide-y divide-[#E2D7CC] overflow-hidden rounded-2xl border border-[#E2D7CC] bg-white">
            {SECONDARY_TOOLS.map((tool) => {
              const Icon = tool.icon
              const isFeatured = tool.featured
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className={`group flex flex-col gap-3 px-5 py-5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-6 ${
                    isFeatured
                      ? "bg-[#FDF8F3] hover:bg-[#FAF1E8]"
                      : "hover:bg-[#F7F3EE]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isFeatured
                          ? "bg-[#C4661F] text-white shadow-xs group-hover:bg-[#A85416]"
                          : "border border-[#E2D7CC] bg-[#F7F3EE] text-[#1A110C] group-hover:border-[#1A110C] group-hover:bg-[#160E0A] group-hover:text-white"
                      }`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-telemetry text-xs font-bold ${
                            isFeatured ? "text-[#C4661F]" : "text-[#5C4C40]"
                          }`}
                        >
                          {tool.code}
                        </span>
                        <h3 className="text-base font-extrabold text-[#1A110C]">
                          {tool.title}
                        </h3>
                        <span
                          className={`rounded-md border px-2 py-0.5 font-telemetry text-[11px] font-bold ${
                            isFeatured
                              ? "border-[#C4661F]/35 bg-[#C4661F]/12 text-[#A85416]"
                              : "border-[#E2D7CC] bg-[#F7F3EE] text-[#5C4C40]"
                          }`}
                        >
                          {tool.tier}
                        </span>
                      </div>
                      <p className="max-w-2xl text-sm leading-relaxed text-[#5C4C40]">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  {isFeatured ? (
                    <span className="inline-flex min-h-10 shrink-0 items-center gap-1.5 self-end rounded-lg bg-[#C4661F] px-4 text-sm font-bold text-white transition-colors group-hover:bg-[#A85416] sm:self-center">
                      <span>開始學習</span>
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 self-end text-sm font-bold text-[#5C4C40] transition-colors group-hover:text-[#1A110C] sm:self-center">
                      <span>進入</span>
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        </section>

        {/* 4. My Lab Progress Summary */}
        <ProgressSummaryCard />
      </div>
    </div>
  )
}
