import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, FlaskConical, Play } from "lucide-react"

import {
  COFFEE_REELS,
  IG_HANDLE,
  IG_PROFILE_URL,
  SITE_URL,
} from "@/data/reels"

const PAGE_TITLE = "咖啡迷思實驗室 — 手沖萃取科學短片與完整文字解析"
const PAGE_DESCRIPTION =
  "以萃取科學拆解最常見的手沖咖啡迷思：悶蒸時間、滾水與 85°C 水溫、細粉篩分與 SCA 金杯標準，收錄 9:16 實驗短片、FAQ 與同儕審查文獻。"

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/myths",
  },
  openGraph: {
    title: `${PAGE_TITLE} | BrewMap`,
    description: PAGE_DESCRIPTION,
    url: `${SITE_URL}/myths`,
    type: "website",
    images: [
      {
        url: "/reels/ep01.jpg",
        width: 720,
        height: 1280,
        alt: "BrewMap 咖啡迷思實驗室",
      },
    ],
  },
}

export default function MythsIndexPage() {
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${SITE_URL}/myths`,
    inLanguage: "zh-Hant",
    hasPart: COFFEE_REELS.map((episode) => ({
      "@type": "WebPage",
      name: `${episode.ep}：${episode.question}`,
      url: `${SITE_URL}/myths/${episode.id}`,
      description: episode.takeaway,
    })),
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="麵包屑導覽"
        className="flex items-center gap-2 text-xs font-medium text-[#5C4C40]"
      >
        <Link href="/" className="transition hover:text-[#C26D3A]">
          首頁
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#181411]">咖啡迷思實驗室</span>
      </nav>

      {/* Editorial Header */}
      <header className="flex flex-col gap-4 border-b border-[#E2D7CC] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 font-telemetry text-xs font-bold tracking-wider text-[#C26D3A]">
            <FlaskConical className="size-3.5" aria-hidden="true" />
            <span>COFFEE MYTH LAB · {IG_HANDLE}</span>
          </div>
          <h1 className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] text-3xl font-extrabold tracking-tight text-[#181411] sm:text-4xl'>
            咖啡迷思實驗室
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#5C4C40] sm:text-base">
            把每一集 {IG_HANDLE} 咖啡萃取科學短片整理成可檢索的文字實驗筆記。點進任一集即可觀看 9:16 實驗動畫、閱讀科學機制、常見問題 FAQ 與研究文獻。
          </p>
        </div>

        <a
          href={IG_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-lg bg-[#C26D3A] px-4 text-sm font-bold text-[#FAF7F2] transition hover:bg-[#A85416] sm:self-end"
        >
          <span>追蹤 {IG_HANDLE}</span>
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </header>

      {/* Episode Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {COFFEE_REELS.map((episode) => (
          <Link
            key={episode.id}
            href={`/myths/${episode.id}`}
            className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#C26D3A]/25 bg-[#181411] text-[#FAF7F2] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C26D3A]/85 hover:shadow-lg"
          >
            {/* Top Zone: Warm-Oat Poster */}
            <div className="isolate relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-[#FAF7F2]">
              {episode.posterSrc ? (
                <Image
                  src={episode.posterSrc}
                  alt={episode.question}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-top mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : null}

              <span className="absolute top-3 left-3 z-10 inline-flex items-center rounded-full bg-[#C26D3A] px-2.5 py-0.5 font-telemetry text-[11px] font-bold tracking-wider text-[#FAF7F2] shadow-sm">
                {episode.ep}
              </span>

              <span className="absolute top-3 right-3 z-10 inline-flex size-8 items-center justify-center rounded-full bg-[#181411]/90 text-[#FAF7F2] shadow-sm ring-1 ring-[#C26D3A]/80">
                <Play
                  className="size-3.5 fill-current text-[#C26D3A]"
                  aria-hidden="true"
                />
              </span>
            </div>

            {/* Bottom Zone: Solid #181411 Footer */}
            <div className="flex min-w-0 flex-1 flex-col gap-2 bg-[#181411] p-4">
              <p className="font-telemetry text-[11px] font-medium tracking-[0.14em] text-[#C26D3A] uppercase">
                EXTRACTION MYTH
              </p>

              <h2 className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] line-clamp-2 text-[15px] leading-snug font-semibold whitespace-normal break-words text-[#FAF7F2] transition-colors group-hover:text-[#F3C59B]'>
                {episode.question}
              </h2>

              <p className="line-clamp-2 text-xs leading-relaxed whitespace-normal break-words text-[#FAF7F2]/70">
                {episode.takeaway}
              </p>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-[#FAF7F2]/55">
                <span className="font-telemetry">{episode.publishedAt}</span>
                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#E89A52]">
                  <span>完整解析</span>
                  <ArrowRight className="size-3" aria-hidden="true" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
