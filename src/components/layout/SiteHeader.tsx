"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "ERP 總覽" },
  { href: "/marketing", label: "銷售行銷" },
  { href: "/production", label: "生產庫存" },
  { href: "/hr", label: "人力資源" },
  { href: "/finance", label: "財務管理" },
  { href: "/integration", label: "跨模組連結" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#0c1659] bg-px-navy text-white shadow-sm">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-4 sm:px-[4.2%]">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-3 focus-visible:outline-white"
          aria-label="全聯 PX Mart ERP 首頁"
        >
          <Image
            src="/images/pxmart-logo-white.svg"
            alt="全聯福利中心 PX Mart"
            width={172}
            height={20}
            className="h-7 w-auto sm:h-8"
            priority
          />
          <span className="hidden rounded-full border border-white/30 bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-px-sky md:inline-block">
            ERP COPILOT
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="主選單" className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "text-px-sky font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-px-sky"
                    : "text-white/85 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/finance"
            className="hidden items-center gap-3 rounded-[40px] border-[1.5px] border-px-ink bg-px-sky px-4 py-2 text-xs font-bold text-px-ink transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#ffffff] sm:inline-flex"
          >
            財務核心作業
            <span aria-hidden="true" className="text-base leading-none">
              ↗︎
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "關閉選單" : "開啟選單"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/10 text-lg text-white hover:bg-white/20 lg:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="手機版選單"
          className="border-t border-white/20 bg-px-navy-dark px-5 py-5 lg:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                    active
                      ? "bg-px-sky text-px-ink"
                      : "bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true">↗︎</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
