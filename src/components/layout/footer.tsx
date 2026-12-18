import Image from "next/image"
import Link from "next/link"

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#120B08] text-[#F7F3EE]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-[#C26D3A]/40 bg-[#181411]">
              <Image
                src="/brand/logo-dark.svg"
                alt=""
                width={24}
                height={24}
                className="size-6"
                aria-hidden="true"
              />
            </span>
            <span className="font-editorial text-sm font-extrabold tracking-tight text-white">
              BrewMap · 零號咖啡萃取實驗室 Lab #0
            </span>
          </div>
          <p className="text-sm text-[#B8A696]">
            把每一杯手沖，變成可重現的風味實驗。澳門時區精品手沖工具與數據庫。
          </p>
        </div>

        <nav
          aria-label="頁尾導覽"
          className="flex flex-wrap gap-x-1 gap-y-1 text-sm font-medium text-[#D4C6B8]"
        >
          {[
            { href: "/calculator", label: "萃取計算機" },
            { href: "/beginner", label: "小白沖煮" },
            { href: "/champion", label: "冠軍庫" },
            { href: "/course", label: "個人手沖課" },
            { href: "/lab", label: "實驗室" },
            { href: "/pricing", label: "Pro" },
            { href: "/admin", label: "解鎖碼管理" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-md px-2.5 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
