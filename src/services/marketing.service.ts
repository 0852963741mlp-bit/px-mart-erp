import { readDb, writeDb } from "@/lib/db";
import { makeId, nowTimestamp, roundMoney, todayDate } from "@/lib/formatters";
import { getDefaultOpenPeriodId, insertBalancedJournalEntryInDb, recordSalesPaymentInDb } from "@/services/finance.service";
import type {
  Promotion,
  PromotionPromoType,
  SalesOrder,
  SalesOrderChannel,
  SalesOrderItem,
  SalesPaymentPaymentMethod,
  ScrapRecord,
} from "@/types/erp";

export async function createPromotion(input: {
  name: string;
  promo_type: PromotionPromoType;
  discount_value: number;
  target_condition: string;
  start_date: string;
  end_date: string;
}): Promise<Promotion> {
  const db = await readDb();
  const promo: Promotion = {
    id: makeId("PROMO"),
    name: input.name,
    promo_type: input.promo_type,
    discount_value: input.discount_value,
    target_condition: input.target_condition,
    start_date: input.start_date,
    end_date: input.end_date,
    is_active: true,
  };
  db.promotions.unshift(promo);
  await writeDb(db);
  return promo;
}

export async function togglePromotionActive(id: string): Promise<Promotion> {
  const db = await readDb();
  const promo = db.promotions.find((p) => p.id === id);
  if (!promo) throw new Error(`找不到促銷活動 ${id}`);
  promo.is_active = !promo.is_active;
  await writeDb(db);
  return promo;
}

export async function checkoutSalesOrder(input: {
  store_id: string;
  channel: SalesOrderChannel;
  member_id: string | null;
  payment_method: SalesPaymentPaymentMethod;
  items: Array<{
    inventory_id: string;
    quantity: number;
    applied_promo_id: string | null;
  }>;
}): Promise<{ order: SalesOrder; items: SalesOrderItem[] }> {
  const db = await readDb();
  if (input.items.length === 0) throw new Error("結帳購物車不可為空");

  const orderId = makeId("ORD");
  const today = todayDate();
  let subtotalAmount = 0;
  let finalAmount = 0;
  let pointsMultiplier = 1;

  if (input.member_id) {
    const activePtsPromo = db.promotions.find((p) => p.is_active && p.promo_type === "POINTS_MULTIPLIER");
    if (activePtsPromo) pointsMultiplier = activePtsPromo.discount_value;
  }

  const orderItems: SalesOrderItem[] = [];

  for (let i = 0; i < input.items.length; i++) {
    const reqItem = input.items[i];
    if (reqItem.quantity <= 0) throw new Error("購買數量必須大於 0");

    const inv = db.inventory.find((x) => x.id === reqItem.inventory_id && x.store_id === input.store_id);
    if (!inv) throw new Error(`找不到門市庫存 ${reqItem.inventory_id}`);
    if (inv.quantity < reqItem.quantity) {
      throw new Error(`庫存不足：目前僅剩 ${inv.quantity}，不可超賣（禁止負庫存）`);
    }

    const batch = db.product_batches.find((b) => b.id === inv.batch_id);
    if (!batch) throw new Error(`找不到批號 ${inv.batch_id}`);

    if (batch.expiry_date && batch.expiry_date < today) {
      throw new Error(`批號 ${batch.batch_number} 已於 ${batch.expiry_date} 過期！POS 禁止結帳，請改走商品報廢單 (scrap_records)`);
    }

    const product = db.products.find((p) => p.id === batch.product_id);
    if (!product) throw new Error(`找不到商品 ${batch.product_id}`);

    let unitPrice = product.selling_price;
    let appliedPromoId = reqItem.applied_promo_id;

    if (appliedPromoId) {
      const promo = db.promotions.find((p) => p.id === appliedPromoId && p.is_active);
      if (promo && (promo.promo_type === "DISCOUNT_RATE" || promo.promo_type === "BOGO")) {
        unitPrice = roundMoney(product.selling_price * promo.discount_value);
      } else {
        appliedPromoId = null;
      }
    }

    const lineOrig = roundMoney(product.selling_price * reqItem.quantity);
    const lineFinal = roundMoney(unitPrice * reqItem.quantity);
    subtotalAmount = roundMoney(subtotalAmount + lineOrig);
    finalAmount = roundMoney(finalAmount + lineFinal);

    orderItems.push({
      id: `${orderId}-${i + 1}`,
      order_id: orderId,
      product_id: product.id,
      batch_id: batch.id,
      quantity: reqItem.quantity,
      unit_price: unitPrice,
      applied_promo_id: appliedPromoId,
    });

    // TODO [Cross-Module -> Production]: 扣減 inventory.quantity
    inv.quantity -= reqItem.quantity;
    inv.updated_at = nowTimestamp();
  }

  const discountAmount = roundMoney(subtotalAmount - finalAmount);
  const earnedPoints = input.member_id ? Math.floor(finalAmount / 100) * 3 * pointsMultiplier : 0;

  const order: SalesOrder = {
    id: orderId,
    store_id: input.store_id,
    channel: input.channel,
    member_id: input.member_id || null,
    subtotal_amount: subtotalAmount,
    discount_amount: discountAmount,
    final_amount: finalAmount,
    earned_points: Math.round(earnedPoints),
    created_at: nowTimestamp(),
  };

  db.sales_orders.unshift(order);
  db.sales_order_items.push(...orderItems);

  // TODO [Cross-Module -> Finance]: 建立 sales_payments 與 SALES 傳票
  recordSalesPaymentInDb(db, {
    order_id: order.id,
    store_id: order.store_id,
    payment_method: input.payment_method,
    transaction_type: "PAYMENT",
    amount: order.final_amount,
  });

  await writeDb(db);
  return { order, items: orderItems };
}

