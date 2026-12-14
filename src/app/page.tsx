"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getProductImage, labelZh } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";

const MODULES = [
  {
    key: "marketing",
    num: "01 / 銷售與行銷",
    badge: "門市 POS · 小時達",
    title: "門市銷售與促銷管理",
    copy: "支援實體門市收銀與全聯小時達外送結帳、惜食光即期 6 折 / 8 折優惠自動計算、會員福利點數加倍，以及生鮮過期品報廢控管。",
    features: ["POS 收銀與小時達", "惜食光即期折扣", "福利點數累點規則", "生鮮報廢成本追蹤"],
    href: "/marketing",
    cta: "前往銷售與行銷",
    bg: "bg-px-yellow",
  },
  {
    key: "production",
    num: "02 / 生產與庫存",
    badge: "採購驗收 · 溫層效期",
    title: "供應鏈採購與庫存管理",
    copy: "依據商品批號效期與倉庫／賣場雙儲位即時控管，整合供應商採購下單、到貨品質驗收、賣場先進先出補貨與門市定期盤點作業。",
    features: ["批號效期與溫層控管", "採購到貨允收退貨", "倉庫至賣場補貨調撥", "門市定期庫存盤點"],
    href: "/production",
    cta: "前往生產與庫存",
    bg: "bg-px-mint",
  },
  {
    key: "hr",
    num: "03 / 人力資源",
    badge: "門市排班 · 跨店支援",
    title: "排班出勤與薪資核發",
    copy: "涵蓋正職與計時人員建檔、早晚班排班與出勤加班登錄、跨門市生鮮支援調度追蹤，並依出勤紀錄自動試算當月應發薪資。",
    features: ["正職 / PT 人員名冊", "早晚班排班與打卡", "跨店支援人力調度", "月結薪資自動試算"],
    href: "/hr",
    cta: "前往人力資源",
    bg: "bg-px-periwinkle",
  },
  {
    key: "finance",
    num: "04 / 財務管理",
    badge: "日結對帳 · 總帳傳票",
    title: "財務會計與金流控制",
    copy: "串接全台門市每日結帳對帳、多通路銷售收款明細、複式簿記傳票過帳、會計期間關帳控管、供應商應付帳款沖銷與營業費用報銷。",
    features: ["門市日結短溢覆核", "複式簿記傳票過帳", "供應商應付帳款管理", "營業費用與薪資撥款"],
    href: "/finance",
    cta: "前往財務管理",
    bg: "bg-px-sky",
  },
];

