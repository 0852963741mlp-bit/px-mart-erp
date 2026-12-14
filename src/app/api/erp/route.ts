import { NextResponse } from "next/server";
import { getFullErpSnapshot, resetErpDatabase } from "@/services/erp.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await getFullErpSnapshot());
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "讀取 ERP 資料失敗" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { action?: string };
    if (body.action === "reset") {
      const snapshot = await resetErpDatabase();
      return NextResponse.json({ message: "已重置為官方 29 表種子資料", snapshot });
    }
    return NextResponse.json({ error: "未知的操作" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "操作失敗" },
      { status: 400 }
    );
  }
}
