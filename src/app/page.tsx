"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getProductImage } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";

const MODULES = [
  {
    key: "finance",
    num: "MODULE / 04 · 10 TABLES · 91 COLUMNS",
    badge: "你的核心負責模組",
    title: "財務會計與金流控制",
    copy: "涵蓋會計科目、期間關帳、複式簿記傳票、門市日結對帳、銷售收款、應付帳款、營業費用與薪資撥款，嚴格把關借貸平衡與關帳鎖定。",
    tables: [
      "chart_of_accounts",
      "accounting_periods",
      "journal_entries",
      "journal_entry_lines",
      "sales_payments",
      "store_daily_closings",
      "expense_records",
      "accounts_payable",
      "accounts_payable_payments",
      "payroll_payments",
    ],
    href: "/finance",
    cta: "進入財務管理中心",
    bg: "bg-px-sky",
  },
  {
    key: "marketing",
    num: "MODULE / 01 · 4 TABLES · 32 COLUMNS",
    badge: "POS / 小時達 / 惜食光",
    title: "銷售與行銷模組",
    copy: "支援實體門市 POS 與全聯小時達結帳、惜食光 6/8 折即期自動計算、過期品結帳硬阻擋、會員點數倍率，以及生鮮報廢進價成本認列。",
    tables: ["promotions", "sales_orders", "sales_order_items", "scrap_records"],
    href: "/marketing",
    cta: "前往銷售與報廢介面",
    bg: "bg-px-yellow",
  },
  {
    key: "production",
    num: "MODULE / 02 · 10 TABLES · 76 COLUMNS",
    badge: "採購 / 驗收 / FEFO 庫存",
    title: "生產、供應鏈與庫存",
    copy: "依 product_batches（效期與進價）與 inventory（倉庫/賣場）分離治理，支援採購驗收允收退貨檢核、FEFO 補貨與盤點盤盈虧拋轉。",
    tables: [
      "products",
      "suppliers",
      "product_batches",
      "purchase_orders",
      "purchase_order_items",
      "receiving_records",
      "inventory",
      "replenishment_records",
      "stock_counts",
      "stock_count_items",
    ],
    href: "/production",
    cta: "前往供應鏈與庫存介面",
    bg: "bg-px-mint",
  },
  {
    key: "hr",
    num: "MODULE / 03 · 5 TABLES · 51 COLUMNS",
    badge: "排班 / 跨店支援 / 計薪",
    title: "人力資源與計薪模組",
    copy: "區分正職月薪與 PT 時薪計算，追蹤早晚班出勤與加班工時、跨店生鮮支援成本分攤，並將已確認薪資單拋轉財務執行撥款。",
    tables: [
      "employees",
      "work_schedules",
      "attendance_records",
      "support_records",
      "salary_records",
    ],
    href: "/hr",
    cta: "前往人力資源介面",
    bg: "bg-px-periwinkle",
  },
];

