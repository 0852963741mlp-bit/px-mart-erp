export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function nowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function todayDate(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function makeId(prefix: string): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ts = Date.now().toString().slice(-6);
  return `${prefix}-${ts}-${rand}`;
}

export const PRODUCT_IMAGE_MAP: Record<string, string> = {
  "PROD-WS-001": "/images/products/swiss-roll.jpg",
  "PROD-MK-002": "/images/products/fresh-milk.jpg",
  "PROD-VG-003": "/images/products/organic-cabbage.jpg",
  "PROD-BK-004": "/images/products/pineapple-bun.jpg",
  "PROD-FZ-005": "/images/products/dumplings.jpg",
};

/**
 * UI-only display labels for external store_id / member_id codes.
 * Per schema governance, `stores` and `members` tables are NOT created in the 29-table schema.
 */
export const STORE_DISPLAY_LABELS: Record<string, string> = {
  "STORE-TPE-001": "台北大安店",
  "STORE-TPE-002": "台北信義店",
  "STORE-HQ-000": "全聯總公司",
};

export function getStoreLabel(storeId: string | null): string {
  if (!storeId) return "全聯總公司";
  return STORE_DISPLAY_LABELS[storeId] ?? storeId;
}

export function getProductImage(productId: string): string {
  return PRODUCT_IMAGE_MAP[productId] ?? "/images/products/fresh-milk.jpg";
}

export function formatNtd(amount: number): string {
  return `NT$ ${amount.toLocaleString("zh-TW", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}