export default function HomePage() {
  const { snapshot, loading, notice, clearNotice } = useErpData();
  const [activeTab, setActiveTab] = useState(0);
  const currentModule = MODULES[activeTab];

  const kpis = snapshot?.kpis;
  const products = snapshot?.tables.products ?? [];
  const batches = snapshot?.tables.product_batches ?? [];
  const inventory = snapshot?.tables.inventory ?? [];

  return (
    <div id="top">
      {/* Editorial Hero */}
      <section className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-[4.2%] sm:pt-8">
        <NoticeBanner notice={notice} onClose={clearNotice} />

        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-widest text-px-ink/80">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#34a853]" />
            PX MART ENTERPRISE RESOURCE PLANNING
          </span>
          <span>TAIPEI, TAIWAN · 營運總部暨全台門市 ↗︎</span>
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
            <div className="text-xl sm:text-3xl">全通路</div>
            <div className="text-xs sm:text-sm">營運整合平台</div>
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
                全聯福利中心 · 門市暨總部作業平台 <span>↗︎</span>
              </span>
              <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-px-ink sm:text-4xl">
                銷售、庫存、人資、財務，
                <br />
                四大事業核心即時連動。
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                一站式整合門市 POS 與全聯小時達銷售、生鮮冷鏈批號庫存、門市排班跨店支援與企業財務帳務管理，即時掌握各店營收、庫存與金流動向。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/marketing" className="px-btn bg-px-yellow text-xs sm:text-sm">
                銷售行銷 ↗︎
              </Link>
              <Link href="/production" className="px-btn bg-px-mint text-xs sm:text-sm">
                生產庫存 ↗︎
              </Link>
              <Link href="/hr" className="px-btn bg-px-periwinkle text-xs sm:text-sm">
                人力資源 ↗︎
              </Link>
              <Link href="/finance" className="px-btn px-btn-navy text-xs sm:text-sm">
                財務管理 ↗︎
              </Link>
            </div>
          </div>

          {/* Balanced 4-Module Quick Overview Card */}
          <aside className="rounded-xl border-[1.5px] border-px-ink bg-px-ice p-6 shadow-brutal sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-px-ink/25 pb-4">
              <div className="text-2xl font-bold tracking-tight text-px-navy sm:text-3xl">
                全系統即時營運指標
              </div>
              <span className="font-mono text-xs font-semibold text-px-ink/75">
                OPERATIONS OVERVIEW
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:gap-5">
              <div className="rounded-lg border border-px-ink/20 bg-white/85 p-3.5">
                <dt className="text-xs text-neutral-600">銷售行銷 · 門市累計營收</dt>
                <dd className="mt-1 text-xl font-bold text-px-navy">
                  {loading ? "載入中..." : formatNtd(kpis?.total_sales_revenue ?? 0)}
                </dd>
              </div>
              <div className="rounded-lg border border-px-ink/20 bg-white/85 p-3.5">
                <dt className="text-xs text-neutral-600">生產庫存 · 在庫商品總量</dt>
                <dd className="mt-1 text-xl font-bold text-px-ink">
                  {loading ? "載入中..." : `${kpis?.total_inventory_units ?? 0} 件`}
                </dd>
              </div>
              <div className="rounded-lg border border-px-ink/20 bg-white/85 p-3.5">
                <dt className="text-xs text-neutral-600">人力資源 · 在職門市人員</dt>
                <dd className="mt-1 text-xl font-bold text-px-ink">
                  {loading ? "載入中..." : `${kpis?.active_employees_count ?? 0} 位`}
                </dd>
              </div>
              <div className="rounded-lg border border-px-ink/20 bg-white/85 p-3.5">
                <dt className="text-xs text-neutral-600">財務管理 · 未付應付帳款</dt>
                <dd className="mt-1 text-xl font-bold text-px-red">
                  {loading ? "載入中..." : formatNtd(kpis?.total_ap_outstanding ?? 0)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-px-ink/25 pt-4">
              <span className="text-xs font-medium text-px-ink/80">
                全聯台北大安店 · 台北信義店 · 總公司即時同步中
              </span>
              <Link href="/integration" className="text-sm font-bold text-px-navy underline underline-offset-4">
                查看跨部門作業流程 ↗︎
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Ticker Strip */}
      <div className="px-ticker" aria-hidden="true">
        <div className="px-ticker-track">
          <span className="mx-5">PX MART ERP ✳︎ 銷售 POS 與小時達 ↗︎ 生鮮冷鏈庫存 {"{ }"} 門市排班與跨店支援 ✳︎ 門市日結對帳與財務總帳 ↗︎ 惜食光即期優惠 {"{ }"} 供應商採購驗收 ✳︎</span>
          <span className="mx-5">PX MART ERP ✳︎ 銷售 POS 與小時達 ↗︎ 生鮮冷鏈庫存 {"{ }"} 門市排班與跨店支援 ✳︎ 門市日結對帳與財務總帳 ↗︎ 惜食光即期優惠 {"{ }"} 供應商採購驗收 ✳︎</span>
        </div>
      </div>

      {/* Section 01: Interactive 4-Module Switcher */}
      <section className="border-b-[1.5px] border-px-ink bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-[6.7%]">
          <div className="px-section-label mb-5 text-px-ink/70">01 / ENTERPRISE MODULES</div>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
              四大營運中心，<br className="hidden sm:inline" />
              全流程無縫串接<span className="text-px-navy">。</span>
            </h2>
            <p className="max-w-md text-sm text-neutral-600">
              點選下方分頁查看各部門核心作業內容，並可直接進入對應模組操作系統功能。
            </p>
          </div>

          <div role="tablist" aria-label="選擇系統模組" className="grid grid-cols-2 gap-2 sm:flex sm:gap-2 sm:border-b-[1.5px] sm:border-px-ink">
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
                {currentModule.features.map((feat) => (
                  <span
                    key={feat}
                    className="rounded-lg border border-px-ink/40 bg-white/85 px-3 py-1 text-xs font-semibold text-px-ink"
                  >
                    {feat}
                  </span>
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
                  DEPARTMENT WORKFLOW
                </div>
                <div className="mt-2 text-lg font-bold">{currentModule.title}</div>
                <ul className="mt-3 space-y-2 text-xs text-neutral-700">
                  {currentModule.features.map((feat) => (
                    <li key={feat}>• {feat}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: PX Mart Featured Products & Inventory */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-[6.7%] sm:py-16">
        <div className="px-section-label mb-4 text-px-ink/70">02 / STORE MERCHANDISE & STOCK</div>
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            全聯主力商品與門市即時庫存
          </h2>
          <Link href="/marketing" className="text-sm font-bold text-px-navy underline underline-offset-4">
            前往門市收銀結帳 ↗︎
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {products.slice(0, 5).map((prod) => {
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
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-px-ink bg-white/95 px-2.5 py-0.5 text-[10px] font-bold">
                    {labelZh(prod.storage_type)}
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
                      <span className="text-neutral-600">進貨成本</span>
                      <span className="font-semibold">
                        {latestBatch ? formatNtd(latestBatch.unit_cost) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">門市庫存</span>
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
