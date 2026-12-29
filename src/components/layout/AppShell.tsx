"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BriefcaseBusiness, CalendarDays, Home, Settings, UsersRound, WalletCards } from "lucide-react";
import type { CoupleMode } from "@/types/domain";

const tabs = [
  { href: "/home", label: "홈", icon: Home },
  { href: "/calendar", label: "캘린더", icon: CalendarDays },
  { href: "/budget", label: "예산관리", icon: WalletCards, weddingOnly: true },
  { href: "/guests", label: "하객관리", icon: UsersRound, weddingOnly: true },
  { href: "/vendors", label: "업체관리", icon: BriefcaseBusiness, weddingOnly: true },
  { href: "/settings", label: "설정", icon: Settings }
];

export function AppShell({
  title,
  mode,
  children,
  pageHeader = true
}: {
  title?: string;
  mode: CoupleMode;
  children: ReactNode;
  pageHeader?: boolean;
}) {
  const pathname = (usePathname() ?? "").replace(/\/$/, "");
  const modeLabel = mode === "wedding" ? "예비부부 모드" : "커플 모드";
  const visibleTabs = tabs.filter((tab) => !tab.weddingOnly || mode === "wedding");

  return (
    <div className="mx-auto min-h-screen w-full max-w-lg pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:flex md:max-w-[1440px] md:pb-0">
      <aside className="sticky top-0 hidden h-dvh w-44 shrink-0 border-r border-line bg-paper px-4 py-8 md:block lg:w-52">
        <div className="px-2">
          <Link href="/home" className="text-2xl font-extrabold tracking-tight">우리모해<span className="text-coral">.</span></Link>
          <p className="mt-1 text-xs text-neutral-600">둘이 쓰는 작은 플래너</p>
          <p className="mt-4 inline-flex rounded-full bg-petal px-2.5 py-1 text-xs font-semibold text-rosewood">{modeLabel}</p>
        </div>
        <nav aria-label="주 메뉴" className="mt-8 space-y-1">
          {visibleTabs.map((tab) => {
            const active = pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                  active ? "bg-petal text-rosewood" : "text-neutral-500 hover:bg-neutral-50 hover:text-ink"
                }`}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:hidden">
          <Link href="/home" className="text-lg font-extrabold tracking-tight">우리모해<span className="text-coral">.</span></Link>
          <span className="rounded-full bg-petal px-2.5 py-1 text-[11px] font-semibold text-rosewood">{modeLabel}</span>
        </header>
        <main className="px-4 py-5 md:px-6 md:py-7 lg:px-8">
          {pageHeader && <h1 className="mb-5 text-2xl font-bold tracking-tight text-ink">{title ?? "우리모해"}</h1>}
          {children}
        </main>
      </div>
      <nav aria-label="하단 메뉴" className="fixed bottom-0 left-1/2 z-30 w-full max-w-lg -translate-x-1/2 border-t border-line bg-paper px-2 pb-[env(safe-area-inset-bottom)] pt-1 md:hidden">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${visibleTabs.length}, minmax(0, 1fr))` }}>
          {visibleTabs.map((tab) => {
            const active = pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium ${
                  active ? "bg-petal text-rosewood" : "text-neutral-500"
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
