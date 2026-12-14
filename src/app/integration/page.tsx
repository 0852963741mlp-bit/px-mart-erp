"use client";

import Link from "next/link";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";

const FLOWS = [
  {
    no: "FLOW 01",
    title: "POS / 小時達結帳（含惜食光）",
    from: "行銷 Marketing",
    to: "生產 Production · 財務 Finance · 人力 HR",
    writeTables: "sales_orders, sales_order_items",
    targetAction: "扣減 inventory.quantity → 新增 sales_payments → 彙總 store_daily_closings & 立帳 journal_entries (SALES)",
    href: "/marketing",
    color: "bg-px-yellow",
  },
  {
    no: "FLOW 02",
    title: "生鮮／破損商品報廢",
    from: "行銷 Marketing",
    to: "生產 Production · 財務 Finance",
    writeTables: "scrap_records (cost_loss = qty × unit_cost)",
    targetAction: "扣減 inventory.quantity → 立帳 journal_entries (SCRAP：借 存貨報廢損失 / 貸 存貨)",
    href: "/marketing",
    color: "bg-px-blush",
  },
  {
    no: "FLOW 03",
    title: "門市採購 → 驗收 → 入庫 → 應付帳款",
    from: "生產 Production",
    to: "財務 Finance",
    writeTables: "purchase_orders, receiving_records, product_batches, inventory",
    targetAction: "驗收合格後建立 accounts_payable → 付款寫入 accounts_payable_payments & journal_entries (PURCHASE)",
    href: "/production",
    color: "bg-px-mint",
  },
  {
    no: "FLOW 04",
    title: "庫存盤點與盤盈虧調整",
    from: "生產 Production",
    to: "財務 Finance",
    writeTables: "stock_counts, stock_count_items, inventory",
    targetAction: "覆核 APPROVED 後依 difference_qty × unit_cost 拋轉 journal_entries (STOCK_COUNT)",
    href: "/production",
    color: "bg-px-mint",
  },
  {
    no: "FLOW 05",
    title: "排班 → 出勤／支援 → 薪資撥款",
    from: "人力 HR",
    to: "財務 Finance",
    writeTables: "work_schedules, attendance_records, support_records, salary_records",
    targetAction: "薪資 CONFIRMED 後由財務執行 payroll_payments 與 PAYROLL 傳票，並回寫 salary_records='PAID'",
    href: "/hr",
    color: "bg-px-periwinkle",
  },
  {
    no: "FLOW 06",
    title: "門市日結與會計期間關帳",
    from: "財務 Finance",
    to: "全系統跨模組鎖帳",
    writeTables: "store_daily_closings, journal_entries, journal_entry_lines, accounting_periods",
    targetAction: "日結覆核立帳 DAILY_CLOSING；期間 CLOSED 後禁止任何模組異動該期傳票",
    href: "/finance/ledger",
    color: "bg-px-sky",
  },
  {
    no: "FLOW 07",
    title: "營業費用報銷與付款",
    from: "財務 Finance",
    to: "總帳總表 General Ledger",
    writeTables: "expense_records, journal_entries, journal_entry_lines",
    targetAction: "核准付款 PAID 後自動立帳 EXPENSE 傳票",
    href: "/finance/payables",
    color: "bg-px-ice",
  },
];

