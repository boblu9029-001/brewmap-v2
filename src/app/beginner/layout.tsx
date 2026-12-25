import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "小白沖煮指南 — 產地、處理法與品種手沖參數推薦",
  description:
    "選擇豆袋上的產地、處理法與品種，3 秒生成推薦水溫、粉水比、研磨度與分段悶蒸手法，免登入即可直接照著沖煮。",
  alternates: { canonical: "/beginner" },
}

export default function BeginnerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
