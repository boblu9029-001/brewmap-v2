import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  MessageCircleQuestion,
} from "lucide-react"

import {
  COFFEE_REELS,
  getReelById,
  IG_HANDLE,
  IG_PROFILE_URL,
  SITE_URL,
} from "@/data/reels"

type PageProps = {
  params: Promise<{ id: string }>
}

export function generateStaticParams() {
  return COFFEE_REELS.map((episode) => ({ id: episode.id }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const episode = getReelById(id)

  if (!episode) {
    return {
      title: "找不到此迷思實驗",
      robots: { index: false, follow: false },
    }
  }

  const title = `${episode.ep}：${episode.question} — 咖啡迷思實驗室`
  const description = `${episode.myth} ${episode.takeaway}`
  const canonicalPath = `/myths/${episode.id}`
  const ogImage = episode.posterSrc ?? "/images/hero-pourover.jpg"

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} | BrewMap`,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      type: "article",
      locale: "zh_Hant",
      siteName: "BrewMap",
      publishedTime: `${episode.publishedAt}T00:00:00+08:00`,
      images: [
        {
          url: ogImage,
          width: 720,
          height: 1280,
          alt: `${episode.ep} ${episode.question}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | BrewMap`,
      description,
      images: [ogImage],
    },
  }
}

export default async function MythEpisodePage({ params }: PageProps) {
  const { id } = await params
  const episode = getReelById(id)

  if (!episode) {
    notFound()
  }

  const otherEpisodes = COFFEE_REELS.filter((item) => item.id !== episode.id)
  const pageUrl = `${SITE_URL}/myths/${episode.id}`
  const thumbnailUrl = `${SITE_URL}${episode.posterSrc ?? "/images/hero-pourover.jpg"}`

  const videoJsonLd = episode.videoSrc
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: `${episode.ep}：${episode.question}`,
        description: `${episode.myth} ${episode.takeaway}`,
        thumbnailUrl: [thumbnailUrl],
        uploadDate: `${episode.publishedAt}T00:00:00+08:00`,
        duration: episode.durationIso ?? "PT30S",
        contentUrl: `${SITE_URL}${episode.videoSrc}`,
        embedUrl: pageUrl,
        inLanguage: "zh-Hant",
        publisher: {
          "@type": "Organization",
          name: "BrewMap",
          url: SITE_URL,
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/brand/ig-avatar-1080.png`,
          },
        },
      }
    : null

  const faqJsonLd =
    episode.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: episode.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "首頁",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "咖啡迷思實驗室",
        item: `${SITE_URL}/myths`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${episode.ep}：${episode.question}`,
        item: pageUrl,
      },
    ],
  }

  return (
    <article className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
      {/* Structured Data JSON-LD for Google Search & AI Overviews */}
      {videoJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
        />
      ) : null}
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="麵包屑導覽"
        className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5C4C40]"
      >
        <Link href="/" className="transition hover:text-[#C26D3A]">
          首頁
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/myths" className="transition hover:text-[#C26D3A]">
          咖啡迷思實驗室
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-telemetry font-bold text-[#181411]">
          {episode.ep}
        </span>
      </nav>

      {/* Main Hero Grid: Left 9:16 Warm-Oat Video Player + Right Editorial Breakdown */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Native 9:16 HTML5 Video Player (bg-[#FAF7F2] + mix-blend-multiply) */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#E8DDD4] bg-[#FAF7F2] p-3 shadow-sm sm:p-4">
            <div className="isolate mx-auto aspect-[9/16] max-h-[70vh] w-full max-w-[calc(70vh*9/16)] overflow-hidden rounded-xl border border-[#E8DDD4] bg-[#FAF7F2]">
              {episode.videoSrc ? (
                <video
                  src={episode.videoSrc}
                  controls
                  playsInline
                  preload="metadata"
                  poster={episode.posterSrc}
                  className="h-full w-full object-contain mix-blend-multiply"
                >
                  您的瀏覽器不支援內嵌影片播放，請前往 Instagram 觀看。
                </video>
              ) : episode.posterSrc ? (
                <div className="relative h-full w-full">
                  <Image
                    src={episode.posterSrc}
                    alt={episode.question}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-contain mix-blend-multiply"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Right: Structured Editorial Summary & Actions */}
        <div className="space-y-6 lg:col-span-7">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#C26D3A] px-3 py-0.5 font-telemetry text-xs font-bold tracking-wider text-[#FAF7F2]">
                {episode.ep}
              </span>
              <span className="inline-flex items-center gap-1 font-telemetry text-xs font-semibold text-[#5C4C40]">
                <FlaskConical
                  className="size-3.5 text-[#C26D3A]"
                  aria-hidden="true"
                />
                <span>咖啡迷思實驗室 · {IG_HANDLE}</span>
              </span>
              <time
                dateTime={episode.publishedAt}
                className="font-telemetry text-xs text-[#8B7A6B]"
              >
                {episode.publishedAt}
              </time>
            </div>

            <h1 className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] text-2xl leading-tight font-extrabold tracking-tight text-[#181411] sm:text-4xl'>
              {episode.question}
            </h1>
          </header>

          {/* Block 1: Common Misconception */}
          <section className="rounded-2xl border border-[#E8DDD4] bg-white p-5">
            <h2 className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] flex items-center gap-2 text-sm font-bold tracking-wide text-[#5C4C40]'>
              <HelpCircle
                className="size-4 text-[#C26D3A]"
                aria-hidden="true"
              />
              <span>常見迷思</span>
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#181411]">
              {episode.myth}
            </p>
          </section>

          {/* Block 2: Scientific Mechanism & Actionable Takeaway */}
          <section className="space-y-4 rounded-2xl border border-[#C26D3A]/30 bg-[#FDF8F3] p-5">
            <h2 className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] flex items-center gap-2 text-sm font-bold tracking-wide text-[#A85416]'>
              <CheckCircle2
                className="size-4 text-[#157359]"
                aria-hidden="true"
              />
              <span>科學機制與實戰結論</span>
            </h2>

            <p className="text-[15px] leading-relaxed text-[#2C1810]">
              {episode.mechanism}
            </p>

            <div className="rounded-xl border border-[#C26D3A]/25 bg-white px-4 py-3.5">
              <p className="font-telemetry text-[11px] font-bold tracking-wider text-[#C26D3A] uppercase">
                PRACTICAL TAKEAWAY · 一句話結論
              </p>
              <p className="mt-1.5 text-[15px] leading-relaxed font-semibold text-[#181411]">
                {episode.takeaway}
              </p>
            </div>
          </section>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={episode.relatedHref}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#C26D3A] px-5 text-sm font-bold text-[#FAF7F2] transition hover:bg-[#A85416]"
            >
              <span>{episode.relatedLabel}</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>

            <a
              href={
                episode.status === "published" ? episode.igUrl : IG_PROFILE_URL
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#181411]/20 bg-[#181411] px-5 text-sm font-bold text-[#FAF7F2] transition hover:border-[#C26D3A] hover:bg-[#2A1D17]"
            >
              <span>前往 Instagram 觀看 ({IG_HANDLE})</span>
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Block 3: Structured FAQ Section (Matches FAQPage JSON-LD) */}
      {episode.faqs.length > 0 ? (
        <section
          aria-labelledby="myth-faq-heading"
          className="space-y-4 rounded-2xl border border-[#E8DDD4] bg-white p-5 sm:p-7"
        >
          <div className="flex items-center gap-2">
            <MessageCircleQuestion
              className="size-5 text-[#C26D3A]"
              aria-hidden="true"
            />
            <h2
              id="myth-faq-heading"
              className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] text-xl font-extrabold text-[#181411]'
            >
              常見問題 FAQ
            </h2>
          </div>

          <dl className="divide-y divide-[#E8DDD4]">
            {episode.faqs.map((faq) => (
              <div key={faq.question} className="py-4 first:pt-2 last:pb-0">
                <dt className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] text-base font-bold text-[#181411]'>
                  {faq.question}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-[#5C4C40]">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {/* Block 4: Peer-Reviewed References */}
      {episode.references && episode.references.length > 0 ? (
        <section
          aria-labelledby="myth-ref-heading"
          className="rounded-2xl border border-[#E8DDD4] bg-[#FAF7F2] px-5 py-4 sm:px-6"
        >
          <h2
            id="myth-ref-heading"
            className="flex items-center gap-2 font-telemetry text-xs font-bold tracking-wider text-[#5C4C40]"
          >
            <BookMarked className="size-4 text-[#C26D3A]" aria-hidden="true" />
            <span>參考文獻 · REFERENCES</span>
          </h2>
          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#5C4C40] sm:text-sm">
            {episode.references.map((citation) => (
              <li key={citation} className="font-telemetry break-words">
                • {citation}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Internal Links to Other Episodes */}
      <section className="space-y-4 border-t border-[#E2D7CC] pt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] text-xl font-extrabold text-[#181411]'>
            繼續閱讀其他迷思實驗
          </h2>
          <Link
            href="/myths"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#C26D3A] transition hover:text-[#A85416]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>返回全部迷思實驗</span>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {otherEpisodes.map((other) => (
            <Link
              key={other.id}
              href={`/myths/${other.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#E2D7CC] bg-white p-4 transition hover:border-[#C26D3A] hover:shadow-sm"
            >
              <div className="space-y-2">
                <span className="inline-flex items-center rounded-full bg-[#C26D3A] px-2.5 py-0.5 font-telemetry text-[11px] font-bold tracking-wider text-[#FAF7F2]">
                  {other.ep}
                </span>
                <h3 className='font-["Noto_Sans_TC","PingFang_TC",sans-serif] line-clamp-2 text-base font-bold text-[#181411] transition-colors group-hover:text-[#C26D3A]'>
                  {other.question}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-[#5C4C40]">
                  {other.takeaway}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#C26D3A]">
                <span>閱讀解析</span>
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  )
}
