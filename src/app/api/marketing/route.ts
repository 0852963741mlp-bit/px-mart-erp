import { NextResponse } from "next/server";
import { getFullErpSnapshot } from "@/services/erp.service";
import {
  checkoutSalesOrder,
  createPromotion,
  createScrapRecord,
  togglePromotionActive,
} from "@/services/marketing.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    switch (body.action) {
      case "checkout": {
        const res = await checkoutSalesOrder(body.payload);
        return NextResponse.json({
          message: `結帳成功 (${res.order.id})！已扣減賣場庫存、建立收款與借貸平衡傳票。`,
          data: res,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "scrap": {
        const scrap = await createScrapRecord(body.payload);
        return NextResponse.json({
          message: `報廢單 ${scrap.id} 已立帳（進價成本損失 NT$${scrap.cost_loss}），已扣庫存並拋轉傳票。`,
          data: scrap,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_promo": {
        const promo = await createPromotion(body.payload);
        return NextResponse.json({
          message: `促銷活動「${promo.name}」已建立。`,
          data: promo,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "toggle_promo": {
        const promo = await togglePromotionActive(body.id);
        return NextResponse.json({
          message: `促銷活動 ${promo.name} 已${promo.is_active ? "啟用" : "停用"}。`,
          data: promo,
          snapshot: await getFullErpSnapshot(),
        });
      }
      default:
        return NextResponse.json({ error: "未知的行銷模組操作" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "行銷模組處理失敗" },
      { status: 400 }
    );
  }
}
