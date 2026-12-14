import { NextResponse } from "next/server";
import { getFullErpSnapshot } from "@/services/erp.service";
import {
  confirmSalaryRecord,
  createEmployee,
  createSalaryRecord,
  createSupportRecord,
  createWorkSchedule,
  recordAttendance,
} from "@/services/hr.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    switch (body.action) {
      case "create_employee": {
        const emp = await createEmployee(body.payload);
        return NextResponse.json({
          message: `員工「${emp.name}」(${emp.id}) 已建檔。`,
          data: emp,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_schedule": {
        const sch = await createWorkSchedule(body.payload);
        return NextResponse.json({
          message: `排班 ${sch.id} 已建立。`,
          data: sch,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "record_attendance": {
        const att = await recordAttendance(body.payload);
        return NextResponse.json({
          message: `出勤紀錄 ${att.id} 已登錄（加班 ${att.overtime_hours} 小時）。`,
          data: att,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_support": {
        const supp = await createSupportRecord(body.payload);
        return NextResponse.json({
          message: `跨店支援調度 ${supp.id} 已核准。`,
          data: supp,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_salary": {
        const sal = await createSalaryRecord(body.payload);
        return NextResponse.json({
          message: `薪資單 ${sal.id} 已試算完成（實發 NT$${sal.net_salary}，狀態 ${sal.payment_status}）。`,
          data: sal,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "confirm_salary": {
        const sal = await confirmSalaryRecord(body.id);
        return NextResponse.json({
          message: `薪資單 ${sal.id} 已確認 (CONFIRMED)，可前往財務模組執行撥款。`,
          data: sal,
          snapshot: await getFullErpSnapshot(),
        });
      }
      default:
        return NextResponse.json({ error: "未知的人資模組操作" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "人資模組處理失敗" },
      { status: 400 }
    );
  }
}
