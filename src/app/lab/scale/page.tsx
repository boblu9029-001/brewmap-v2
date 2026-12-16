"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  Bluetooth,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { Button } from "@/components/ui/button"

type DataPoint = {
  sec: number
  weight: number
  flowRate: number
}

const POUR_STAGES = [
  {
    name: "悶蒸 Bloom",
    range: "0:00 – 0:40",
    targetG: 40,
    startSec: 0,
    endSec: 40,
    tip: "由中心小圈注水至 40g，確保粉床完全濕潤排氣。",
  },
  {
    name: "第二段主注水",
    range: "0:40 – 1:25",
    targetG: 140,
    startSec: 40,
    endSec: 85,
    tip: "以 4–5 g/s 穩定螺旋注水至 140g，建立甜感骨架。",
  },
  {
    name: "第三段收尾注水",
    range: "1:25 – 2:30",
    targetG: 240,
    startSec: 85,
    endSec: 150,
    tip: "細流注至目標 240g 後靜待滴濾完成，避免沖刷濾紙邊緣。",
  },
]

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, "0")}`
}

type BluetoothNavigator = Navigator & {
  bluetooth?: {
    requestDevice: (options: Record<string, unknown>) => Promise<{
      name?: string
      gatt?: {
        connect: () => Promise<{
          getPrimaryServices: () => Promise<
            Array<{
              getCharacteristics: () => Promise<
                Array<{
                  properties: { notify?: boolean }
                  startNotifications: () => Promise<unknown>
                  addEventListener: (
                    event: string,
                    listener: (ev: { target: { value?: DataView } }) => void,
                  ) => void
                }>
              >
            }>
          >
        }>
      }
    }>
  }
}

export default function ScaleLabPage() {
  const [btSupported, setBtSupported] = useState<boolean | null>(null)
  const [mode, setMode] = useState<"bluetooth" | "demo" | "manual">("demo")
  const [btDeviceName, setBtDeviceName] = useState<string | null>(null)
  const [btStatus, setBtStatus] = useState<string>("尚未連線藍牙秤")

  const [running, setRunning] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [weightG, setWeightG] = useState(0)
  const [flowRate, setFlowRate] = useState(0)
  const [series, setSeries] = useState<DataPoint[]>([])

  const lastWeightRef = useRef(0)
  const lastTimeRef = useRef(0)

  useEffect(() => {
    const supported =
      typeof navigator !== "undefined" &&
      Boolean((navigator as BluetoothNavigator).bluetooth)
    setBtSupported(supported)
    if (!supported) {
      setMode("manual")
    }
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const nextSec = Number((prev + 0.5).toFixed(1))

        if (mode === "demo") {
          let targetW = 0
          if (nextSec <= 12) {
            targetW = (nextSec / 12) * 40
          } else if (nextSec <= 40) {
            targetW = 40
          } else if (nextSec <= 65) {
            targetW = 40 + ((nextSec - 40) / 25) * 100
          } else if (nextSec <= 85) {
            targetW = 140
          } else if (nextSec <= 112) {
            targetW = 140 + ((nextSec - 85) / 27) * 100
          } else {
            targetW = 240
          }
          const jitter = nextSec < 115 ? (Math.random() - 0.5) * 0.4 : 0
          const nextW = Math.max(0, Number((targetW + jitter).toFixed(1)))
          const deltaW = Math.max(0, nextW - lastWeightRef.current)
          const nextFlow = Number((deltaW / 0.5).toFixed(1))

          lastWeightRef.current = nextW
          lastTimeRef.current = nextSec
          setWeightG(nextW)
          setFlowRate(nextFlow)

          if (Math.round(nextSec * 10) % 10 === 0) {
            setSeries((pts) => [
              ...pts.slice(-180),
              { sec: Math.round(nextSec), weight: nextW, flowRate: nextFlow },
            ])
          }

          if (nextSec >= 150) {
            setRunning(false)
          }
        }

        return nextSec
      })
    }, 500)

    return () => window.clearInterval(timer)
  }, [running, mode])

  function handleReset() {
    setRunning(false)
    setElapsedSec(0)
    setWeightG(0)
    setFlowRate(0)
    setSeries([])
    lastWeightRef.current = 0
    lastTimeRef.current = 0
  }

  async function handleConnectBluetooth() {
    const bt = (navigator as BluetoothNavigator).bluetooth
    if (!bt) {
      setBtStatus(
        "目前瀏覽器不支援藍牙連線（已提供手動計時與 Demo 模擬模式）",
      )
      return
    }

    try {
      setBtStatus("正在掃描附近藍牙電子秤…")
      const device = await bt.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          "0000181d-0000-1000-8000-00805f9b34fb",
          "0000ffe0-0000-1000-8000-00805f9b34fb",
          "0000fff0-0000-1000-8000-00805f9b34fb",
        ],
      })
      setBtDeviceName(device.name || "已連線藍牙電子秤")
      setBtStatus(`已配對：${device.name || "BLE Scale"}`)
      setMode("bluetooth")

      const server = await device.gatt?.connect()
      if (!server) return
      const services = await server.getPrimaryServices()
      for (const svc of services) {
        const chars = await svc.getCharacteristics()
        for (const ch of chars) {
          if (ch.properties.notify) {
            await ch.startNotifications()
            ch.addEventListener("characteristicvaluechanged", (ev) => {
              const dv = ev.target.value
              if (!dv || dv.byteLength < 2) return
              const raw = dv.getUint16(dv.byteLength - 2, true)
              const parsedG = Number((raw / 10).toFixed(1))
              const now = performance.now() / 1000
              const dt = Math.max(0.2, now - lastTimeRef.current)
              const fr = Math.max(
                0,
                Number(((parsedG - lastWeightRef.current) / dt).toFixed(1)),
              )
              lastWeightRef.current = parsedG
              lastTimeRef.current = now
              setWeightG(parsedG)
              setFlowRate(fr)
            })
            setBtStatus(`已連線並接收即時數據：${device.name || "BLE Scale"}`)
            return
          }
        }
      }
    } catch {
      setBtStatus("已取消連線或裝置未回應，可改用 Demo 模擬模式體驗曲線。")
    }
  }

  const activeStageIndex = POUR_STAGES.findIndex(
    (s) => elapsedSec >= s.startSec && elapsedSec < s.endSec,
  )

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="space-y-3 border-b-2 border-[#160E0A] pb-5">
        <Link
          href="/lab"
          className="inline-flex min-h-10 items-center gap-1 text-xs font-bold text-[#5C4C40] hover:text-[#160E0A]"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>返回實驗室進階區</span>
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-telemetry text-xs font-bold text-[#C4661F]">
              ACAIA / BLE TELEMETRY BETA
            </p>
            <h1 className="mt-1 font-editorial text-3xl font-extrabold text-[#160E0A]">
              藍牙電子秤流速儀
            </h1>
            <p className="mt-1 text-sm text-[#5C4C40]">
              即時監控重量（g）、流速（g/s）與三段注水時間。無藍牙秤亦可開啟 Demo 模擬曲線。
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "demo", label: "Demo 模擬" },
                { id: "bluetooth", label: "藍牙連線" },
                { id: "manual", label: "手動計時（iOS）" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  handleReset()
                  setMode(tab.id)
                }}
                className={`min-h-10 rounded-md border px-3.5 text-xs font-bold transition ${
                  mode === tab.id
                    ? "border-[#160E0A] bg-[#160E0A] text-white"
                    : "border-[#D4C6B8] bg-white text-[#5C4C40] hover:border-[#160E0A] hover:text-[#160E0A]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {btSupported === false ? (
        <div className="flex items-start gap-2.5 rounded-md border border-[#B45309]/30 bg-[#B45309]/8 p-4 text-sm text-[#B45309]">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold">
              目前瀏覽器（如 iOS Safari / IG 內建瀏覽器）不支援藍牙直連
            </p>
            <p className="text-xs leading-relaxed text-[#160E0A]">
              已自動切換至「手動計時＋三段注水節奏」模式；亦可點擊「Demo 模擬」體驗即時流速曲線。直連實體秤請於桌面或 Android Chrome 開啟。
            </p>
          </div>
        </div>
      ) : null}

      {/* Full Acaia Matte-Black OLED Scale Display */}
      <section className="overflow-hidden rounded-lg border border-[#160E0A] bg-[#160E0A] text-white">
        <div className="grid grid-cols-3 divide-x divide-white/15 font-telemetry">
          <div className="p-5 text-center sm:p-7">
            <p className="text-[11px] text-[#B8A696]">TIMER</p>
            <p className="mt-1.5 text-2xl font-bold text-white sm:text-5xl">
              {formatTime(elapsedSec)}
            </p>
          </div>
          <div className="p-5 text-center sm:p-7">
            <p className="text-[11px] text-[#B8A696]">WEIGHT (g)</p>
            <p className="mt-1.5 text-2xl font-bold text-[#C4661F] sm:text-5xl">
              {mode === "manual" ? "MANUAL" : `${weightG.toFixed(1)}`}
            </p>
          </div>
          <div className="p-5 text-center sm:p-7">
            <p className="text-[11px] text-[#B8A696]">FLOW (g/s)</p>
            <p className="mt-1.5 text-2xl font-bold text-[#34D399] sm:text-5xl">
              {mode === "manual" ? "—" : `${flowRate.toFixed(1)}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 bg-[#21150F] px-5 py-4">
          <div className="flex flex-wrap gap-2">
            {mode === "bluetooth" ? (
              <Button
                type="button"
                variant="accent"
                onClick={() => void handleConnectBluetooth()}
              >
                <Bluetooth className="size-4" aria-hidden="true" />
                <span>
                  {btDeviceName ? "重新連線藍牙秤" : "搜尋並連線藍牙秤"}
                </span>
              </Button>
            ) : null}

            <Button
              type="button"
              variant="accent"
              onClick={() => setRunning((r) => !r)}
              size="lg"
            >
              {running ? (
                <>
                  <Pause className="size-4" aria-hidden="true" />
                  <span>暫停</span>
                </>
              ) : (
                <>
                  <Play className="size-4" aria-hidden="true" />
                  <span>
                    {mode === "demo" ? "開始 Demo 模擬沖煮" : "開始計時"}
                  </span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleReset}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>歸零重設</span>
            </Button>
          </div>

          <p className="font-telemetry text-xs text-[#B8A696]">
            {mode === "bluetooth"
              ? btStatus
              : mode === "demo"
                ? "SIMULATION: 15g / 240g 3-STAGE V60"
                : "MANUAL TIMER MODE"}
          </p>
        </div>
      </section>

      {mode !== "manual" ? (
        <section className="rounded-lg border border-[#E2D7CC] bg-white p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#160E0A]">
              即時注水重量與流速曲線
            </h2>
            <span className="font-telemetry text-xs font-bold text-[#5C4C40]">
              TARGET 240.0 g
            </span>
          </div>

          <div className="h-64 w-full">
            {series.length < 2 ? (
              <div className="flex h-full items-center justify-center rounded-md border border-dashed border-[#D4C6B8] bg-[#F7F3EE] text-sm text-[#5C4C40]">
                點擊「開始 Demo 模擬沖煮」即可觀看即時重量（g）與流速（g/s）雙軸曲線
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2D7CC" />
                  <XAxis
                    dataKey="sec"
                    unit="s"
                    tick={{ fontSize: 11, fill: "#5C4C40" }}
                  />
                  <YAxis
                    yAxisId="left"
                    domain={[0, 260]}
                    unit="g"
                    tick={{ fontSize: 11, fill: "#C4661F" }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 12]}
                    unit="g/s"
                    tick={{ fontSize: 11, fill: "#157359" }}
                  />
                  <Tooltip />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="weight"
                    name="累計重量 (g)"
                    stroke="#C4661F"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="flowRate"
                    name="流速 (g/s)"
                    stroke="#157359"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-editorial text-xl font-extrabold text-[#160E0A]">
          <Timer className="size-5 text-[#C4661F]" aria-hidden="true" />
          <span>15g / 240g 三段注水節奏參考</span>
        </h2>
        <div className="grid divide-y divide-[#E2D7CC] overflow-hidden rounded-lg border border-[#E2D7CC] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
          {POUR_STAGES.map((stage, idx) => {
            const active = running && activeStageIndex === idx
            const passed = elapsedSec >= stage.endSec
            return (
              <div
                key={stage.name}
                className={`p-5 transition ${
                  active
                    ? "bg-[#160E0A] text-white"
                    : passed
                      ? "bg-[#F7F3EE] text-[#160E0A]"
                      : "bg-white text-[#160E0A]"
                }`}
              >
                <div className="flex items-center justify-between font-telemetry text-xs">
                  <span
                    className={`font-bold ${
                      active ? "text-[#C4661F]" : "text-[#C4661F]"
                    }`}
                  >
                    {stage.range}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-bold ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-[#F7F3EE] text-[#160E0A]"
                    }`}
                  >
                    TARGET {stage.targetG}g
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-extrabold">
                  {stage.name}
                </h3>
                <p
                  className={`mt-1 text-sm leading-relaxed ${
                    active ? "text-[#D4C6B8]" : "text-[#5C4C40]"
                  }`}
                >
                  {stage.tip}
                </p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
