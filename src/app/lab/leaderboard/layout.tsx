import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "手沖排行榜 — 自願公開制沖煮紀錄榜單",
  description:
    "BrewMap 自願公開制手沖咖啡排行榜，檢視社群玩家的累計沖煮紀錄與段位進度。",
  alternates: { canonical: "/lab/leaderboard" },
}

export default function LeaderboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
