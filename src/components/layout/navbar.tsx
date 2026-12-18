"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import {
  Award,
  CheckCircle2,
  Crown,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { BADGE_RECOMPUTE_EVENT } from "@/lib/coffee/badges"
import { BREW_DAY_EVENT } from "@/lib/coffee/brew-log-storage"
import {
  evaluateCurrentRank,
  getRankDef,
  getRpgProgress,
} from "@/lib/coffee/rpg-ranks"

const DESKTOP_NAV = [
  { href: "/", label: "總覽" },
  { href: "/calculator", label: "萃取計算機" },
  { href: "/beginner", label: "小白沖煮" },
  { href: "/champion", label: "冠軍庫" },
  { href: "/course", label: "手沖課" },
  { href: "/lab", label: "實驗室" },
  { href: "/pricing", label: "Pro" },
]

const MOBILE_CORE_NAV = [
  { href: "/", label: "精品手沖首頁" },
  { href: "/calculator", label: "濃度與萃取計算機" },
  { href: "/beginner", label: "小白沖煮指南" },
  { href: "/champion", label: "冠軍方案與口味人格" },
]

const MOBILE_MORE_NAV = [
  { href: "/my-recipes", label: "我的沖煮方案" },
  { href: "/course", label: "個人手沖課（六章）" },
  { href: "/lab", label: "實驗室進階區" },
  { href: "/pricing", label: "Pro 方案與定價" },
]

export function Navbar() {
  const pathname = usePathname()
  const { user, syncStatus, openAuthModal, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [rankName, setRankName] = useState<string | null>(null)

  useEffect(() => {
    const readRank = () => {
      const rankId = evaluateCurrentRank(getRpgProgress())
      setRankName(rankId ? getRankDef(rankId)?.name ?? null : null)
    }
    readRank()
    window.addEventListener(BREW_DAY_EVENT, readRank)
    window.addEventListener(BADGE_RECOMPUTE_EVENT, readRank)
    window.addEventListener("brewmap:progress-synced", readRank)
    return () => {
      window.removeEventListener(BREW_DAY_EVENT, readRank)
      window.removeEventListener(BADGE_RECOMPUTE_EVENT, readRank)
      window.removeEventListener("brewmap:progress-synced", readRank)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#120B08]/95 text-[#F7F3EE] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Specialty Coffee Bar Brand Crest */}
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-lg pr-1"
        >
          <span className="relative flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#C26D3A]/40 bg-[#181411]">
            <Image
              src="/brand/logo-dark.svg"
              alt=""
              width={28}
              height={28}
              loading="eager"
              className="size-7"
              aria-hidden="true"
            />
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-editorial text-[17px] font-extrabold tracking-tight text-white">
                BrewMap
              </span>
              <span className="rounded bg-[#E89A52]/18 px-1.5 py-0.5 font-telemetry text-[10px] font-bold text-[#E89A52]">
                LAB #0
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#B8A696]">
              零號咖啡萃取實驗室
            </p>
          </div>
        </Link>

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="主導航"
        >
          {DESKTOP_NAV.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#C4661F] text-white"
                    : "text-[#D4C6B8] hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          {rankName ? (
            <Link
              href="/champion#brewmap-rpg"
              className="hidden min-h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 text-xs font-semibold text-[#F7F3EE] transition hover:border-[#E89A52]/60 sm:inline-flex"
              title="查看手沖段位與徽章"
            >
              <Award className="size-3.5 text-[#E89A52]" aria-hidden="true" />
              <span>{rankName}</span>
            </Link>
          ) : null}

          {user ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/my-recipes"
                aria-current={isActive("/my-recipes") ? "page" : undefined}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 text-xs font-semibold text-white transition hover:border-[#E89A52]"
              >
                {user.plan === "PRO" ? (
                  <Crown
                    className="size-3.5 text-[#E89A52]"
                    aria-hidden="true"
                  />
                ) : (
                  <User
                    className="size-3.5 text-[#D4C6B8]"
                    aria-hidden="true"
                  />
                )}
                <span className="max-w-[110px] truncate">
                  {user.barName || user.email.split("@")[0]}
                </span>
                {user.plan === "PRO" ? (
                  <span className="rounded bg-[#C4661F] px-1.5 py-0.5 font-telemetry text-[10px] font-bold text-white">
                    PRO
                  </span>
                ) : null}
                {syncStatus === "synced" ? (
                  <CheckCircle2
                    className="size-3.5 text-[#34D399]"
                    aria-label="已雲端同步"
                  />
                ) : null}
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="登出帳號"
                title="登出帳號"
                className="inline-flex size-10 items-center justify-center rounded-lg text-[#D4C6B8] transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal({ tab: "login" })}
              className="hidden min-h-10 items-center rounded-lg border border-[#E89A52]/50 bg-[#E89A52]/12 px-3.5 text-xs font-bold text-[#F7F3EE] transition hover:bg-[#C4661F] hover:text-white sm:inline-flex"
            >
              登入／同步
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "關閉導覽選單" : "開啟導覽選單"}
            className="inline-flex size-11 items-center justify-center rounded-lg border border-white/15 bg-white/8 text-white transition hover:border-[#E89A52] lg:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-t border-white/10 bg-[#120B08] px-4 py-4 shadow-2xl lg:hidden"
        >
          <div className="space-y-4">
            <div>
              <p className="px-3 pb-1.5 font-telemetry text-[11px] font-bold text-[#E89A52]">
                核心手沖工具 · 免登入
              </p>
              <div className="flex flex-col gap-1">
                {MOBILE_CORE_NAV.map((item) => {
                  const active = isActive(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`flex min-h-11 items-center rounded-lg px-3 text-[15px] font-semibold ${
                        active
                          ? "bg-[#C4661F] text-white"
                          : "text-[#F7F3EE] hover:bg-white/10"
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>

            <div className="border-t border-white/10 pt-3">
              <p className="px-3 pb-1.5 font-telemetry text-[11px] font-bold text-[#B8A696]">
                個人豆單、課程與實驗室
              </p>
              <div className="flex flex-col gap-1">
                {MOBILE_MORE_NAV.map((item) => {
                  const active = isActive(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`flex min-h-11 items-center rounded-lg px-3 text-[15px] font-semibold ${
                        active
                          ? "bg-[#C4661F] text-white"
                          : "text-[#D4C6B8] hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              {rankName ? (
                <Link
                  href="/champion#brewmap-rpg"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3.5 text-xs font-semibold text-white"
                >
                  <Award className="size-3.5 text-[#E89A52]" />
                  <span>{rankName}</span>
                </Link>
              ) : (
                <span className="text-xs font-medium text-[#B8A696]">
                  核心工具免登入即開即用
                </span>
              )}

              {user ? (
                <Button
                  type="button"
                  variant="accent"
                  onClick={() => {
                    setMenuOpen(false)
                    void logout()
                  }}
                >
                  <LogOut className="size-4" />
                  <span>登出</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="accent"
                  onClick={() => {
                    setMenuOpen(false)
                    openAuthModal({ tab: "login" })
                  }}
                >
                  登入／同步進度
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
