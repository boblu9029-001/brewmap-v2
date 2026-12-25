import type { Metadata, Viewport } from "next"

import { AuthModal } from "@/components/layout/auth-modal"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { AuthProvider } from "@/components/providers/auth-provider"

import "./globals.css"

const SITE_TITLE =
  "BrewMap — 零號實驗室 Lab #0 | 把每一杯手沖，變成可重現的風味實驗"
const SITE_DESCRIPTION =
  "零號實驗室 Lab #0 × BrewMap：精品手沖咖啡萃取率計算機、小白沖煮指南、14 套世界冠軍配方庫、30 秒口味人格測驗、六章個人手沖課與藍牙電子秤流速儀。"

export const metadata: Metadata = {
  metadataBase: new URL("https://brewmaplab.com"),
  title: {
    default: SITE_TITLE,
    template: "%s | BrewMap",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "https://brewmaplab.com",
    siteName: "BrewMap — 零號實驗室 Lab #0",
    locale: "zh_Hant",
    type: "website",
    images: [
      {
        url: "/images/hero-pourover.jpg",
        width: 1200,
        height: 675,
        alt: "BrewMap — 零號實驗室 Lab #0 精品手沖萃取實驗",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/hero-pourover.jpg"],
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#120B08",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-Hant">
      <body className="flex min-h-screen flex-col bg-[#F7F3EE] text-[#1A110C] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-md focus:bg-[#C4661F] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
        >
          跳至主要內容
        </a>
        <AuthProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  )
}
