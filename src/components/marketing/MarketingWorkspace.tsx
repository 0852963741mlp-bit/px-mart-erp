"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getProductImage, getStoreLabel, roundMoney } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";

export function MarketingWorkspace() {
  const { snapshot, loading, busy, notice, clearNotice, mutate } = useErpData();

  const [storeId, setStoreId] = useState("STORE-TPE-001");
  const [channel, setChannel] = useState<"POS_STORE" | "PX_GO_DELIVERY">("POS_STORE");
  const [memberId, setMemberId] = useState("MEM-880123");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CREDIT_CARD" | "PX_PAY" | "E_PAYMENT">("PX_PAY");
  const [selectedInvId, setSelectedInvId] = useState("");
  const [qty, setQty] = useState(1);
  const [selectedPromoId, setSelectedPromoId] = useState("PROMO-XSG-60");

  // Scrap form state
  const [scrapInvId, setScrapInvId] = useState("");
  const [scrapQty, setScrapQty] = useState(1);
  const [scrapReason, setScrapReason] = useState("過期報廢（冷藏鮮度到期）");

  // New Promo state
  const [promoName, setPromoName] = useState("生鮮週末滿百 85 折");
  const [promoType, setPromoType] = useState<"DISCOUNT_RATE" | "BOGO" | "POINTS_MULTIPLIER">("DISCOUNT_RATE");
  const [promoValue, setPromoValue] = useState(0.85);

  const products = snapshot?.tables.products ?? [];
  const batches = snapshot?.tables.product_batches ?? [];
  const inventory = snapshot?.tables.inventory ?? [];
  const promotions = snapshot?.tables.promotions ?? [];
  const orders = snapshot?.tables.sales_orders ?? [];
  const orderItems = snapshot?.tables.sales_order_items ?? [];
  const scraps = snapshot?.tables.scrap_records ?? [];

  const salesFloorOptions = useMemo(() => {
    return inventory
      .filter((i) => i.store_id === storeId && i.storage_location === "SALES_FLOOR" && i.quantity > 0)
      .map((inv) => {
        const batch = batches.find((b) => b.id === inv.batch_id);
        const prod = products.find((p) => p.id === batch?.product_id);
        return { inv, batch, prod };
      })
      .filter((x) => x.batch && x.prod);
  }, [inventory, batches, products, storeId]);

  const activeInvOption =
    salesFloorOptions.find((x) => x.inv.id === selectedInvId) ?? salesFloorOptions[0];

  const allStoreInvOptions = useMemo(() => {
    return inventory
      .filter((i) => i.store_id === storeId && i.quantity > 0)
      .map((inv) => {
        const batch = batches.find((b) => b.id === inv.batch_id);
        const prod = products.find((p) => p.id === batch?.product_id);
        return { inv, batch, prod };
      })
      .filter((x) => x.batch && x.prod);
  }, [inventory, batches, products, storeId]);

  const activeScrapOption =
    allStoreInvOptions.find((x) => x.inv.id === scrapInvId) ?? allStoreInvOptions[0];

  const previewUnitPrice = useMemo(() => {
    if (!activeInvOption?.prod) return 0;
    const promo = promotions.find((p) => p.id === selectedPromoId && p.is_active);
    if (promo && promo.promo_type === "DISCOUNT_RATE") {
      return roundMoney(activeInvOption.prod.selling_price * promo.discount_value);
    }
    return activeInvOption.prod.selling_price;
  }, [activeInvOption, promotions, selectedPromoId]);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!activeInvOption) return;
    await mutate("/api/marketing", {
      action: "checkout",
      payload: {
        store_id: storeId,
        channel,
        member_id: memberId.trim() || null,
        payment_method: paymentMethod,
        items: [
          {
            inventory_id: activeInvOption.inv.id,
            quantity: Number(qty),
            applied_promo_id: selectedPromoId || null,
          },
        ],
      },
    });
  }

  async function handleScrap(e: React.FormEvent) {
    e.preventDefault();
    if (!activeScrapOption) return;
    await mutate("/api/marketing", {
      action: "scrap",
      payload: {
        store_id: storeId,
        inventory_id: activeScrapOption.inv.id,
        scrap_qty: Number(scrapQty),
        reason: scrapReason,
      },
    });
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.2%]">
      <NoticeBanner notice={notice} onClose={clearNotice} />

      {/* Header Banner */}
      <div className="mb-7 rounded-2xl border-[1.5px] border-px-ink bg-px-yellow p-6 shadow-brutal">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="px-section-label font-bold text-px-ink/80">
              MARKETING MODULE · 4 TABLES · 32 COLUMNS
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              銷售與行銷模組（POS / 小時達 · 惜食光 · 商品報廢）
            </h1>
            <p className="mt-1.5 text-sm text-neutral-800">
              結帳自動扣減 <code className="rounded bg-white/80 px-1 font-mono">inventory</code> 並拋轉財務{" "}
              <code className="rounded bg-white/80 px-1 font-mono">sales_payments</code> 與傳票；報廢嚴格以{" "}
              <code className="rounded bg-white/80 px-1 font-mono">product_batches.unit_cost</code> 計算損失。
            </p>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full border border-px-ink bg-white px-3 py-1 text-xs font-bold">
              累積營業額 {formatNtd(snapshot?.kpis.total_sales_revenue ?? 0)}
            </span>
            <span className="rounded-full border border-px-ink bg-white px-3 py-1 text-xs font-bold text-px-red">
              報廢成本 {formatNtd(snapshot?.kpis.total_scrap_loss ?? 0)}
            </span>
          </div>
        </div>
      </div>

      {/* POS Checkout + Scrap Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* POS / PX Go Checkout */}
        <section className="px-card p-6">
          <div className="px-section-label text-px-navy font-bold">01 / POS & PX GO CHECKOUT</div>
          <h2 className="mt-1 text-xl font-bold">門市 POS / 小時達結帳台</h2>

          <form onSubmit={handleCheckout} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">門市代碼 (store_id)</label>
                <select
                  value={storeId}
                  onChange={(e) => setStoreId(e.target.value)}
                  className="px-input"
                >
                  <option value="STORE-TPE-001">{getStoreLabel("STORE-TPE-001")}</option>
                  <option value="STORE-TPE-002">{getStoreLabel("STORE-TPE-002")}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">結帳通路 (channel)</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as "POS_STORE" | "PX_GO_DELIVERY")}
                  className="px-input"
                >
                  <option value="POS_STORE">POS_STORE (實體門市收銀)</option>
                  <option value="PX_GO_DELIVERY">PX_GO_DELIVERY (全聯小時達)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">賣場商品與批號 (SALES_FLOOR)</label>
              <select
                value={activeInvOption?.inv.id ?? ""}
                onChange={(e) => setSelectedInvId(e.target.value)}
                className="px-input"
              >
                {salesFloorOptions.map(({ inv, batch, prod }) => (
                  <option key={inv.id} value={inv.id}>
                    {prod!.name} · 批號 {batch!.batch_number} · 效期 {batch!.expiry_date} · 餘 {inv.quantity} {prod!.unit}
                  </option>
                ))}
              </select>
            </div>

            {activeInvOption?.prod && activeInvOption.batch && (
              <div className="flex items-center gap-3 rounded-xl border border-px-ink/30 bg-px-paper/60 p-3">
                <Image
                  src={getProductImage(activeInvOption.prod.id)}
                  alt={activeInvOption.prod.name}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-lg border border-px-ink object-cover"
                />
                <div className="text-xs">
                  <div className="font-bold text-sm">{activeInvOption.prod.name}</div>
                  <div className="text-neutral-600">
                    原價 {formatNtd(activeInvOption.prod.selling_price)} · 折後單價{" "}
                    <strong className="text-px-navy">{formatNtd(previewUnitPrice)}</strong>
                  </div>
                  <div className="font-mono text-[11px] text-neutral-500">
                    批號效期：{activeInvOption.batch.expiry_date} · 賣場庫存：{activeInvOption.inv.quantity}
                  </div>
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold">購買數量</label>
                <input
                  type="number"
                  min={1}
                  max={activeInvOption?.inv.quantity ?? 10}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="px-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">套用促銷活動</label>
                <select
                  value={selectedPromoId}
                  onChange={(e) => setSelectedPromoId(e.target.value)}
                  className="px-input"
                >
                  <option value="">不套用折扣</option>
                  {promotions
                    .filter((p) => p.is_active && p.promo_type !== "POINTS_MULTIPLIER")
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">付款方式 (拋轉財務)</label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as "CASH" | "CREDIT_CARD" | "PX_PAY" | "E_PAYMENT")
                  }
                  className="px-input"
                >
                  <option value="PX_PAY">PX_PAY (PX Pay)</option>
                  <option value="CASH">CASH (現金)</option>
                  <option value="CREDIT_CARD">CREDIT_CARD (信用卡)</option>
                  <option value="E_PAYMENT">E_PAYMENT (全支付/電支)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">會員代碼 (member_id，空值不累點)</label>
              <input
                type="text"
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                placeholder="例如 MEM-880123"
                className="px-input"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-px-ink bg-px-ice px-4 py-3 text-sm">
              <span>實收總金額（含惜食光試算）</span>
              <span className="text-lg font-bold text-px-navy">
                {formatNtd(roundMoney(previewUnitPrice * qty))}
              </span>
            </div>

            <button type="submit" disabled={busy || loading || !activeInvOption} className="px-btn px-btn-navy w-full">
              確認結帳 → 扣庫存並拋轉財務傳票 ↗︎
            </button>
          </form>
        </section>

        {/* Fresh Scrap Form */}
        <section className="px-card p-6">
          <div className="px-section-label text-px-red font-bold">02 / SCRAP RECORDS & COST LOSS</div>
          <h2 className="mt-1 text-xl font-bold">生鮮／即期品報廢單</h2>
          <p className="mt-1 text-xs text-neutral-600">
            依全聯規定：<code className="font-mono">cost_loss = scrap_qty × product_batches.unit_cost</code>（不可使用售價計算損失）。
          </p>

          <form onSubmit={handleScrap} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold">選擇報廢門市庫存批號</label>
              <select
                value={activeScrapOption?.inv.id ?? ""}
                onChange={(e) => setScrapInvId(e.target.value)}
                className="px-input"
              >
                {allStoreInvOptions.map(({ inv, batch, prod }) => (
                  <option key={inv.id} value={inv.id}>
                    [{inv.storage_location}] {prod!.name} · 批號 {batch!.batch_number} · 進價 NT${batch!.unit_cost} · 餘 {inv.quantity}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">報廢數量 (scrap_qty)</label>
                <input
                  type="number"
                  min={1}
                  max={activeScrapOption?.inv.quantity ?? 10}
                  value={scrapQty}
                  onChange={(e) => setScrapQty(Number(e.target.value))}
                  className="px-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">預估進價損失 (cost_loss)</label>
                <div className="px-input bg-px-blush font-bold text-px-red">
                  {formatNtd(roundMoney((activeScrapOption?.batch?.unit_cost ?? 0) * scrapQty))}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">報廢原因 (reason)</label>
              <input
                type="text"
                value={scrapReason}
                onChange={(e) => setScrapReason(e.target.value)}
                className="px-input"
              />
            </div>

            <button type="submit" disabled={busy || loading || !activeScrapOption} className="px-btn px-btn-dark w-full">
              提交報廢單 → 扣減庫存並立帳財務報廢損失 ↗︎
            </button>
          </form>

          {/* Active Promotions */}
          <div className="mt-6 border-t-[1.5px] border-px-ink/20 pt-5">
            <h3 className="text-sm font-bold">促銷規則管理（promotions）</h3>
            <div className="mt-2.5 space-y-2">
              {promotions.map((promo) => (
                <div
                  key={promo.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-px-ink/30 bg-px-paper/60 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-bold">{promo.name}</div>
                    <div className="font-mono text-[11px] text-neutral-600">
                      {promo.promo_type} · 數值 {promo.discount_value}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => mutate("/api/marketing", { action: "toggle_promo", id: promo.id })}
                    className={`rounded-full border border-px-ink px-3 py-1 font-bold ${
                      promo.is_active ? "bg-px-mint" : "bg-white text-neutral-500"
                    }`}
                  >
                    {promo.is_active ? "啟用中" : "已停用"}
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void mutate("/api/marketing", {
                  action: "create_promo",
                  payload: {
                    name: promoName,
                    promo_type: promoType,
                    discount_value: Number(promoValue),
                    target_condition: "門市指定生鮮／烘焙商品",
                    start_date: "2026-12-01 00:00:00",
                    end_date: "2026-12-31 23:59:59",
                  },
                });
              }}
              className="mt-3 grid grid-cols-[1fr_120px_70px_70px] gap-2 text-xs"
            >
              <input type="text" value={promoName} onChange={(e) => setPromoName(e.target.value)} placeholder="新促銷活動名稱" className="px-input" />
              <select value={promoType} onChange={(e) => setPromoType(e.target.value as "DISCOUNT_RATE" | "BOGO" | "POINTS_MULTIPLIER")} className="px-input">
                <option value="DISCOUNT_RATE">打折</option>
                <option value="BOGO">買一送一</option>
                <option value="POINTS_MULTIPLIER">點數倍率</option>
              </select>
              <input type="number" step="0.05" value={promoValue} onChange={(e) => setPromoValue(Number(e.target.value))} className="px-input" />
              <button type="submit" disabled={busy} className="rounded-lg border border-px-ink bg-px-navy font-bold text-white">
                新增
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Recent Sales Orders + Scrap History */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="px-card overflow-hidden">
          <div className="border-b-[1.5px] border-px-ink bg-px-paper px-5 py-3.5">
            <h3 className="font-bold">銷售訂單紀錄（sales_orders & sales_order_items）</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-px-ink/30 bg-px-ice/60 font-mono">
                <tr>
                  <th className="px-4 py-2.5">訂單編號</th>
                  <th className="px-4 py-2.5">通路 / 商品</th>
                  <th className="px-4 py-2.5 text-right">原價</th>
                  <th className="px-4 py-2.5 text-right">折扣</th>
                  <th className="px-4 py-2.5 text-right">實收</th>
                  <th className="px-4 py-2.5 text-right">點數</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {orders.map((ord) => {
                  const items = orderItems.filter((i) => i.order_id === ord.id);
                  const firstProd = products.find((p) => p.id === items[0]?.product_id);
                  return (
                    <tr key={ord.id} className="hover:bg-px-paper/50">
                      <td className="px-4 py-3 font-mono font-bold text-px-navy">{ord.id}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {firstProd && (
                            <Image
                              src={getProductImage(firstProd.id)}
                              alt={firstProd.name}
                              width={32}
                              height={32}
                              className="h-8 w-8 rounded border border-px-ink object-cover"
                            />
                          )}
                          <div>
                            <div className="font-semibold">
                              {firstProd?.name ?? "門市商品"} {items.length > 1 ? `等 ${items.length} 項` : ""}
                            </div>
                            <div className="font-mono text-[10px] text-neutral-500">
                              {ord.channel} · {ord.member_id ?? "非會員"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">{formatNtd(ord.subtotal_amount)}</td>
                      <td className="px-4 py-3 text-right text-px-red">-{formatNtd(ord.discount_amount)}</td>
                      <td className="px-4 py-3 text-right font-bold">{formatNtd(ord.final_amount)}</td>
                      <td className="px-4 py-3 text-right font-mono">{ord.earned_points} pts</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="px-card overflow-hidden">
          <div className="border-b-[1.5px] border-px-ink bg-px-blush px-5 py-3.5">
            <h3 className="font-bold">報廢損失紀錄（scrap_records）</h3>
          </div>
          <div className="divide-y divide-neutral-200 p-4">
            {scraps.map((s) => {
              const prod = products.find((p) => p.id === s.product_id);
              return (
                <div key={s.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2.5">
                    {prod && (
                      <Image
                        src={getProductImage(prod.id)}
                        alt={prod.name}
                        width={36}
                        height={36}
                        className="h-9 w-9 rounded border border-px-ink object-cover"
                      />
                    )}
                    <div className="text-xs">
                      <div className="font-bold">{prod?.name ?? s.product_id}</div>
                      <div className="text-neutral-600">
                        {s.scrap_qty} 件 · {s.reason}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs font-bold text-px-red">
                    -{formatNtd(s.cost_loss)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
