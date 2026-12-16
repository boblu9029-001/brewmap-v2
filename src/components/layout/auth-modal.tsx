"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Cloud, X } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function AuthModal() {
  const {
    authModalOpen,
    authModalTab,
    authModalPrompt,
    closeAuthModal,
    completeAuthSuccess,
  } = useAuth()

  const [tab, setTab] = useState<"login" | "register">(authModalTab)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [barName, setBarName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setTab(authModalTab)
    setError(null)
  }, [authModalTab, authModalOpen])

  useEffect(() => {
    if (!authModalOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [authModalOpen, closeAuthModal])

  if (!authModalOpen) return null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const endpoint =
        tab === "login" ? "/api/auth/login" : "/api/auth/register"
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          tab === "login"
            ? { email, password }
            : { email, password, barName: barName.trim() || undefined },
        ),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setError(data.error ?? "操作失敗，請重試")
        return
      }
      setEmail("")
      setPassword("")
      setBarName("")
      completeAuthSuccess()
    } catch {
      setError("連線異常，請稍後再試")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120B08]/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={closeAuthModal}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-[#E2D7CC] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#120B08] px-6 py-5 text-white">
          <button
            type="button"
            onClick={closeAuthModal}
            className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-lg text-[#B8A696] transition hover:bg-white/10 hover:text-white"
            aria-label="關閉登入視窗"
          >
            <X className="size-5" />
          </button>

          <div className="pr-10">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
              <Cloud className="size-3.5" aria-hidden="true" />
              <span>雲端實驗室同步</span>
            </div>
            <h2
              id="auth-modal-title"
              className="mt-1 font-editorial text-2xl font-extrabold text-white"
            >
              {tab === "login" ? "登入 BrewMap" : "建立零號實驗室帳號"}
            </h2>
          </div>
        </div>

        <div className="p-6">
          <p className="mb-4 text-sm leading-relaxed text-[#5C4C40]">
            {authModalPrompt ??
              "登入後自動將本機的手沖段位、徽章、口味人格與吧台名雙向同步至雲端。"}
          </p>

          <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-[#E2D7CC] bg-[#F7F3EE] p-1">
            <button
              type="button"
              onClick={() => {
                setTab("login")
                setError(null)
              }}
              className={`min-h-10 rounded-md text-sm font-semibold transition ${
                tab === "login"
                  ? "bg-[#1A110C] text-white"
                  : "text-[#5C4C40] hover:text-[#1A110C]"
              }`}
            >
              登入
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register")
                setError(null)
              }}
              className={`min-h-10 rounded-md text-sm font-semibold transition ${
                tab === "register"
                  ? "bg-[#1A110C] text-white"
                  : "text-[#5C4C40] hover:text-[#1A110C]"
              }`}
            >
              免費註冊
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-semibold text-[#1A110C]">
              <span>Email</span>
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>

            <label className="block space-y-1.5 text-sm font-semibold text-[#1A110C]">
              <span>密碼</span>
              <Input
                type="password"
                required
                minLength={6}
                autoComplete={
                  tab === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="至少 6 位字元"
              />
            </label>

            {tab === "register" ? (
              <label className="block space-y-1.5 text-sm font-semibold text-[#1A110C]">
                <span>自家吧台名稱（可選）</span>
                <Input
                  type="text"
                  maxLength={32}
                  value={barName}
                  onChange={(e) => setBarName(e.target.value)}
                  placeholder="例如：深夜零號手沖角"
                />
              </label>
            ) : null}

            {error ? (
              <p
                role="alert"
                className="rounded-lg border border-[#BE123C]/30 bg-[#BE123C]/8 px-3.5 py-2.5 text-sm font-medium text-[#BE123C]"
              >
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="accent"
              disabled={submitting}
              className="w-full"
              size="lg"
            >
              {submitting
                ? "處理中…"
                : tab === "login"
                  ? "登入並同步進度"
                  : "免費註冊並開始記錄"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
