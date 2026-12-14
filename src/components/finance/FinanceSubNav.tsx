"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const FINANCE_TABS = [
  { href: "/finance", label: "門市日結與收款", desc: "現金短溢覆核 · 多元支付明細" },
  { href: "/finance/ledger", label: "總帳傳票與期間", desc: "複式簿記傳票 · 科目與關帳" },
  { href: "/finance/payables", label: "應付帳款與費用", desc: "供應商貨款 · 門市費用報銷" },
  { href: "/finance/payroll", label: "薪資撥款管理", desc: "門市薪資發放 · 撥款紀錄" },
];

export function FinanceSubNav() {
  const pathname = usePathname();

  return (
    <div className="mb-7 rounded-2xl border-[1.5px] border-px-ink bg-white p-4 shadow-brutal-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="px-section-label text-px-navy font-bold">
            FINANCE & ACCOUNTING CENTER
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            全聯財務管理中心
          </h1>
        </div>
        <span className="rounded-full border border-px-ink bg-px-mint px-3 py-1 text-xs font-bold">
          總帳即時平衡帳務
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {FINANCE_TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-xl border-[1.5px] px-3.5 py-2.5 transition-all ${
                active
                  ? "border-px-ink bg-px-navy text-white shadow-brutal-sm"
                  : "border-px-ink/30 bg-px-paper/70 text-px-ink hover:border-px-ink hover:bg-px-ice"
              }`}
            >
              <div className="flex items-center justify-between text-sm font-bold">
                <span>{tab.label}</span>
                <span aria-hidden="true">↗︎</span>
              </div>
              <div
                className={`mt-0.5 truncate text-[11px] ${
                  active ? "text-px-sky" : "text-neutral-600"
                }`}
              >
                {tab.desc}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
