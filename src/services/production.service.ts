import { readDb, writeDb } from "@/lib/db";
import { makeId, nowTimestamp, roundMoney, todayDate } from "@/lib/formatters";
import { createAccountsPayableInDb, getDefaultOpenPeriodId, insertBalancedJournalEntryInDb } from "@/services/finance.service";
import type {
  Product,
  ProductStorageType,
  PurchaseOrder,
  ReceivingRecord,
  ReplenishmentRecord,
  StockCount,
  Supplier,
} from "@/types/erp";

export async function createProduct(input: {
  barcode: string;
  name: string;
  category: string;
  unit: string;
  storage_type: ProductStorageType;
  shelf_life_days: number;
  selling_price: number;
}): Promise<Product> {
  const db = await readDb();
  if (db.products.some((p) => p.barcode === input.barcode)) {
    throw new Error(`條碼 ${input.barcode} 已存在`);
  }
  const prod: Product = {
    id: makeId("PROD"),
    barcode: input.barcode,
    name: input.name,
    category: input.category,
    unit: input.unit,
    storage_type: input.storage_type,
    shelf_life_days: Number(input.shelf_life_days),
    selling_price: roundMoney(input.selling_price),
    is_active: true,
  };
  db.products.push(prod);
  await writeDb(db);
  return prod;
}

export async function createSupplier(input: {
  name: string;
  tax_id: string;
  contact_name: string;
  phone: string;
  address: string;
  payment_terms: string;
}): Promise<Supplier> {
  const db = await readDb();
  const sup: Supplier = {
    id: makeId("SUP"),
    name: input.name,
    tax_id: input.tax_id,
    contact_name: input.contact_name,
    phone: input.phone,
    address: input.address,
    payment_terms: input.payment_terms as unknown as number,
    supplier_status: "ACTIVE",
  };
  db.suppliers.push(sup);
  await writeDb(db);
  return sup;
}

export async function createPurchaseAndReceive(input: {
  supplier_id: string;
  store_id: string;
  employee_id: string;
  product_id: string;
  ordered_qty: number;
  unit_cost: number;
  accepted_qty: number;
  rejected_qty: number;
  expiry_date: string;
  rejection_reason: string | null;
}): Promise<{ po: PurchaseOrder; receiving: ReceivingRecord }> {
  const db = await readDb();
  if (input.ordered_qty <= 0 || input.unit_cost <= 0) {
    throw new Error("訂購數量與進貨成本必須大於 0");
  }
  if (input.accepted_qty + input.rejected_qty !== input.ordered_qty) {
    throw new Error("驗收數量不變式違規：received_qty 必須等於 accepted_qty + rejected_qty");
  }
  if (input.rejected_qty > 0 && !input.rejection_reason?.trim()) {
    throw new Error("有退貨數量時，必須填寫拒收原因 (rejection_reason)");
  }

  const poId = makeId("PO");
  const poiId = `${poId}-1`;
  const totalAmount = roundMoney(input.ordered_qty * input.unit_cost);
  const dStr = todayDate();

  const po: PurchaseOrder = {
    id: poId,
    supplier_id: input.supplier_id,
    store_id: input.store_id,
    employee_id: input.employee_id,
    order_date: dStr,
    expected_delivery_date: dStr,
    total_amount: totalAmount,
    order_status: "RECEIVED",
  };
  db.purchase_orders.unshift(po);
  db.purchase_order_items.push({
    id: poiId,
    purchase_order_id: poId,
    product_id: input.product_id,
    ordered_qty: input.ordered_qty,
    unit_cost: roundMoney(input.unit_cost),
    subtotal_amount: totalAmount,
  });

  const batchId = makeId("BATCH");
  db.product_batches.unshift({
    id: batchId,
    product_id: input.product_id,
    supplier_id: input.supplier_id,
    batch_number: `B-${dStr.replace(/-/g, "").slice(2)}-${Math.floor(10 + Math.random() * 89)}`,
    manufacture_date: dStr,
    expiry_date: input.expiry_date,
    unit_cost: roundMoney(input.unit_cost),
  });

  const inspectionStatus =
    input.rejected_qty === 0 ? "PASSED" : input.accepted_qty === 0 ? "REJECTED" : "PARTIAL_PASS";

  const receiving: ReceivingRecord = {
    id: makeId("RCV"),
    purchase_order_item_id: poiId,
    batch_id: batchId,
    employee_id: input.employee_id,
    received_at: nowTimestamp(),
    received_qty: input.ordered_qty,
    accepted_qty: input.accepted_qty,
    rejected_qty: input.rejected_qty,
    inspection_status: inspectionStatus,
    rejection_reason: input.rejected_qty > 0 ? input.rejection_reason : null,
  };
  db.receiving_records.unshift(receiving);

  if (input.accepted_qty > 0) {
    db.inventory.unshift({
      id: makeId("INV"),
      store_id: input.store_id,
      batch_id: batchId,
      storage_location: "WAREHOUSE",
      quantity: input.accepted_qty,
      updated_at: nowTimestamp(),
    });

    const acceptedAmount = roundMoney(input.accepted_qty * input.unit_cost);
    const dueDt = new Date();
    dueDt.setDate(dueDt.getDate() + 30);
    const dueStr = dueDt.toISOString().slice(0, 10);

    // TODO [Cross-Module -> Finance]: 驗收合格後拋轉應付帳款 accounts_payable 與 PURCHASE 傳票
    createAccountsPayableInDb(db, {
      supplier_id: input.supplier_id,
      purchase_order_id: poId,
      store_id: input.store_id,
      invoice_number: `INV-${Date.now().toString().slice(-8)}`,
      invoice_date: dStr,
      due_date: dueStr,
      invoice_amount: acceptedAmount,
    });
  }

  await writeDb(db);
  return { po, receiving };
}

