import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "方案與定價 — Free 免費手沖工具與 Pro 雲端進階版",
  description:
    "比較 BrewMap Free 與 Pro 方案：核心手沖計算機、小白指南與冠軍庫永久免費使用，升級 Pro 解鎖無限豆單、萃取曲線對比與全套六章個人手沖課。",
  alternates: { canonical: "/pricing" },
}

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
