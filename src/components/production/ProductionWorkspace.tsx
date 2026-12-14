"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getProductImage, getStoreLabel, todayDate } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";

export function ProductionWorkspace() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();

  const products = snapshot?.tables.products ?? [];
  const suppliers = snapshot?.tables.suppliers ?? [];
  const batches = snapshot?.tables.product_batches ?? [];
  const inventory = snapshot?.tables.inventory ?? [];
  const purchaseOrders = snapshot?.tables.purchase_orders ?? [];
  const receivingRecords = snapshot?.tables.receiving_records ?? [];
  const replenishments = snapshot?.tables.replenishment_records ?? [];
  const stockCounts = snapshot?.tables.stock_counts ?? [];
  const stockCountItems = snapshot?.tables.stock_count_items ?? [];

  // Procurement + Receiving form
  const [supplierId, setSupplierId] = useState("SUP-001");
  const [productId, setProductId] = useState("PROD-MK-002");
  const [orderedQty, setOrderedQty] = useState(50);
  const [acceptedQty, setAcceptedQty] = useState(48);
  const [rejectedQty, setRejectedQty] = useState(2);
  const [unitCost, setUnitCost] = useState(55);
  const [expiryDate, setExpiryDate] = useState("2026-12-26");
  const [rejectionReason, setRejectionReason] = useState("外箱微損退回供應商");

  // Replenishment form
  const warehouseOptions = useMemo(() => {
    return inventory
      .filter((i) => i.storage_location === "WAREHOUSE" && i.quantity > 0)
      .map((inv) => {
        const batch = batches.find((b) => b.id === inv.batch_id);
        const prod = products.find((p) => p.id === batch?.product_id);
        return { inv, batch, prod };
      })
      .filter((x) => x.batch && x.prod);
  }, [inventory, batches, products]);

  const [whInvId, setWhInvId] = useState("");
  const [repQty, setRepQty] = useState(10);
  const activeWh = warehouseOptions.find((x) => x.inv.id === whInvId) ?? warehouseOptions[0];

  // Stock Count form
  const [scInvId, setScInvId] = useState("");
  const [actualQty, setActualQty] = useState(37);
  const [diffReason, setDiffReason] = useState("現場冷藏陳列破損未即時登記");
  const activeScInv = inventory.find((i) => i.id === scInvId) ?? inventory[0];

  // Master data forms (Product & Supplier)
  const [newProdName, setNewProdName] = useState("OFF COFFEE 冰美式");
  const [newProdBarcode, setNewProdBarcode] = useState("4710088991122");
  const [newProdPrice, setNewProdPrice] = useState(35);
  const [newSupName, setNewSupName] = useState("義美食品股份有限公司");
  const [newSupTaxId, setNewSupTaxId] = useState("11768704");
  const [newSupTerms, setNewSupTerms] = useState("月結30天");

  async function handlePurchaseReceive(e: React.FormEvent) {
    e.preventDefault();
    await mutate("/api/production", {
      action: "purchase_receive",
      payload: {
        supplier_id: supplierId,
        store_id: "STORE-TPE-001",
        employee_id: "EMP-002",
        product_id: productId,
        ordered_qty: Number(orderedQty),
        unit_cost: Number(unitCost),
        accepted_qty: Number(acceptedQty),
        rejected_qty: Number(rejectedQty),
        expiry_date: expiryDate || todayDate(),
        rejection_reason: rejectedQty > 0 ? rejectionReason : null,
      },
    });
  }

  async function handleReplenish(e: React.FormEvent) {
    e.preventDefault();
    if (!activeWh) return;
    await mutate("/api/production", {
      action: "replenish",
      payload: {
        store_id: activeWh.inv.store_id,
        warehouse_inventory_id: activeWh.inv.id,
        employee_id: "EMP-003",
        replenishment_qty: Number(repQty),
      },
    });
  }

  async function handleStockCount(e: React.FormEvent) {
    e.preventDefault();
    if (!activeScInv) return;
    await mutate("/api/production", {
      action: "stock_count",
      payload: {
        store_id: activeScInv.store_id,
        employee_id: "EMP-002",
        approved_by: "EMP-001",
        inventory_id: activeScInv.id,
        actual_qty: Number(actualQty),
        difference_reason: diffReason || null,
      },
    });
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.2%]">
      <NoticeBanner notice={notice} onClose={clearNotice} />

      <div className="mb-7 rounded-2xl border-[1.5px] border-px-ink bg-px-mint p-6 shadow-brutal">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="px-section-label font-bold text-px-ink/80">
              PRODUCTION MODULE · 10 TABLES · 76 COLUMNS
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              生產、供應鏈與庫存模組（採購驗收 · FEFO 補貨 · 盤點盤盈虧）
            </h1>
            <p className="mt-1.5 text-sm text-neutral-800">
              嚴格區分 <code className="rounded bg-white/80 px-1 font-mono">product_batches</code>（效期與進價）與{" "}
              <code className="rounded bg-white/80 px-1 font-mono">inventory</code>（倉庫/賣場數量），驗收立應付帳款、盤點拋轉盤盈虧傳票。
            </p>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full border border-px-ink bg-white px-3 py-1 text-xs font-bold">
              總庫存 {snapshot?.kpis.total_inventory_units ?? 0} 件
            </span>
            <span className="rounded-full border border-px-ink bg-white px-3 py-1 text-xs font-bold text-px-navy">
              存貨成本 {formatNtd(snapshot?.kpis.total_inventory_cost_value ?? 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Inventory & Batches Table */}
      <section className="px-card mb-8 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-px-ink bg-px-paper px-5 py-3.5">
          <div>
            <span className="px-section-label text-px-navy font-bold">01 / FEFO INVENTORY & BATCHES</span>
            <h2 className="text-lg font-bold">批號效期與門市庫存分佈（product_batches × inventory）</h2>
          </div>
          <span className="font-mono text-xs text-neutral-600">先到期先出 (FEFO) 排序</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-px-ink/30 bg-px-ice/60 font-mono">
              <tr>
                <th className="px-4 py-2.5">商品</th>
                <th className="px-4 py-2.5">批號 / 門市</th>
                <th className="px-4 py-2.5">儲位</th>
                <th className="px-4 py-2.5">有效期限</th>
                <th className="px-4 py-2.5 text-right">進價 (unit_cost)</th>
                <th className="px-4 py-2.5 text-right">數量</th>
                <th className="px-4 py-2.5 text-right">存貨金額</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {inventory.map((inv) => {
                const batch = batches.find((b) => b.id === inv.batch_id);
                const prod = products.find((p) => p.id === batch?.product_id);
                return (
                  <tr key={inv.id} className="hover:bg-px-paper/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {prod && (
                          <Image
                            src={getProductImage(prod.id)}
                            alt={prod.name}
                            width={34}
                            height={34}
                            className="h-8 w-8 rounded border border-px-ink object-cover"
                          />
                        )}
                        <div>
                          <div className="font-bold">{prod?.name ?? batch?.product_id}</div>
                          <div className="font-mono text-[10px] text-neutral-500">{prod?.storage_type}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-mono font-semibold">{batch?.batch_number}</div>
                      <div className="text-[11px] text-neutral-500">{getStoreLabel(inv.store_id)}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border border-px-ink px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          inv.storage_location === "SALES_FLOOR" ? "bg-px-sky" : "bg-px-yellow"
                        }`}
                      >
                        {inv.storage_location}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">{batch?.expiry_date}</td>
                    <td className="px-4 py-3 text-right">{formatNtd(batch?.unit_cost ?? 0)}</td>
                    <td className="px-4 py-3 text-right font-bold">{inv.quantity}</td>
                    <td className="px-4 py-3 text-right font-bold text-px-navy">
                      {formatNtd((batch?.unit_cost ?? 0) * inv.quantity)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Three Operational Actions: Purchase+Receive, Replenish, Stock Count */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Purchase & Receiving */}
        <section className="px-card p-5">
          <div className="px-section-label text-px-navy font-bold">02 / PROCURE TO RECEIVE</div>
          <h3 className="mt-1 text-lg font-bold">採購到貨驗收（拋轉應付帳款）</h3>
          <form onSubmit={handlePurchaseReceive} className="mt-4 space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-bold">供應商 (suppliers)</label>
              <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="px-input">
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.payment_terms})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold">採購商品 (products)</label>
              <select value={productId} onChange={(e) => setProductId(e.target.value)} className="px-input">
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block font-bold">到貨數</label>
                <input type="number" min={1} value={orderedQty} onChange={(e) => setOrderedQty(Number(e.target.value))} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">允收數</label>
                <input type="number" min={0} value={acceptedQty} onChange={(e) => setAcceptedQty(Number(e.target.value))} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">退貨數</label>
                <input type="number" min={0} value={rejectedQty} onChange={(e) => setRejectedQty(Number(e.target.value))} className="px-input" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-bold">進貨單價 (NT$)</label>
                <input type="number" min={1} value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">批號效期</label>
                <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className="px-input" />
              </div>
            </div>
            {rejectedQty > 0 && (
              <div>
                <label className="mb-1 block font-bold">退貨原因 (必填)</label>
                <input type="text" value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} className="px-input" />
              </div>
            )}
            <button type="submit" disabled={busy} className="px-btn px-btn-navy w-full">
              完成驗收 → 入庫並立應付帳款 ↗︎
            </button>
          </form>
        </section>

        {/* Replenishment */}
        <section className="px-card p-5">
          <div className="px-section-label text-px-navy font-bold">03 / FEFO REPLENISHMENT</div>
          <h3 className="mt-1 text-lg font-bold">倉庫 → 賣場陳列補貨</h3>
          <form onSubmit={handleReplenish} className="mt-4 space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-bold">選擇倉庫 (WAREHOUSE) 批號</label>
              <select value={activeWh?.inv.id ?? ""} onChange={(e) => setWhInvId(e.target.value)} className="px-input">
                {warehouseOptions.map(({ inv, batch, prod }) => (
                  <option key={inv.id} value={inv.id}>
                    {prod!.name} · {batch!.batch_number} · 倉庫餘 {inv.quantity}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold">補貨數量 (replenishment_qty)</label>
              <input
                type="number"
                min={1}
                max={activeWh?.inv.quantity ?? 100}
                value={repQty}
                onChange={(e) => setRepQty(Number(e.target.value))}
                className="px-input"
              />
            </div>
            <button type="submit" disabled={busy || !activeWh} className="px-btn px-btn-dark w-full">
              調撥至賣場 (SALES_FLOOR) →
            </button>
          </form>

          <div className="mt-5 border-t border-neutral-200 pt-3 text-xs">
            <div className="font-bold">最近補貨紀錄 ({replenishments.length})</div>
            <div className="mt-2 space-y-1.5">
              {replenishments.slice(0, 3).map((r) => (
                <div key={r.id} className="flex justify-between rounded bg-px-paper px-2.5 py-1.5 font-mono text-[11px]">
                  <span>{r.batch_id}</span>
                  <span>+{r.replenishment_qty} 件</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stock Count */}
        <section className="px-card p-5">
          <div className="px-section-label text-px-navy font-bold">04 / STOCK COUNT & VARIANCE</div>
          <h3 className="mt-1 text-lg font-bold">門市盤點覆核（拋轉盤盈虧）</h3>
          <form onSubmit={handleStockCount} className="mt-4 space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-bold">盤點庫存項目</label>
              <select value={activeScInv?.id ?? ""} onChange={(e) => setScInvId(e.target.value)} className="px-input">
                {inventory.map((inv) => {
                  const batch = batches.find((b) => b.id === inv.batch_id);
                  const prod = products.find((p) => p.id === batch?.product_id);
                  return (
                    <option key={inv.id} value={inv.id}>
                      [{inv.storage_location}] {prod?.name} · 帳面 {inv.quantity}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-bold">帳面數量</label>
                <div className="px-input bg-px-paper font-bold">{activeScInv?.quantity ?? 0}</div>
              </div>
              <div>
                <label className="mb-1 block font-bold">實盤數量 (actual_qty)</label>
                <input type="number" min={0} value={actualQty} onChange={(e) => setActualQty(Number(e.target.value))} className="px-input" />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-bold">差異原因說明</label>
              <input type="text" value={diffReason} onChange={(e) => setDiffReason(e.target.value)} className="px-input" />
            </div>
            <button type="submit" disabled={busy || !activeScInv} className="px-btn bg-px-yellow w-full">
              核准盤點 → 調帳並拋轉財務傳票 ↗︎
            </button>
          </form>

          <div className="mt-5 border-t border-neutral-200 pt-3 text-xs">
            <div className="font-bold">最近採購與盤點 ({purchaseOrders.length} 採購 / {stockCounts.length} 盤點)</div>
            <div className="mt-2 space-y-1.5">
              {receivingRecords.slice(0, 2).map((rv) => (
                <div key={rv.id} className="flex justify-between rounded bg-px-paper px-2.5 py-1.5 font-mono text-[11px]">
                  <span>驗收 {rv.id}</span>
                  <span>允收 {rv.accepted_qty}/{rv.received_qty}</span>
                </div>
              ))}
              {stockCountItems.slice(0, 2).map((sci) => (
                <div key={sci.id} className="flex justify-between rounded bg-px-blush px-2.5 py-1.5 font-mono text-[11px]">
                  <span>盤點 {sci.stock_count_id}</span>
                  <span>差異 {sci.difference_qty}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Master Data: Products & Suppliers */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="px-card p-5">
          <div className="px-section-label text-px-navy font-bold">05 / PRODUCTS MASTER (products)</div>
          <h3 className="mt-1 text-lg font-bold">商品主檔管理（共 {products.length} 項）</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/production", {
                action: "create_product",
                payload: {
                  barcode: newProdBarcode,
                  name: newProdName,
                  category: "生鮮即食",
                  unit: "杯",
                  storage_type: "CHILLED",
                  shelf_life_days: 3,
                  selling_price: Number(newProdPrice),
                },
              });
            }}
            className="mt-3 grid grid-cols-[1fr_130px_80px_70px] gap-2 text-xs"
          >
            <input type="text" value={newProdName} onChange={(e) => setNewProdName(e.target.value)} placeholder="商品名稱" className="px-input" />
            <input type="text" value={newProdBarcode} onChange={(e) => setNewProdBarcode(e.target.value)} placeholder="條碼" className="px-input" />
            <input type="number" min={1} value={newProdPrice} onChange={(e) => setNewProdPrice(Number(e.target.value))} placeholder="售價" className="px-input" />
            <button type="submit" disabled={busy} className="rounded-lg border border-px-ink bg-px-navy font-bold text-white">
              新增
            </button>
          </form>
        </section>

        <section className="px-card p-5">
          <div className="px-section-label text-px-navy font-bold">06 / SUPPLIERS DIRECTORY (suppliers)</div>
          <h3 className="mt-1 text-lg font-bold">合作供應商名冊（共 {suppliers.length} 家）</h3>
          <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
            {suppliers.map((s) => (
              <span key={s.id} className="rounded-full border border-px-ink bg-px-paper px-3 py-1 font-semibold">
                {s.name} · {s.payment_terms}
              </span>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/production", {
                action: "create_supplier",
                payload: {
                  name: newSupName,
                  tax_id: newSupTaxId,
                  contact_name: "陳專員",
                  phone: "02-2351-9211",
                  address: "台北市大安區信義路二段",
                  payment_terms: newSupTerms,
                },
              });
            }}
            className="mt-3 grid grid-cols-[1fr_110px_100px_70px] gap-2 text-xs"
          >
            <input type="text" value={newSupName} onChange={(e) => setNewSupName(e.target.value)} placeholder="供應商名稱" className="px-input" />
            <input type="text" value={newSupTaxId} onChange={(e) => setNewSupTaxId(e.target.value)} placeholder="統一編號" className="px-input" />
            <input type="text" value={newSupTerms} onChange={(e) => setNewSupTerms(e.target.value)} placeholder="月結條件" className="px-input" />
            <button type="submit" disabled={busy} className="rounded-lg border border-px-ink bg-px-dark font-bold text-white">
              新增
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
