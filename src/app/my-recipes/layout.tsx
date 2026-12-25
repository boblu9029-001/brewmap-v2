import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "我的沖煮方案 — 個人豆單與多配方對比紀錄",
  description:
    "管理個人手沖咖啡豆單、水溫、粉水比與風味評分，透過多配方對比圖表追蹤每一支豆子的最佳萃取參數。",
  robots: { index: false, follow: false },
}

export default function MyRecipesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
