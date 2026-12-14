"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const FINANCE_TABS = [
  { href: "/finance", label: "門市日結與收款", tables: "store_daily_closings · sales_payments" },
  { href: "/finance/ledger", label: "總帳傳票與期間", tables: "journal_entries · lines · coa · periods" },
  { href: "/finance/payables", label: "應付帳款與費用", tables: "accounts_payable · payments · expenses" },
  { href: "/finance/payroll", label: "薪資撥款管理", tables: "payroll_payments ← salary_records" },
];

export function FinanceSubNav() {
  const pathname = usePathname();

  return (
    <div className="mb-7 rounded-2xl border-[1.5px] border-px-ink bg-white p-4 shadow-brutal-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="px-section-label text-px-navy font-bold">
            FINANCE MODULE · 10 TABLES · 91 COLUMNS
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            全聯財務管理中心（Finance & Accounting）
          </h1>
        </div>
        <span className="rounded-full border border-px-ink bg-px-mint px-3 py-1 font-mono text-xs font-bold">
          複式簿記借貸平衡驗證中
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
                className={`mt-0.5 truncate font-mono text-[10px] ${
                  active ? "text-px-sky" : "text-neutral-600"
                }`}
              >
                {tab.tables}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
