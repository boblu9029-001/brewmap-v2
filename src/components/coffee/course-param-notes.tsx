"use client"

import { useState, useSyncExternalStore, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  addCourseParamNote,
  getCourseParamNotesSnapshot,
  getCourseParamNotesServerSnapshot,
  getLastTwoCourseParamNotes,
  subscribeCourseParamNotes,
  type CourseParamNote,
} from "@/lib/coffee/course-param-notes-storage"

const EMPTY_FORM = {
  dose: "",
  ratio: "",
  temp: "",
  grind: "",
  totalTime: "",
  sensory: "",
}

function NoteCard({
  note,
  label,
}: {
  note: CourseParamNote
  label?: string
}) {
  return (
    <div className="rounded-lg border border-[#E8DDD4] bg-white/80 px-3 py-2 text-sm text-[#8B7A6B]">
      {label ? (
        <p className="mb-1 text-xs font-semibold text-[#2C1810]">{label}</p>
      ) : null}
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
        <div>
          <dt className="text-[11px] text-[#8B7A6B]">粉量</dt>
          <dd className="text-[#2C1810]">{note.dose || "—"}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#8B7A6B]">比例</dt>
          <dd className="text-[#2C1810]">{note.ratio || "—"}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#8B7A6B]">水溫</dt>
          <dd className="text-[#2C1810]">{note.temp || "—"}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#8B7A6B]">研磨</dt>
          <dd className="text-[#2C1810]">{note.grind || "—"}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[11px] text-[#8B7A6B]">總時間</dt>
          <dd className="text-[#2C1810]">{note.totalTime || "—"}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[11px] text-[#8B7A6B]">感官三句</dt>
          <dd className="whitespace-pre-wrap text-[#2C1810]">
            {note.sensory || "—"}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function CourseParamNotes() {
  const notes = useSyncExternalStore(
    subscribeCourseParamNotes,
    getCourseParamNotesSnapshot,
    getCourseParamNotesServerSnapshot,
  )
  const [form, setForm] = useState(EMPTY_FORM)
  const [saveMsg, setSaveMsg] = useState(false)
  const [comparePair, setComparePair] = useState<CourseParamNote[] | null>(
    null,
  )
  const [compareEmpty, setCompareEmpty] = useState(false)

  function handleSave(e: FormEvent) {
    e.preventDefault()
    const saved = addCourseParamNote(form)
    if (!saved) return
    setForm(EMPTY_FORM)
    setSaveMsg(true)
    setCompareEmpty(false)
    window.setTimeout(() => setSaveMsg(false), 2500)
  }

  function handleCompare() {
    const pair = getLastTwoCourseParamNotes()
    if (pair.length < 2) {
      setComparePair(null)
      setCompareEmpty(true)
      return
    }
    setCompareEmpty(false)
    setComparePair(pair)
  }

  return (
    <section
      id="course-param-notes"
      className="space-y-4 rounded-xl border border-[#E8DDD4] bg-[#F8F0EA] p-5"
      aria-label="我的參數筆記"
    >
      <div>
        <h2 className="text-lg font-semibold text-[#2C1810]">我的參數筆記</h2>
        <p className="mt-1 text-xs text-[#8B7A6B]">
          只保存在這部裝置，不設跨裝置帳號
        </p>
      </div>

      <form className="space-y-3" onSubmit={handleSave}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-[#2C1810]">
            粉量
            <Input
              value={form.dose}
              onChange={(e) => setForm((f) => ({ ...f, dose: e.target.value }))}
              placeholder="例如 15 g"
              className="border-[#E8DDD4] bg-white text-sm font-normal"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[#2C1810]">
            比例
            <Input
              value={form.ratio}
              onChange={(e) =>
                setForm((f) => ({ ...f, ratio: e.target.value }))
              }
              placeholder="例如 1:16"
              className="border-[#E8DDD4] bg-white text-sm font-normal"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[#2C1810]">
            水溫
            <Input
              value={form.temp}
              onChange={(e) => setForm((f) => ({ ...f, temp: e.target.value }))}
              placeholder="例如 93°C"
              className="border-[#E8DDD4] bg-white text-sm font-normal"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[#2C1810]">
            研磨
            <Input
              value={form.grind}
              onChange={(e) =>
                setForm((f) => ({ ...f, grind: e.target.value }))
              }
              placeholder="例如 中細"
              className="border-[#E8DDD4] bg-white text-sm font-normal"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[#2C1810] sm:col-span-2">
            總時間
            <Input
              value={form.totalTime}
              onChange={(e) =>
                setForm((f) => ({ ...f, totalTime: e.target.value }))
              }
              placeholder="例如 2:30"
              className="border-[#E8DDD4] bg-white text-sm font-normal"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[#2C1810] sm:col-span-2">
            感官三句
            <textarea
              value={form.sensory}
              onChange={(e) =>
                setForm((f) => ({ ...f, sensory: e.target.value }))
              }
              placeholder="香氣／味覺／口感各一句"
              rows={3}
              className="flex w-full rounded-md border border-[#E8DDD4] bg-white px-3 py-2 text-sm text-[#2C1810] shadow-xs outline-none placeholder:text-[#8B7A6B] focus-visible:border-[#2C1810] focus-visible:ring-2 focus-visible:ring-[#2C1810]/20"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            className="bg-[#2C1810] text-white hover:bg-[#2C1810]/90"
          >
            儲存這杯參數
          </Button>
          <Button type="button" variant="outline" onClick={handleCompare}>
            同裝置對比
          </Button>
        </div>
        {saveMsg ? (
          <p className="text-sm font-medium text-[#2C1810]">已儲存這杯參數</p>
        ) : null}
        {compareEmpty ? (
          <p className="text-sm text-[#8B7A6B]">
            暫未有可對比的筆記——先儲存兩杯
          </p>
        ) : null}
      </form>

      {comparePair && comparePair.length === 2 ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-[#2C1810]">
            同裝置對比（最近兩杯）
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <NoteCard note={comparePair[0]} label="較早" />
            <NoteCard note={comparePair[1]} label="較新" />
          </div>
        </div>
      ) : null}

      <div className="space-y-2 border-t border-[#E8DDD4] pt-3">
        <p className="text-xs font-semibold tracking-wide text-[#2C1810]">
          已存筆記
        </p>
        {notes.length === 0 ? (
          <p className="text-sm text-[#8B7A6B]">
            暫未有參數筆記——沖完先記一組
          </p>
        ) : (
          <ul className="space-y-2">
            {[...notes].reverse().map((note) => (
              <li key={note.id}>
                <NoteCard note={note} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
