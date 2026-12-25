import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, Bluetooth, FlaskConical, Trophy } from "lucide-react"

export const metadata: Metadata = {
  title: "實驗室進階區 — 沖煮排行榜與藍牙電子秤流速儀",
  description:
    "BrewMap 進階手沖實驗模組：查看自願公開制本週沖煮排行榜，或連接藍牙電子秤即時追蹤手沖重量與注水流速曲線。",
  alternates: { canonical: "/lab" },
}

export default function LabPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="space-y-1.5 border-b-2 border-[#160E0A] pb-5">
        <div className="inline-flex items-center gap-1.5 rounded bg-[#160E0A] px-2.5 py-1 font-telemetry text-xs font-bold text-white">
          <FlaskConical className="size-3.5 text-[#C4661F]" aria-hidden="true" />
          <span>LAB #0 EXPERIMENTAL</span>
        </div>
        <h1 className="pt-1 font-editorial text-3xl font-extrabold text-[#160E0A] sm:text-4xl">
          零號實驗室 · 進階區
        </h1>
        <p className="max-w-2xl text-[15px] text-[#5C4C40]">
          BrewMap 進階實驗模組：自願公開制本週沖煮排行榜，以及直連藍牙電子秤的即時重量與流速儀。
        </p>
      </div>

      <div className="grid divide-y divide-[#160E0A]/15 overflow-hidden rounded-lg border-[1.5px] border-[#160E0A] bg-white md:grid-cols-2 md:divide-x md:divide-y-0">
        <Link
          href="/lab/leaderboard"
          className="group flex flex-col justify-between p-6 transition-colors hover:bg-[#F7F3EE] sm:p-8"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-md bg-[#160E0A] text-[#C4661F]">
                <Trophy className="size-5" aria-hidden="true" />
              </span>
              <span className="rounded border border-[#157359]/35 bg-[#157359]/10 px-2.5 py-0.5 font-telemetry text-xs font-bold text-[#157359]">
                OPT-IN
              </span>
            </div>
            <h2 className="font-editorial text-2xl font-extrabold text-[#160E0A]">
              手沖排行榜
            </h2>
            <p className="text-sm leading-relaxed text-[#5C4C40]">
              尊重隱私，預設不公開。開啟「自願參與排行」後，以你的自家吧台名稱參與本週澳門時區手沖天數、連續天數與段位排行。
            </p>
          </div>
          <div className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-[#160E0A] group-hover:text-[#C4661F]">
            <span>前往排行榜</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </div>
        </Link>

        <Link
          href="/lab/scale"
          className="group flex flex-col justify-between p-6 transition-colors hover:bg-[#F7F3EE] sm:p-8"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-md bg-[#160E0A] text-[#34D399]">
                <Bluetooth className="size-5" aria-hidden="true" />
              </span>
              <span className="rounded bg-[#C4661F] px-2.5 py-0.5 font-telemetry text-xs font-bold text-white">
                BLE BETA
              </span>
            </div>
            <h2 className="font-editorial text-2xl font-extrabold text-[#160E0A]">
              藍牙電子秤流速儀
            </h2>
            <p className="text-sm leading-relaxed text-[#5C4C40]">
              即時監控重量（g）、流速（g/s）與注水曲線圖。內建 Demo 模擬沖煮模式，並自動為 iOS Safari 提供手動計時＋三段注水節奏方案。
            </p>
          </div>
          <div className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-[#160E0A] group-hover:text-[#C4661F]">
            <span>開啟藍牙秤儀表</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </div>
        </Link>
      </div>
    </div>
  )
}
