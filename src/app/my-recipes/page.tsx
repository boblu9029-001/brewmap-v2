"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import {
  BarChart3,
  Crown,
  Edit3,
  NotebookPen,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { UserRecipe } from "@/lib/coffee/types"

type FormState = {
  method: string
  beanName: string
  doseG: string
  waterMl: string
  temperatureC: string
  grind: string
  brewTime: string
  technique: string
  flavorNotes: string
  rating: string
}

const EMPTY_FORM: FormState = {
  method: "手沖",
  beanName: "",
  doseG: "15",
  waterMl: "240",
  temperatureC: "92",
  grind: "中細",
  brewTime: "2:30",
  technique: "",
  flavorNotes: "",
  rating: "8",
}

export default function MyRecipesPage() {
  const { user, loading, openAuthModal } = useAuth()
  const [recipes, setRecipes] = useState<UserRecipe[]>([])
  const [limit, setLimit] = useState<number | null>(5)
  const [fetching, setFetching] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadRecipes = useCallback(async () => {
    if (!user) {
      setRecipes([])
      return
    }
    setFetching(true)
    try {
      const res = await fetch("/api/recipes", { cache: "no-store" })
      if (!res.ok) return
      const data = (await res.json()) as {
        recipes: UserRecipe[]
        limit: number | null
      }
      setRecipes(data.recipes)
      setLimit(data.limit)
    } finally {
      setFetching(false)
    }
  }, [user])

  useEffect(() => {
    void loadRecipes()
  }, [loadRecipes])

  function openNewForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError(null)
    setFormOpen(true)
  }

  function openEditForm(recipe: UserRecipe) {
    setEditingId(recipe.id)
    setForm({
      method: recipe.method,
      beanName: recipe.beanName,
      doseG: String(recipe.doseG),
      waterMl: String(recipe.waterMl),
      temperatureC:
        recipe.temperatureC != null ? String(recipe.temperatureC) : "",
      grind: recipe.grind ?? "",
      brewTime: recipe.brewTime ?? "",
      technique: recipe.technique ?? "",
      flavorNotes: recipe.flavorNotes ?? "",
      rating: recipe.rating != null ? String(recipe.rating) : "",
    })
    setError(null)
    setFormOpen(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const doseG = Number.parseFloat(form.doseG)
      const waterMl = Number.parseFloat(form.waterMl)
      const temperatureC = form.temperatureC
        ? Number.parseFloat(form.temperatureC)
        : null
      const rating = form.rating ? Number.parseInt(form.rating, 10) : null

      const payload = {
        method: form.method.trim() || "手沖",
        beanName: form.beanName.trim(),
        doseG,
        waterMl,
        temperatureC: Number.isFinite(temperatureC) ? temperatureC : null,
        grind: form.grind.trim() || null,
        brewTime: form.brewTime.trim() || null,
        technique: form.technique.trim() || null,
        flavorNotes: form.flavorNotes.trim() || null,
        rating: Number.isFinite(rating) ? rating : null,
      }

      const url = editingId ? `/api/recipes/${editingId}` : "/api/recipes"
      const method = editingId ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setError(data.error ?? "儲存配方失敗")
        return
      }

      setFormOpen(false)
      setEditingId(null)
      setForm(EMPTY_FORM)
      await loadRecipes()
    } catch {
      setError("連線異常，請重試")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/recipes/${id}`, { method: "DELETE" })
    if (res.ok) {
      setRecipes((prev) => prev.filter((r) => r.id !== id))
    }
  }

  const chartData = useMemo(() => {
    return [...recipes]
      .slice(0, 8)
      .reverse()
      .map((r) => ({
        name:
          r.beanName.length > 10 ? `${r.beanName.slice(0, 10)}…` : r.beanName,
        粉水比: Number(r.ratio.toFixed(1)),
        評分: r.rating ?? 0,
        水溫縮放: r.temperatureC ? Number((r.temperatureC / 10).toFixed(1)) : 0,
      }))
  }, [recipes])

  if (!loading && !user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="rounded-lg border-2 border-[#160E0A] bg-[#F7F3EE] p-8 text-center sm:p-10">
          <div className="mx-auto flex size-12 items-center justify-center rounded-md bg-[#160E0A] text-[#C4661F]">
            <NotebookPen className="size-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-editorial text-2xl font-extrabold text-[#160E0A] sm:text-3xl">
            我的雲端沖煮方案庫
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5C4C40]">
            登入後即可建立個人豆單與沖煮參數、使用多配方對比圖表，並自動跨裝置同步你的段位、徽章與口味人格。
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              variant="accent"
              onClick={() =>
                openAuthModal({
                  tab: "login",
                  prompt: "登入後即可管理雲端沖煮配方並同步本機進度。",
                })
              }
            >
              立即登入
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() =>
                openAuthModal({
                  tab: "register",
                  prompt: "免費註冊即享 5 條雲端配方與本機段位自動備份。",
                })
              }
            >
              免費建立帳號
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#160E0A] pb-5">
        <div className="space-y-1.5">
          <p className="font-telemetry text-xs font-bold text-[#C4661F]">
            CLOUD SYNC · {recipes.length}
            {limit ? ` / ${limit} (FREE)` : " (PRO UNLIMITED)"}
          </p>
          <h1 className="font-editorial text-3xl font-extrabold text-[#160E0A]">
            我的沖煮方案
          </h1>
          <p className="text-sm text-[#5C4C40]">
            建立個人可重現豆單，追蹤每次水溫、研磨度與比例調整的風味評分。
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {user?.plan !== "PRO" ? (
            <Link
              href="/pricing"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[#160E0A] bg-white px-4 text-xs font-bold text-[#160E0A] transition hover:bg-[#160E0A] hover:text-white"
            >
              <Crown className="size-3.5 text-[#C4661F]" aria-hidden="true" />
              <span>升級 Pro 無限儲存</span>
            </Link>
          ) : null}
          <Button type="button" variant="accent" onClick={openNewForm}>
            <Plus className="size-4" aria-hidden="true" />
            <span>新增配方</span>
          </Button>
        </div>
      </div>

      {formOpen ? (
        <section className="rounded-lg border-[1.5px] border-[#160E0A] bg-[#F7F3EE] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-editorial text-xl font-extrabold text-[#160E0A]">
              {editingId ? "編輯沖煮配方" : "新增手沖配方"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="inline-flex size-10 items-center justify-center rounded-md text-[#5C4C40] hover:bg-white hover:text-[#160E0A]"
              aria-label="關閉表單"
            >
              <X className="size-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1 text-xs font-bold text-[#160E0A] sm:col-span-2">
                <span>豆名 / 產區 *</span>
                <Input
                  required
                  value={form.beanName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, beanName: e.target.value }))
                  }
                  placeholder="例如：耶加雪菲 水洗 G1"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A]">
                <span>沖煮器具 / 方式 *</span>
                <Input
                  required
                  value={form.method}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, method: e.target.value }))
                  }
                  placeholder="手沖 / V60 / 愛樂壓"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A]">
                <span>滿意評分（1–10）</span>
                <Input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="10"
                  value={form.rating}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, rating: e.target.value }))
                  }
                  className="font-telemetry"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A]">
                <span>粉量（g）*</span>
                <Input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  required
                  value={form.doseG}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, doseG: e.target.value }))
                  }
                  className="font-telemetry"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A]">
                <span>注水量（ml）*</span>
                <Input
                  type="number"
                  inputMode="decimal"
                  step="1"
                  required
                  value={form.waterMl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, waterMl: e.target.value }))
                  }
                  className="font-telemetry"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A]">
                <span>水溫（°C）</span>
                <Input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  value={form.temperatureC}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, temperatureC: e.target.value }))
                  }
                  className="font-telemetry"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A]">
                <span>總時間</span>
                <Input
                  value={form.brewTime}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, brewTime: e.target.value }))
                  }
                  placeholder="2:30"
                  className="font-telemetry"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A] sm:col-span-2">
                <span>研磨度</span>
                <Input
                  value={form.grind}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, grind: e.target.value }))
                  }
                  placeholder="例如：C40 23 格 / 中細"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A] sm:col-span-2">
                <span>風味筆記</span>
                <Input
                  value={form.flavorNotes}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, flavorNotes: e.target.value }))
                  }
                  placeholder="例如：茉莉花香、柑橘甜、茶感乾淨"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-[#160E0A] sm:col-span-2 lg:col-span-4">
                <span>注水手法 / 筆記</span>
                <textarea
                  rows={2}
                  value={form.technique}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, technique: e.target.value }))
                  }
                  placeholder="悶蒸 30g 40 秒，分三段螺旋注水…"
                  className="flex w-full rounded-md border border-[#D4C6B8] bg-white px-3.5 py-2 text-base text-[#160E0A] outline-none focus-visible:border-[#160E0A] focus-visible:ring-2 focus-visible:ring-[#C4661F]/30"
                />
              </label>
            </div>

            {error ? (
              <p className="rounded-md border border-[#B45309]/30 bg-[#B45309]/8 px-3.5 py-2 text-sm text-[#B45309]">
                {error}
              </p>
            ) : null}

            <div className="flex gap-2">
              <Button type="submit" variant="accent" disabled={submitting}>
                {submitting ? "儲存中…" : editingId ? "更新配方" : "建立配方"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                取消
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      {chartData.length >= 2 ? (
        <section className="rounded-lg border border-[#E2D7CC] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="size-4 text-[#C4661F]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold text-[#160E0A]">
                多配方參數與評分對比
              </h2>
              <p className="text-xs text-[#5C4C40]">
                一眼比較各豆單的粉水比（1:X）、水溫（÷10）與評分（1–10）
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2D7CC" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#5C4C40" }}
                />
                <YAxis tick={{ fontSize: 11, fill: "#5C4C40" }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="粉水比" fill="#160E0A" radius={[3, 3, 0, 0]} />
                <Bar dataKey="評分" fill="#C4661F" radius={[3, 3, 0, 0]} />
                <Bar
                  dataKey="水溫縮放"
                  name="水溫 (°C ÷ 10)"
                  fill="#157359"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      ) : null}

      {fetching ? (
        <p className="text-sm text-[#5C4C40]">讀取雲端配方中…</p>
      ) : recipes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D4C6B8] bg-[#F7F3EE] p-10 text-center">
          <p className="text-sm font-bold text-[#160E0A]">
            你尚未儲存任何個人配方
          </p>
          <p className="mt-1 text-xs text-[#5C4C40]">
            可點擊右上角「新增配方」，或前往「小白沖煮指南」／「冠軍庫」一鍵匯入。
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button size="sm" variant="accent" onClick={openNewForm}>
              新增第一條配方
            </Button>
            <Link
              href="/champion"
              className="inline-flex min-h-10 items-center rounded-md border border-[#160E0A] bg-white px-3.5 text-xs font-bold text-[#160E0A]"
            >
              瀏覽冠軍庫
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {recipes.map((recipe) => (
            <article
              key={recipe.id}
              className="flex flex-col justify-between rounded-lg border border-[#E2D7CC] bg-white p-5 transition hover:border-[#160E0A]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#160E0A] px-2 py-0.5 font-telemetry text-[11px] font-bold text-white">
                        {recipe.method}
                      </span>
                      {recipe.rating ? (
                        <span className="inline-flex items-center gap-1 font-telemetry text-xs font-bold text-[#160E0A]">
                          <Star
                            className="size-3.5 fill-[#C4661F] text-[#C4661F]"
                            aria-hidden="true"
                          />
                          {recipe.rating}/10
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-2 text-base font-extrabold text-[#160E0A]">
                      {recipe.beanName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditForm(recipe)}
                      className="inline-flex size-10 items-center justify-center rounded-md text-[#5C4C40] hover:bg-[#F7F3EE] hover:text-[#160E0A]"
                      aria-label="編輯"
                    >
                      <Edit3 className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(recipe.id)}
                      className="inline-flex size-10 items-center justify-center rounded-md text-[#5C4C40] hover:bg-[#BE123C]/10 hover:text-[#BE123C]"
                      aria-label="刪除"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 divide-x divide-[#E2D7CC] rounded-md border border-[#E2D7CC] bg-[#F7F3EE] py-2.5 text-center font-telemetry text-xs">
                  <div>
                    <p className="text-[10px] text-[#5C4C40]">DOSE</p>
                    <p className="font-bold text-[#160E0A]">{recipe.doseG}g</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#5C4C40]">WATER</p>
                    <p className="font-bold text-[#160E0A]">
                      {recipe.waterMl}ml
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#5C4C40]">RATIO</p>
                    <p className="font-bold text-[#160E0A]">
                      1:{recipe.ratio.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#5C4C40]">TEMP</p>
                    <p className="font-bold text-[#160E0A]">
                      {recipe.temperatureC ? `${recipe.temperatureC}°C` : "—"}
                    </p>
                  </div>
                </div>

                <div className="space-y-1 text-sm text-[#5C4C40]">
                  {recipe.grind || recipe.brewTime ? (
                    <p className="font-telemetry text-xs">
                      {recipe.grind ? `研磨：${recipe.grind}` : ""}
                      {recipe.grind && recipe.brewTime ? " · " : ""}
                      {recipe.brewTime ? `時間：${recipe.brewTime}` : ""}
                    </p>
                  ) : null}
                  {recipe.flavorNotes ? (
                    <p className="font-semibold text-[#C4661F]">
                      風味：{recipe.flavorNotes}
                    </p>
                  ) : null}
                  {recipe.technique ? (
                    <p className="line-clamp-2 text-[#160E0A]/85">
                      {recipe.technique}
                    </p>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
