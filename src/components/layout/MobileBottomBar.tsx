"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MobileBottomBar() {
  const pathname = usePathname();

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-2 gap-3 border-t-[1.5px] border-px-ink bg-px-paper px-4 py-2.5 shadow-[0_-3px_0_rgba(30,30,30,0.08)] lg:hidden"
      style={{ paddingBottom: "calc(10px + env(safe-area-inset-bottom, 0px))" }}
    >
      <Link
        href="/finance"
        className={`flex min-h-[44px] items-center justify-center rounded-[40px] border-[1.5px] border-px-ink text-sm font-bold shadow-brutal-sm ${
          pathname.startsWith("/finance")
            ? "bg-px-navy text-white"
            : "bg-px-yellow text-px-ink"
        }`}
      >
        財務管理中心
      </Link>
      <Link
        href="/integration"
        className={`flex min-h-[44px] items-center justify-center rounded-[40px] border-[1.5px] border-px-ink text-sm font-bold shadow-brutal-sm ${
          pathname === "/integration" ? "bg-px-sky text-px-ink" : "bg-white text-px-ink"
        }`}
      >
        跨模組連結 ↗︎
      </Link>
    </div>
  );
}