export default function HomePage() {
  const { snapshot, loading, notice, clearNotice, mutate, busy } = useErpData();
  const [activeTab, setActiveTab] = useState(0);
  const currentModule = MODULES[activeTab];

  const kpis = snapshot?.kpis;
  const products = snapshot?.tables.products ?? [];
  const batches = snapshot?.tables.product_batches ?? [];
  const inventory = snapshot?.tables.inventory ?? [];

  return (
    <div id="top">
      {/* Editorial Hero (DevFest Taipei 2026 Layout + PX Mart Deep Navy Accent) */}
      <section className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-[4.2%] sm:pt-8">
        <NoticeBanner notice={notice} onClose={clearNotice} />

        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-widest text-px-ink/80">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#34a853]" />
            PX MART ENTERPRISE RESOURCE PLANNING
          </span>
          <span>TAIPEI, TAIWAN · 29 TABLES / 250 COLUMNS ↗︎</span>
        </div>

        {/* Big Title Row */}
        <div className="my-5 flex flex-wrap items-center justify-between gap-3 sm:my-7">
          <div className="flex items-center gap-2 sm:gap-4">
            <span
              aria-hidden="true"
              className="select-none text-[64px] font-bold leading-none text-px-sky sm:text-[112px] lg:text-[148px]"
              style={{ WebkitTextStroke: "2px #1e1e1e" }}
            >
              {"{"}
            </span>
            <h1 className="text-[44px] font-bold leading-none tracking-[-0.05em] text-px-ink sm:text-[84px] lg:text-[116px]">
              全聯 <span className="text-px-navy">ERP</span>
            </h1>
            <span
              aria-hidden="true"
              className="select-none text-[64px] font-bold leading-none text-px-sky sm:text-[112px] lg:text-[148px]"
              style={{ WebkitTextStroke: "2px #1e1e1e" }}
            >
              {"}"}
            </span>
          </div>

          <div className="relative rotate-[5deg] rounded-[90px] border-2 border-px-ink bg-px-gold px-5 py-3 text-center font-bold leading-tight text-px-ink shadow-brutal-sm sm:px-7 sm:py-4">
            <div className="text-xl sm:text-3xl">4 模組</div>
            <div className="font-mono text-xs sm:text-sm">29 表 · 250 欄</div>
            <span
              aria-hidden="true"
              className="absolute -bottom-5 -right-3 -rotate-[8deg] text-3xl text-px-ink sm:text-4xl"
            >
              ✳︎
            </span>
          </div>
        </div>

        {/* Hero Bottom Grid */}
        <div className="grid gap-6 pb-8 lg:grid-cols-[0.98fr_1.02fr]">
          <div className="flex flex-col justify-between gap-5 py-2">
            <div>
              <span className="inline-flex items-center gap-6 rounded-[40px] border-[1.5px] border-px-ink bg-white px-5 py-1.5 text-sm font-semibold sm:text-base">
                全聯福利中心 · 台北大安示範店 <span>↗︎</span>
              </span>
              <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-px-ink sm:text-4xl">
                四大模組協同運作，
                <br />
                財務總帳精準落地。
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                完整實作組員共識的 29 張資料表與跨模組拋轉邏輯：POS 惜食光結帳、生鮮報廢成本、採購驗收應付、HR 薪資撥款，直通複式簿記總帳與門市日結。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/finance" className="px-btn px-btn-navy">
                進入財務管理中心 <span aria-hidden="true">↗︎</span>
              </Link>
              <Link href="/integration" className="px-btn bg-white">
                查看跨模組連結架構 <span aria-hidden="true">→</span>
              </Link>
              <button
                type="button"
                disabled={busy}
                onClick={() => mutate("/api/erp", { action: "reset" })}
                className="px-btn bg-px-yellow text-xs"
              >
                重置官方種子資料
              </button>
            </div>
          </div>

          {/* Hero Quick Card (.hero-quick style) */}
          <aside className="rounded-xl border-[1.5px] border-px-ink bg-px-ice p-6 shadow-brutal sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-px-ink/25 pb-4">
              <div className="text-3xl font-bold tracking-tight text-px-navy sm:text-4xl">
                即時營運快照
              </div>
              <span className="font-mono text-xs font-semibold text-px-ink/75">
                SCHEMA v2.0 · LIVE
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:gap-5">
              <div className="rounded-lg border border-px-ink/20 bg-white/80 p-3.5">
                <dt className="text-xs text-neutral-600">銷售實收累計</dt>
                <dd className="mt-1 text-xl font-bold text-px-navy">
                  {loading ? "載入中..." : formatNtd(kpis?.total_sales_collected ?? 0)}
                </dd>
              </div>
              <div className="rounded-lg border border-px-ink/20 bg-white/80 p-3.5">
                <dt className="text-xs text-neutral-600">應付帳款未付餘額</dt>
                <dd className="mt-1 text-xl font-bold text-px-red">
                  {loading ? "載入中..." : formatNtd(kpis?.total_ap_outstanding ?? 0)}
                </dd>
              </div>
              <div className="rounded-lg border border-px-ink/20 bg-white/80 p-3.5">
                <dt className="text-xs text-neutral-600">已過帳會計傳票</dt>
                <dd className="mt-1 text-xl font-bold text-px-ink">
                  {kpis?.posted_vouchers_count ?? 0} 張
                </dd>
              </div>
              <div className="rounded-lg border border-px-ink/20 bg-white/80 p-3.5">
                <dt className="text-xs text-neutral-600">待財務撥款薪資</dt>
                <dd className="mt-1 text-xl font-bold text-px-ink">
                  {kpis?.confirmed_unpaid_payroll_count ?? 0} 筆
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-px-ink/25 pt-4">
              <span className="text-xs font-medium text-px-ink/80">
                完全相容原組員 <code className="rounded bg-white px-1.5 py-0.5 font-mono">px-mart-erp-copilot</code> Skill
              </span>
              <Link href="/finance/ledger" className="text-sm font-bold text-px-navy underline underline-offset-4">
                開立傳票 ↗︎
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Ticker Strip */}
      <div className="px-ticker" aria-hidden="true">
        <div className="px-ticker-track">
          <span className="mx-5">PX MART ERP ✳︎ 財務管理 ↗︎ 複式簿記借貸平衡 {"{ }"} 門市日結對帳 ✳︎ 行銷惜食光 6/8 折 ↗︎ 生產 FEFO 庫存 {"{ }"} 人力跨店支援計薪 ✳︎</span>
          <span className="mx-5">PX MART ERP ✳︎ 財務管理 ↗︎ 複式簿記借貸平衡 {"{ }"} 門市日結對帳 ✳︎ 行銷惜食光 6/8 折 ↗︎ 生產 FEFO 庫存 {"{ }"} 人力跨店支援計薪 ✳︎</span>
        </div>
      </div>

      {/* Section 01: Interactive 4-Module Switcher (DevFest Track Tabs Style) */}
      <section className="border-b-[1.5px] border-px-ink bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-[6.7%]">
          <div className="px-section-label mb-5 text-px-ink/70">01 / FOUR CORE ERP MODULES</div>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
              四位組員分工，<br className="hidden sm:inline" />
              一套資料真理串接<span className="text-px-navy">。</span>
            </h2>
            <p className="max-w-md text-sm text-neutral-600">
              點選下方模組分頁，預覽各組負責的資料表邊界、商業邏輯與專屬操作頁面。
            </p>
          </div>

          {/* Module Tabs */}
          <div role="tablist" aria-label="選擇 ERP 模組" className="grid grid-cols-2 gap-2 sm:flex sm:gap-2 sm:border-b-[1.5px] sm:border-px-ink">
            {MODULES.map((mod, idx) => {
              const active = idx === activeTab;
              return (
                <button
                  key={mod.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(idx)}
                  className={`rounded-xl border-[1.5px] px-4 py-3 text-left text-xs font-bold transition-colors sm:flex-1 sm:rounded-b-none sm:rounded-t-2xl sm:border-b-0 sm:text-sm ${
                    active
                      ? `${mod.bg} border-px-ink text-px-ink`
                      : "border-px-ink/30 bg-px-paper/60 text-neutral-600 hover:bg-px-paper sm:border-transparent"
                  }`}
                >
                  {mod.title}
                </button>
              );
            })}
          </div>

          {/* Active Module Card */}
          <div className={`mt-4 grid overflow-hidden rounded-xl border-[1.5px] border-px-ink shadow-brutal sm:mt-0 sm:rounded-tl-none lg:grid-cols-[1.15fr_0.85fr] ${currentModule.bg}`}>
            <div className="p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-px-ink/80">{currentModule.num}</span>
                <span className="rounded-full border border-px-ink bg-white px-2.5 py-0.5 text-[11px] font-bold">
                  {currentModule.badge}
                </span>
              </div>
              <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-4xl">
                {currentModule.title}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-800 sm:text-base">
                {currentModule.copy}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {currentModule.tables.map((t) => (
                  <code
                    key={t}
                    className="rounded-md border border-px-ink/40 bg-white/85 px-2.5 py-1 font-mono text-xs font-semibold text-px-ink"
                  >
                    {t}
                  </code>
                ))}
              </div>

              <div className="mt-7">
                <Link href={currentModule.href} className="px-btn px-btn-dark">
                  {currentModule.cta} <span aria-hidden="true">↗︎</span>
                </Link>
              </div>
            </div>

            <div className="px-dot-bg flex flex-col items-center justify-center border-t-[1.5px] border-px-ink p-6 lg:border-l-[1.5px] lg:border-t-0">
              <div className="w-full max-w-sm rounded-xl border-[1.5px] border-px-ink bg-white p-5 shadow-brutal-sm">
                <div className="font-mono text-[11px] font-bold text-px-navy">
                  MODULE CONTRACT
                </div>
                <div className="mt-2 text-lg font-bold">{currentModule.title}</div>
                <ul className="mt-3 space-y-2 text-xs text-neutral-700">
                  <li>• 僅直接寫入本模組授權資料表（{currentModule.tables.length} 張）</li>
                  <li>• 跨模組異動透過 Service Contract 與標準 TODO Hook</li>
                  <li>• 100% 通過 validate_schema.py 官方檢查</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: PX Mart Products & Financial Cost Mapping */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-[6.7%] sm:py-16">
        <div className="px-section-label mb-4 text-px-ink/70">02 / LIVE PRODUCT & COST MATRIX</div>
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            全聯商品主檔與庫存成本連動
          </h2>
          <Link href="/marketing" className="text-sm font-bold text-px-navy underline underline-offset-4">
            前往 POS 結帳與報廢實測 ↗︎
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {products.map((prod) => {
            const prodBatches = batches.filter((b) => b.product_id === prod.id);
            const batchIds = new Set(prodBatches.map((b) => b.id));
            const totalStock = inventory
              .filter((i) => batchIds.has(i.batch_id))
              .reduce((sum, i) => sum + i.quantity, 0);
            const latestBatch = prodBatches[0];

            return (
              <div key={prod.id} className="px-card flex flex-col overflow-hidden">
                <div className="relative aspect-square w-full border-b-[1.5px] border-px-ink bg-white">
                  <Image
                    src={getProductImage(prod.id)}
                    alt={prod.name}
                    fill
                    className="object-cover"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-px-ink bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-bold">
                    {prod.storage_type}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="text-[11px] font-semibold text-px-blue">{prod.category}</div>
                    <h3 className="mt-1 text-base font-bold leading-snug text-px-ink">
                      {prod.name}
                    </h3>
                    <div className="mt-2 font-mono text-[11px] text-neutral-500">
                      {prod.barcode}
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-neutral-200 pt-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-neutral-600">門市售價</span>
                      <span className="font-bold text-px-navy">{formatNtd(prod.selling_price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">批號進價</span>
                      <span className="font-semibold">
                        {latestBatch ? formatNtd(latestBatch.unit_cost) : "尚無批號"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">現有庫存</span>
                      <span className="font-bold">{totalStock} {prod.unit}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
