import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "濃度與萃取率計算機 — SCA 金杯理想區間測算",
  description:
    "輸入咖啡粉量、注水量、液重與 TDS 濃度，即時算出萃取率（標示 SCA 18–22% 金杯理想區間）與粉水比；手邊沒有濃度計亦可切換純粉水比模式。",
  alternates: { canonical: "/calculator" },
}

export default function CalculatorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