export async function replenishToSalesFloor(input: {
  store_id: string;
  warehouse_inventory_id: string;
  employee_id: string;
  replenishment_qty: number;
}): Promise<ReplenishmentRecord> {
  const db = await readDb();
  if (input.replenishment_qty <= 0) throw new Error("補貨數量必須大於 0");

  const whInv = db.inventory.find(
    (x) => x.id === input.warehouse_inventory_id && x.store_id === input.store_id && x.storage_location === "WAREHOUSE"
  );
  if (!whInv) throw new Error("找不到倉庫來源庫存 (WAREHOUSE)");
  if (whInv.quantity < input.replenishment_qty) {
    throw new Error(`倉庫庫存不足：目前僅剩 ${whInv.quantity}`);
  }

  whInv.quantity -= input.replenishment_qty;
  whInv.updated_at = nowTimestamp();

  const floorInv = db.inventory.find(
    (x) => x.store_id === input.store_id && x.batch_id === whInv.batch_id && x.storage_location === "SALES_FLOOR"
  );
  if (floorInv) {
    floorInv.quantity += input.replenishment_qty;
    floorInv.updated_at = nowTimestamp();
  } else {
    db.inventory.unshift({
      id: makeId("INV"),
      store_id: input.store_id,
      batch_id: whInv.batch_id,
      storage_location: "SALES_FLOOR",
      quantity: input.replenishment_qty,
      updated_at: nowTimestamp(),
    });
  }

  const record: ReplenishmentRecord = {
    id: makeId("REP"),
    store_id: input.store_id,
    batch_id: whInv.batch_id,
    employee_id: input.employee_id,
    source_location: "WAREHOUSE",
    destination_location: "SALES_FLOOR",
    replenishment_qty: input.replenishment_qty,
    replenished_at: nowTimestamp(),
  };
  db.replenishment_records.unshift(record);
  await writeDb(db);
  return record;
}

export async function createAndApproveStockCount(input: {
  store_id: string;
  employee_id: string;
  approved_by: string;
  inventory_id: string;
  actual_qty: number;
  difference_reason: string | null;
}): Promise<StockCount> {
  const db = await readDb();
  if (input.actual_qty < 0) throw new Error("實際盤點數量不可為負數");

  const inv = db.inventory.find((x) => x.id === input.inventory_id && x.store_id === input.store_id);
  if (!inv) throw new Error(`找不到門市庫存 ${input.inventory_id}`);

  const bookQty = inv.quantity;
  const diffQty = input.actual_qty - bookQty;
  const scId = makeId("SC");

  const stockCount: StockCount = {
    id: scId,
    store_id: input.store_id,
    employee_id: input.employee_id,
    count_date: todayDate(),
    count_status: "APPROVED",
    approved_by: input.approved_by,
    approved_at: nowTimestamp(),
  };
  db.stock_counts.unshift(stockCount);

  db.stock_count_items.unshift({
    id: `${scId}-1`,
    stock_count_id: scId,
    inventory_id: inv.id,
    book_qty: bookQty,
    actual_qty: input.actual_qty,
    difference_qty: diffQty,
    difference_reason: (input.difference_reason ?? null) as unknown as number | null,
  });

  inv.quantity = input.actual_qty;
  inv.updated_at = nowTimestamp();

  if (diffQty !== 0) {
    const batch = db.product_batches.find((b) => b.id === inv.batch_id);
    const unitCost = batch?.unit_cost ?? 50;
    const diffAmount = roundMoney(Math.abs(diffQty) * unitCost);
    const isLoss = diffQty < 0;

    // TODO [Cross-Module -> Finance]: 盤點覆核通過後依 difference_qty * unit_cost 拋轉 STOCK_COUNT 傳票
    insertBalancedJournalEntryInDb(db, {
      voucher_date: todayDate(),
      accounting_period_id: getDefaultOpenPeriodId(db),
      store_id: input.store_id,
      source_type: "STOCK_COUNT",
      source_id: scId,
      description: `門市庫存盤點 ${isLoss ? "盤損" : "盤盈"} 調整 (${scId})`,
      created_by: input.approved_by,
      posting_status: "POSTED",
      lines: isLoss
        ? [
            { account_id: "COA-5120", debit_amount: diffAmount, credit_amount: 0, line_description: `盤損費用 (${Math.abs(diffQty)} × ${unitCost})` },
            { account_id: "COA-1140", debit_amount: 0, credit_amount: diffAmount, line_description: "調減帳面存貨成本" },
          ]
        : [
            { account_id: "COA-1140", debit_amount: diffAmount, credit_amount: 0, line_description: `盤盈調增存貨 (${diffQty} × ${unitCost})` },
            { account_id: "COA-4201", debit_amount: 0, credit_amount: diffAmount, line_description: "盤盈收入" },
          ],
    });
  }

  await writeDb(db);
  return stockCount;
}
