"use client"

import { useState, type FormEvent } from "react"
import { Check, Copy, KeyRound, Plus, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type UnlockCodeRow = {
  id: string
  code: string
  note: string | null
  maxUses: number
  usedCount: number
  isActive: boolean
  createdAt: string
  usedAt: string | null
  usedByEmail: string | null
}

export default function AdminPage() {
  const [secret, setSecret] = useState("")
  const [authenticated, setAuthenticated] = useState(false)
  const [codes, setCodes] = useState<UnlockCodeRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [count, setCount] = useState("1")
  const [maxUses, setMaxUses] = useState("1")
  const [note, setNote] = useState("HK$19.9 個人轉帳解鎖碼")
  const [customCode, setCustomCode] = useState("")
  const [creating, setCreating] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  async function loadCodes(adminSecret: string) {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/admin/unlock-codes", {
        headers: { "x-admin-secret": adminSecret },
        cache: "no-store",
      })
      const data = (await res.json()) as {
        codes?: UnlockCodeRow[]
        error?: string
      }
      if (!res.ok) {
        setError(data.error ?? "密鑰錯誤")
        setAuthenticated(false)
        return
      }
      setCodes(data.codes ?? [])
      setAuthenticated(true)
    } catch {
      setError("連線失敗")
    } finally {
      setLoading(false)
    }
  }

  function handleLogin(e: FormEvent) {
    e.preventDefault()
    void loadCodes(secret.trim())
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setCreating(true)
    setError(null)
    try {
      const res = await fetch("/api/admin/unlock-codes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-secret": secret.trim(),
        },
        body: JSON.stringify({
          count: Number.parseInt(count, 10) || 1,
          maxUses: Number.parseInt(maxUses, 10) || 1,
          note: note.trim(),
          customCode: customCode.trim() || undefined,
        }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setError(data.error ?? "生成失敗")
        return
      }
      setCustomCode("")
      await loadCodes(secret.trim())
    } finally {
      setCreating(false)
    }
  }

  async function toggleActive(row: UnlockCodeRow) {
    const res = await fetch("/api/admin/unlock-codes", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-secret": secret.trim(),
      },
      body: JSON.stringify({ id: row.id, isActive: !row.isActive }),
    })
    if (res.ok) {
      await loadCodes(secret.trim())
    }
  }

  async function copyCode(row: UnlockCodeRow) {
    try {
      await navigator.clipboard.writeText(row.code)
      setCopiedId(row.id)
      window.setTimeout(() => setCopiedId(null), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="space-y-1.5 border-b-2 border-[#160E0A] pb-5">
        <div className="inline-flex items-center gap-1.5 rounded bg-[#160E0A] px-2.5 py-1 font-telemetry text-xs font-bold text-white">
          <ShieldCheck className="size-3.5 text-[#C4661F]" aria-hidden="true" />
          <span>LAB #0 ADMIN</span>
        </div>
        <h1 className="pt-1 font-editorial text-3xl font-extrabold text-[#160E0A]">
          課程解鎖碼管理後台
        </h1>
        <p className="text-sm text-[#5C4C40]">
          為 MPay / FPS / 個人轉帳學員（HK$19.9 推廣價）即時生成及管理《個人手沖課》解鎖碼。
        </p>
      </div>

      {!authenticated ? (
        <form
          onSubmit={handleLogin}
          className="max-w-md space-y-4 rounded-lg border border-[#160E0A] bg-[#F7F3EE] p-6"
        >
          <label className="block space-y-1.5 text-sm font-bold text-[#160E0A]">
            <span>管理員密鑰（ADMIN_SECRET）</span>
            <Input
              type="password"
              required
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="預設開發密鑰：lab0-admin-secret"
            />
          </label>
          {error ? (
            <p className="text-sm font-semibold text-[#BE123C]">{error}</p>
          ) : null}
          <Button type="submit" disabled={loading}>
            <KeyRound className="size-4" aria-hidden="true" />
            <span>{loading ? "驗證中…" : "進入管理後台"}</span>
          </Button>
        </form>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={handleCreate}
            className="space-y-4 rounded-lg border border-[#160E0A] bg-[#F7F3EE] p-5"
          >
            <h2 className="text-base font-extrabold text-[#160E0A]">
              生成新解鎖碼
            </h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <label className="space-y-1 text-xs font-bold text-[#160E0A]">
                <span>生成組數（1–20）</span>
                <Input
                  type="number"
                  min="1"
                  max="20"
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  className="font-telemetry"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-[#160E0A]">
                <span>每組可用次數</span>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  className="font-telemetry"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-[#160E0A] sm:col-span-2">
                <span>自訂解鎖碼（選填）</span>
                <Input
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  placeholder="例如 IG-PROMO-2026"
                  className="font-telemetry uppercase"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-[#160E0A] sm:col-span-4">
                <span>備註</span>
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="HK$19.9 個人轉帳解鎖碼"
                />
              </label>
            </div>
            {error ? (
              <p className="text-sm font-semibold text-[#BE123C]">{error}</p>
            ) : null}
            <Button type="submit" variant="accent" disabled={creating}>
              <Plus className="size-4" aria-hidden="true" />
              <span>{creating ? "生成中…" : "立即生成解鎖碼"}</span>
            </Button>
          </form>

          <section className="space-y-3">
            <h2 className="text-base font-extrabold text-[#160E0A]">
              已建立解鎖碼（共 {codes.length} 組）
            </h2>
            {codes.length === 0 ? (
              <p className="rounded-md border border-dashed border-[#D4C6B8] bg-[#F7F3EE] p-6 text-center text-sm text-[#5C4C40]">
                尚未生成任何解鎖碼
              </p>
            ) : (
              <div className="divide-y divide-[#E2D7CC] overflow-hidden rounded-lg border border-[#E2D7CC] bg-white">
                {codes.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <code className="rounded bg-[#160E0A] px-2.5 py-0.5 font-telemetry text-sm font-bold text-white">
                          {row.code}
                        </code>
                        <span
                          className={`rounded px-2 py-0.5 font-telemetry text-[11px] font-bold ${
                            row.isActive && row.usedCount < row.maxUses
                              ? "bg-[#157359]/12 text-[#157359]"
                              : "bg-[#F7F3EE] text-[#5C4C40]"
                          }`}
                        >
                          {row.usedCount}/{row.maxUses} USED
                        </span>
                        {!row.isActive ? (
                          <span className="rounded bg-[#BE123C]/10 px-2 py-0.5 text-[11px] font-bold text-[#BE123C]">
                            已停用
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[#5C4C40]">
                        {row.note || "無備註"}
                        {row.usedByEmail ? ` · 兌換者：${row.usedByEmail}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void copyCode(row)}
                      >
                        {copiedId === row.id ? (
                          <>
                            <Check
                              className="size-3.5 text-[#157359]"
                              aria-hidden="true"
                            />
                            <span>已複製</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" aria-hidden="true" />
                            <span>複製</span>
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => void toggleActive(row)}
                      >
                        {row.isActive ? "停用" : "啟用"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
