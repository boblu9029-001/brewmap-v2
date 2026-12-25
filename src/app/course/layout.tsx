import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "個人手沖課（六章）— 居家手沖咖啡系統實作教材",
  description:
    "六章居家手沖咖啡系統手冊：從感官三軸、處理法、烘焙杯型、水質器具到單變數實作與課頁參數筆記，建立可重現的個人手沖邏輯。",
  alternates: { canonical: "/course" },
}

export default function CourseLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