export async function createScrapRecord(input: {
  store_id: string;
  inventory_id: string;
  scrap_qty: number;
  reason: string;
}): Promise<ScrapRecord> {
  const db = await readDb();
  if (input.scrap_qty <= 0) throw new Error("報廢數量必須大於 0");

  const inv = db.inventory.find((x) => x.id === input.inventory_id && x.store_id === input.store_id);
  if (!inv) throw new Error(`找不到門市庫存 ${input.inventory_id}`);
  if (inv.quantity < input.scrap_qty) {
    throw new Error(`庫存不足：現有 ${inv.quantity}，不可大於庫存報廢`);
  }

  const batch = db.product_batches.find((b) => b.id === inv.batch_id);
  if (!batch) throw new Error(`找不到批號 ${inv.batch_id}`);

  const costLoss = roundMoney(input.scrap_qty * batch.unit_cost);
  const scrap: ScrapRecord = {
    id: makeId("SCRAP"),
    store_id: input.store_id,
    product_id: batch.product_id,
    batch_id: batch.id,
    scrap_qty: input.scrap_qty,
    cost_loss: costLoss,
    reason: input.reason,
    created_at: nowTimestamp(),
  };
  db.scrap_records.unshift(scrap);

  // TODO [Cross-Module -> Production]: 扣減 inventory.quantity
  inv.quantity -= input.scrap_qty;
  inv.updated_at = nowTimestamp();

  // TODO [Cross-Module -> Finance]: 拋轉報廢成本損失至 journal_entries (source_type='SCRAP')
  insertBalancedJournalEntryInDb(db, {
    voucher_date: todayDate(),
    accounting_period_id: getDefaultOpenPeriodId(db),
    store_id: scrap.store_id,
    source_type: "SCRAP",
    source_id: scrap.id,
    description: `商品報廢損失 (${scrap.reason})`,
    created_by: "EMP-002",
    posting_status: "POSTED",
    lines: [
      { account_id: "COA-5120", debit_amount: costLoss, credit_amount: 0, line_description: `存貨報廢損失 (${input.scrap_qty} × 進價${batch.unit_cost})` },
      { account_id: "COA-1140", debit_amount: 0, credit_amount: costLoss, line_description: "沖減生鮮存貨成本" },
    ],
  });

  await writeDb(db);
  return scrap;
}
