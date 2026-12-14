"use client";

import Link from "next/link";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";

const FLOWS = [
  {
    no: "FLOW 01",
    title: "POS / 小時達結帳（含惜食光優惠）",
    from: "銷售與行銷",
    to: "生產庫存 · 財務管理 · 人力資源",
    summary: "門市收銀完成後自動扣減賣場陳列庫存，即時建立銷售收款明細與銷貨傳票，並提供尖峰時段單量給排班參考。",
    href: "/marketing",
    color: "bg-px-yellow",
  },
  {
    no: "FLOW 02",
    title: "生鮮／即期品報廢損失認列",
    from: "銷售與行銷",
    to: "生產庫存 · 財務管理",
    summary: "門市登記報廢數量後，依商品批號進貨單價計算成本損失，同步扣減庫存並自動產生報廢損失傳票。",
    href: "/marketing",
    color: "bg-px-blush",
  },
  {
    no: "FLOW 03",
    title: "門市採購 → 驗收 → 入庫 → 應付帳款",
    from: "生產與庫存",
    to: "財務管理",
    summary: "供應商到貨驗收合格入庫後，自動依照允收數量與進價建立應付帳款發票，供財務沖銷付款。",
    href: "/production",
    color: "bg-px-mint",
  },
  {
    no: "FLOW 04",
    title: "庫存盤點與盤盈虧帳務調整",
    from: "生產與庫存",
    to: "財務管理",
    summary: "主管核准門市盤點差異後，自動調整帳面庫存並依進價成本認列盤盈收入或盤損費用傳票。",
    href: "/production",
    color: "bg-px-mint",
  },
  {
    no: "FLOW 05",
    title: "排班 → 出勤支援 → 薪資撥款",
    from: "人力資源",
    to: "財務管理",
    summary: "人資試算正職與計時薪資並確認清冊後，拋轉財務中心執行銀行轉帳撥款並入帳薪資費用。",
    href: "/hr",
    color: "bg-px-periwinkle",
  },
  {
    no: "FLOW 06",
    title: "門市日結對帳與會計期間關帳",
    from: "財務管理",
    to: "全公司帳務控管",
    summary: "彙總門市每日現金、信用卡與電子支付收款，覆核現金短溢後自動立帳，並支援月結期間關帳鎖定。",
    href: "/finance/ledger",
    color: "bg-px-sky",
  },
  {
    no: "FLOW 07",
    title: "營業費用報銷與審核撥款",
    from: "財務管理",
    to: "總帳總表",
    summary: "門市與總公司提出冷鏈維修、耗材等費用申請，經審核付款後自動立帳營業費用傳票。",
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
          ENTERPRISE WORKFLOW INTEGRATION
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
          四大部門跨模組作業流程整合中心
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/85">
          清楚掌握銷售行銷、生產庫存、人力資源與財務管理四大系統之間的資料串接與營運連動，確保門市現場作業與總部財務總帳即時一致。
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/finance/ledger" className="px-btn bg-px-sky text-xs text-px-ink">
            檢視已過帳總帳傳票 ({snapshot?.kpis.posted_vouchers_count ?? 0} 張) ↗︎
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={() => mutate("/api/erp", { action: "reset" })}
            className="px-btn bg-white/15 text-xs text-white border-white/50 hover:bg-white/25"
          >
            恢復預設營運資料
          </button>
        </div>
      </div>

      {/* Ownership Matrix */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="px-card bg-px-yellow p-5">
          <div className="font-mono text-xs font-bold">01 / MARKETING</div>
          <div className="mt-1 text-lg font-bold">銷售與行銷中心</div>
          <div className="mt-2 text-2xl font-bold text-px-navy">
            {formatNtd(snapshot?.kpis.total_sales_revenue ?? 0)}
          </div>
          <div className="mt-2 text-xs text-neutral-700">
            門市 POS 結帳、小時達外送、惜食光優惠與生鮮報廢處理
          </div>
        </div>
        <div className="px-card bg-px-mint p-5">
          <div className="font-mono text-xs font-bold">02 / PRODUCTION</div>
          <div className="mt-1 text-lg font-bold">生產與庫存中心</div>
          <div className="mt-2 text-2xl font-bold text-px-navy">
            {snapshot?.kpis.total_inventory_units ?? 0} 件庫存
          </div>
          <div className="mt-2 text-xs text-neutral-700">
            商品供應商、批號效期追蹤、採購驗收、補貨調撥與庫存盤點
          </div>
        </div>
        <div className="px-card bg-px-periwinkle p-5">
          <div className="font-mono text-xs font-bold">03 / HUMAN RESOURCES</div>
          <div className="mt-1 text-lg font-bold">人力資源中心</div>
          <div className="mt-2 text-2xl font-bold text-px-navy">
            {snapshot?.kpis.active_employees_count ?? 0} 位在職
          </div>
          <div className="mt-2 text-xs text-neutral-700">
            員工名冊、早晚班排班、出勤打卡加班、跨店支援與月結薪資計算
          </div>
        </div>
        <div className="px-card bg-px-sky p-5">
          <div className="font-mono text-xs font-bold">04 / FINANCE</div>
          <div className="mt-1 text-lg font-bold">財務管理中心</div>
          <div className="mt-2 text-2xl font-bold text-px-navy">
            {snapshot?.kpis.posted_vouchers_count ?? 0} 張過帳傳票
          </div>
          <div className="mt-2 text-xs text-neutral-700">
            門市日結對帳、銷售收款、總帳傳票過帳、應付貨款、費用與薪資撥款
          </div>
        </div>
      </section>

      {/* 7 Cross-Module Flows */}
      <section className="px-card p-6">
        <div className="px-section-label text-px-navy font-bold">END-TO-END BUSINESS FLOWS</div>
        <h2 className="mt-1 text-xl font-bold">七大跨部門自動連動流程</h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {FLOWS.map((flow) => (
            <div key={flow.no} className={`rounded-xl border-[1.5px] border-px-ink p-4 shadow-brutal-sm ${flow.color}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold">{flow.no}</span>
                <Link
                  href={flow.href}
                  className="rounded-full border border-px-ink bg-white px-3 py-0.5 text-[11px] font-bold hover:bg-px-navy hover:text-white"
                >
                  前往作業頁面 ↗︎
                </Link>
              </div>
              <h3 className="mt-2 text-base font-bold">{flow.title}</h3>
              <div className="mt-2 space-y-1 text-xs text-neutral-800">
                <div>
                  <strong>連動部門：</strong> {flow.from} → {flow.to}
                </div>
                <div>{flow.summary}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
