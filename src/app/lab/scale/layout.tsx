import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "藍牙電子秤流速儀 Beta — 即時注水重量與節奏計時",
  description:
    "支援 Web Bluetooth 藍牙電子秤連線的即時手沖重量與流速曲線儀，並提供模擬沖煮模式與 iOS Safari 手動計時節奏模式。",
  alternates: { canonical: "/lab/scale" },
}

export default function ScaleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
