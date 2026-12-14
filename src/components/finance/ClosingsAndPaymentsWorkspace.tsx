"use client";

import Image from "next/image";
import { useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getProductImage, getStoreLabel, roundMoney, todayDate } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { FinanceSubNav } from "@/components/finance/FinanceSubNav";

export function ClosingsAndPaymentsWorkspace() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();

  const closings = snapshot?.tables.store_daily_closings ?? [];
  const salesPayments = snapshot?.tables.sales_payments ?? [];
  const orders = snapshot?.tables.sales_orders ?? [];
  const orderItems = snapshot?.tables.sales_order_items ?? [];
  const products = snapshot?.tables.products ?? [];
  const employees = snapshot?.tables.employees ?? [];

  const [storeId, setStoreId] = useState("STORE-TPE-001");
  const [businessDate, setBusinessDate] = useState(todayDate());
  const [openingCash, setOpeningCash] = useState(10000);
  const [systemCash, setSystemCash] = useState(11250);
  const [countedCash, setCountedCash] = useState(11250);
  const [systemCard, setSystemCard] = useState(270);
  const [actualCard, setActualCard] = useState(270);
  const [systemEpay, setSystemEpay] = useState(128.2);
  const [actualEpay, setActualEpay] = useState(128.2);
  const [methodFilter, setMethodFilter] = useState<string>("ALL");

  const cashDiff = roundMoney(countedCash - systemCash);
  const hasVariance =
    cashDiff !== 0 ||
    roundMoney(actualCard - systemCard) !== 0 ||
    roundMoney(actualEpay - systemEpay) !== 0;

  const filteredPayments = salesPayments.filter(
    (p) => methodFilter === "ALL" || p.payment_method === methodFilter
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.2%]">
      <NoticeBanner notice={notice} onClose={clearNotice} />
      <FinanceSubNav />

      {/* Finance KPIs */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="px-card bg-px-ice p-4">
          <div className="font-mono text-[11px] font-bold text-px-navy">SALES COLLECTED</div>
          <div className="mt-1 text-2xl font-bold text-px-navy">
            {formatNtd(snapshot?.kpis.total_sales_collected ?? 0)}
          </div>
          <div className="mt-1 text-xs text-neutral-600">來自 sales_payments 實收淨額</div>
        </div>
        <div className="px-card bg-px-mint p-4">
          <div className="font-mono text-[11px] font-bold">POSTED VOUCHERS</div>
          <div className="mt-1 text-2xl font-bold">{snapshot?.kpis.posted_vouchers_count ?? 0} 張</div>
          <div className="mt-1 text-xs text-neutral-700">借貸平衡已過帳總帳傳票</div>
        </div>
        <div className="px-card bg-px-yellow p-4">
          <div className="font-mono text-[11px] font-bold">PENDING CLOSINGS</div>
          <div className="mt-1 text-2xl font-bold">{snapshot?.kpis.pending_closings_count ?? 0} 筆</div>
          <div className="mt-1 text-xs text-neutral-700">待店長／財務覆核門市日結</div>
        </div>
        <div className="px-card bg-px-blush p-4">
          <div className="font-mono text-[11px] font-bold text-px-red">AP OUTSTANDING</div>
          <div className="mt-1 text-2xl font-bold text-px-red">
            {formatNtd(snapshot?.kpis.total_ap_outstanding ?? 0)}
          </div>
          <div className="mt-1 text-xs text-neutral-700">供應商未付應付帳款餘額</div>
        </div>
      </div>

      {/* Store Daily Closing Form + List */}
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="px-card p-6">
          <div className="px-section-label text-px-navy font-bold">01 / DAILY CLOSING RECONCILIATION</div>
          <h2 className="mt-1 text-xl font-bold">新增門市日結對帳（store_daily_closings）</h2>
          <p className="mt-1 text-xs text-neutral-600">
            公式：<code className="font-mono">cash_difference = counted_cash_amount - system_cash_amount</code>。若有短溢差自動標記{" "}
            <code className="font-mono">PENDING_REVIEW</code>。
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/finance", {
                action: "create_closing",
                payload: {
                  store_id: storeId,
                  business_date: businessDate,
                  opening_cash_amount: Number(openingCash),
                  system_cash_amount: Number(systemCash),
                  counted_cash_amount: Number(countedCash),
                  system_card_amount: Number(systemCard),
                  actual_card_amount: Number(actualCard),
                  system_e_payment_amount: Number(systemEpay),
                  actual_e_payment_amount: Number(actualEpay),
                  closed_by: "EMP-003",
                },
              });
            }}
            className="mt-4 space-y-3 text-xs"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-bold">門市代碼</label>
                <select value={storeId} onChange={(e) => setStoreId(e.target.value)} className="px-input">
                  <option value="STORE-TPE-001">{getStoreLabel("STORE-TPE-001")}</option>
                  <option value="STORE-TPE-002">{getStoreLabel("STORE-TPE-002")}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">營業日期</label>
                <input type="date" value={businessDate} onChange={(e) => setBusinessDate(e.target.value)} className="px-input" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block font-bold">期初備用金</label>
                <input type="number" step="0.01" value={openingCash} onChange={(e) => setOpeningCash(Number(e.target.value))} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">系統應有現金</label>
                <input type="number" step="0.01" value={systemCash} onChange={(e) => setSystemCash(Number(e.target.value))} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">實際清點現金</label>
                <input type="number" step="0.01" value={countedCash} onChange={(e) => setCountedCash(Number(e.target.value))} className="px-input" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-bold">系統 / 實刷 信用卡</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" step="0.01" value={systemCard} onChange={(e) => setSystemCard(Number(e.target.value))} className="px-input" />
                  <input type="number" step="0.01" value={actualCard} onChange={(e) => setActualCard(Number(e.target.value))} className="px-input" />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold">系統 / 對帳 PX Pay</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" step="0.01" value={systemEpay} onChange={(e) => setSystemEpay(Number(e.target.value))} className="px-input" />
                  <input type="number" step="0.01" value={actualEpay} onChange={(e) => setActualEpay(Number(e.target.value))} className="px-input" />
                </div>
              </div>
            </div>

            <div
              className={`flex items-center justify-between rounded-xl border border-px-ink px-4 py-2.5 font-bold ${
                hasVariance ? "bg-px-yellow" : "bg-px-mint"
              }`}
            >
              <span>現金短溢額：{formatNtd(cashDiff)}</span>
              <span className="font-mono text-[11px]">
                {hasVariance ? "⚠︎ 存在差異 → PENDING_REVIEW" : "✓ 帳實相符 → 自動 CLOSED 並立傳票"}
              </span>
            </div>

            <button type="submit" disabled={busy} className="px-btn px-btn-navy w-full">
              提交門市日結單 ↗︎
            </button>
          </form>
        </section>

        {/* Daily Closing Table */}
        <section className="px-card overflow-hidden">
          <div className="border-b-[1.5px] border-px-ink bg-px-paper px-5 py-3.5">
            <h3 className="font-bold">門市日結與覆核清單</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-px-ink/30 bg-px-ice/60 font-mono">
                <tr>
                  <th className="px-4 py-2.5">門市 / 日期</th>
                  <th className="px-4 py-2.5 text-right">現金(實/系)</th>
                  <th className="px-4 py-2.5 text-right">短溢差</th>
                  <th className="px-4 py-2.5 text-right">刷卡+電支</th>
                  <th className="px-4 py-2.5">狀態 / 覆核</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {closings.map((c) => {
                  const closer = employees.find((e) => e.id === c.closed_by)?.name ?? c.closed_by;
                  return (
                    <tr key={c.id} className="hover:bg-px-paper/50">
                      <td className="px-4 py-3">
                        <div className="font-bold">{getStoreLabel(c.store_id)}</div>
                        <div className="font-mono text-[10px] text-neutral-500">
                          {c.business_date} · 經手 {closer}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        {formatNtd(c.counted_cash_amount)} / {formatNtd(c.system_cash_amount)}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono font-bold ${
                          c.cash_difference !== 0 ? "text-px-red" : "text-px-ink"
                        }`}
                      >
                        {c.cash_difference}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        {formatNtd(c.actual_card_amount + c.actual_e_payment_amount)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full border border-px-ink px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                              c.closing_status === "CLOSED" ? "bg-px-mint" : "bg-px-yellow"
                            }`}
                          >
                            {c.closing_status}
                          </span>
                          {c.closing_status !== "CLOSED" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                mutate("/api/finance", {
                                  action: "review_closing",
                                  id: c.id,
                                  reviewer_id: "EMP-001",
                                })
                              }
                              className="rounded border border-px-ink bg-px-navy px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              覆核入帳
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Sales Payments with Product Previews */}
      <section className="px-card mt-8 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-px-ink bg-px-paper px-5 py-3.5">
          <div>
            <span className="px-section-label text-px-navy font-bold">02 / SALES PAYMENTS LEDGER</span>
            <h2 className="text-lg font-bold">銷售收款與訂單商品對帳明細（sales_payments）</h2>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {["ALL", "PX_PAY", "CREDIT_CARD", "CASH", "E_PAYMENT"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethodFilter(m)}
                className={`rounded-full border border-px-ink px-3 py-1 font-mono font-bold ${
                  methodFilter === m ? "bg-px-navy text-white" : "bg-white hover:bg-px-ice"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-px-ink/30 bg-px-ice/60 font-mono">
              <tr>
                <th className="px-4 py-2.5">收款編號</th>
                <th className="px-4 py-2.5">關聯訂單與全聯商品</th>
                <th className="px-4 py-2.5">收款方式</th>
                <th className="px-4 py-2.5">交易序號</th>
                <th className="px-4 py-2.5 text-right">金額</th>
                <th className="px-4 py-2.5">狀態 / 時間</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredPayments.map((sp) => {
                const order = orders.find((o) => o.id === sp.order_id);
                const items = orderItems.filter((i) => i.order_id === sp.order_id);
                const firstProd = products.find((p) => p.id === items[0]?.product_id);
                return (
                  <tr key={sp.id} className="hover:bg-px-paper/50">
                    <td className="px-4 py-3 font-mono font-bold text-px-navy">{sp.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {firstProd && (
                          <Image
                            src={getProductImage(firstProd.id)}
                            alt={firstProd.name}
                            width={34}
                            height={34}
                            className="h-8 w-8 rounded border border-px-ink object-cover"
                          />
                        )}
                        <div>
                          <div className="font-bold">
                            {firstProd?.name ?? sp.order_id}{" "}
                            {items.length > 1 ? `等 ${items.length} 件` : ""}
                          </div>
                          <div className="font-mono text-[10px] text-neutral-500">
                            {sp.order_id} · {order?.channel ?? "POS"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-px-ink bg-px-sky px-2.5 py-0.5 font-mono text-[10px] font-bold">
                        {sp.payment_method}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-neutral-600">{sp.transaction_reference}</td>
                    <td className="px-4 py-3 text-right font-bold text-px-navy">
                      {sp.transaction_type === "REFUND" ? "-" : ""}
                      {formatNtd(sp.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-px-ink bg-px-mint px-2 py-0.5 font-mono text-[10px] font-bold">
                        {sp.payment_status}
                      </span>
                      <div className="mt-0.5 font-mono text-[10px] text-neutral-500">{sp.paid_at}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