export default function IntegrationPage() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.2%]">
      <NoticeBanner notice={notice} onClose={clearNotice} />

      <div className="mb-8 rounded-2xl border-[1.5px] border-px-ink bg-px-navy p-6 text-white shadow-brutal sm:p-8">
        <div className="px-section-label font-bold text-px-sky">
          CROSS-MODULE ARCHITECTURE · OWNERSHIP BOUNDARIES
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
          四大模組連結架構與跨模組拋轉中心
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/85">
          呈現四位組員（行銷 4 表、生產 10 表、人力 5 表、財務 10 表）如何透過唯一真理 Schema 與 Service Contract 串接，並保持原組員{" "}
          <code className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-px-sky">px-mart-erp-copilot</code> Skill 零改動相容。
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => mutate("/api/erp", { action: "reset" })}
            className="px-btn bg-px-yellow text-xs text-px-ink"
          >
            重置為官方 29 表種子資料
          </button>
          <Link href="/finance/ledger" className="px-btn bg-px-sky text-xs text-px-ink">
            檢視拋轉後總帳傳票 ({snapshot?.kpis.posted_vouchers_count ?? 0} 張) ↗︎
          </Link>
        </div>
      </div>

      {/* Ownership Matrix */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="px-card bg-px-yellow p-5">
          <div className="font-mono text-xs font-bold">01 / MARKETING (4 表)</div>
          <div className="mt-1 text-lg font-bold">銷售與行銷模組</div>
          <div className="mt-2 text-2xl font-bold text-px-navy">
            {formatNtd(snapshot?.kpis.total_sales_revenue ?? 0)}
          </div>
          <div className="mt-2 text-xs text-neutral-700">
            寫入：promotions, sales_orders, sales_order_items, scrap_records
          </div>
        </div>
        <div className="px-card bg-px-mint p-5">
          <div className="font-mono text-xs font-bold">02 / PRODUCTION (10 表)</div>
          <div className="mt-1 text-lg font-bold">生產與庫存模組</div>
          <div className="mt-2 text-2xl font-bold text-px-navy">
            {snapshot?.kpis.total_inventory_units ?? 0} 件庫存
          </div>
          <div className="mt-2 text-xs text-neutral-700">
            寫入：products, suppliers, product_batches, purchase_orders, receiving, inventory, replenishment, stock_counts
          </div>
        </div>
        <div className="px-card bg-px-periwinkle p-5">
          <div className="font-mono text-xs font-bold">03 / HR (5 表)</div>
          <div className="mt-1 text-lg font-bold">人力資源模組</div>
          <div className="mt-2 text-2xl font-bold text-px-navy">
            {snapshot?.kpis.active_employees_count ?? 0} 位在職
          </div>
          <div className="mt-2 text-xs text-neutral-700">
            寫入：employees, work_schedules, attendance_records, support_records, salary_records
          </div>
        </div>
        <div className="px-card bg-px-sky p-5">
          <div className="font-mono text-xs font-bold">04 / FINANCE (10 表)</div>
          <div className="mt-1 text-lg font-bold">財務管理模組（核心總帳）</div>
          <div className="mt-2 text-2xl font-bold text-px-navy">
            {snapshot?.kpis.posted_vouchers_count ?? 0} 張過帳傳票
          </div>
          <div className="mt-2 text-xs text-neutral-700">
            寫入：chart_of_accounts, accounting_periods, journal_entries/lines, sales_payments, closings, expenses, AP, payroll_payments
          </div>
        </div>
      </section>

      {/* 7 Cross-Module Flows */}
      <section className="px-card p-6">
        <div className="px-section-label text-px-navy font-bold">SEVEN END-TO-END INTEGRATION FLOWS</div>
        <h2 className="mt-1 text-xl font-bold">七大跨模組資料流與拋轉規格</h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {FLOWS.map((flow) => (
            <div key={flow.no} className={`rounded-xl border-[1.5px] border-px-ink p-4 shadow-brutal-sm ${flow.color}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold">{flow.no}</span>
                <Link
                  href={flow.href}
                  className="rounded-full border border-px-ink bg-white px-3 py-0.5 text-[11px] font-bold hover:bg-px-navy hover:text-white"
                >
                  前往實作頁 ↗︎
                </Link>
              </div>
              <h3 className="mt-2 text-base font-bold">{flow.title}</h3>
              <div className="mt-2 space-y-1 text-xs text-neutral-800">
                <div>
                  <strong>發起 → 目標：</strong> {flow.from} → {flow.to}
                </div>
                <div>
                  <strong>寫入本模組表：</strong>{" "}
                  <code className="rounded bg-white/75 px-1 font-mono text-[11px]">{flow.writeTables}</code>
                </div>
                <div>
                  <strong>跨模組拋轉：</strong> {flow.targetAction}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
