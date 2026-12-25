import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "世界冠軍手沖配方庫與 30 秒口味人格測驗",
  description:
    "收錄 14 套世界冠軍手沖與經典沖煮曲線（支援粉量等比換算）、30 秒六軸口味人格雷達圖、手沖段位徽章與個人吧台 IG Story 分享卡。",
  alternates: { canonical: "/champion" },
}

export default function ChampionLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
