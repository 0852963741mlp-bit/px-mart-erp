import { NextResponse } from "next/server";
import { getFullErpSnapshot } from "@/services/erp.service";
import {
  createAccountsPayable,
  createChartOfAccount,
  createExpenseRecord,
  createManualJournalEntry,
  createSalesPayment,
  createStoreDailyClosing,
  executePayrollPayment,
  recordAccountsPayablePayment,
  reviewStoreDailyClosing,
  toggleAccountingPeriodStatus,
  toggleChartOfAccountActive,
  transitionExpenseStatus,
  transitionJournalEntryStatus,
} from "@/services/finance.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    switch (body.action) {
      case "create_journal": {
        const res = await createManualJournalEntry(body.payload);
        return NextResponse.json({
          message: `傳票 ${res.entry.voucher_no} 已建立（借貸平衡檢核通過）。`,
          data: res,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "transition_journal": {
        const entry = await transitionJournalEntryStatus(body.payload);
        return NextResponse.json({
          message: `傳票 ${entry.voucher_no} 狀態已更新為 ${entry.posting_status}。`,
          data: entry,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_account": {
        const acc = await createChartOfAccount(body.payload);
        return NextResponse.json({
          message: `會計科目 ${acc.account_code} ${acc.account_name} 已新增。`,
          data: acc,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "toggle_account": {
        const acc = await toggleChartOfAccountActive(body.id);
        return NextResponse.json({
          message: `會計科目 ${acc.account_code} 已${acc.is_active ? "啟用" : "停用"}。`,
          data: acc,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "toggle_period": {
        const period = await toggleAccountingPeriodStatus(body.id, body.actor_id ?? "EMP-004");
        return NextResponse.json({
          message: `會計期間 ${period.id} 狀態已切換為 ${period.period_status}。`,
          data: period,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_closing": {
        const closing = await createStoreDailyClosing(body.payload);
        return NextResponse.json({
          message:
            closing.closing_status === "CLOSED"
              ? `門市日結 ${closing.id} 帳實相符，已自動關帳並過帳傳票。`
              : `門市日結 ${closing.id} 存在差異（短溢 ${closing.cash_difference}），已進入待覆核 (PENDING_REVIEW)。`,
          data: closing,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "review_closing": {
        const closing = await reviewStoreDailyClosing(body.id, body.reviewer_id ?? "EMP-001");
        return NextResponse.json({
          message: `門市日結 ${closing.id} 已覆核結帳並拋轉總帳傳票。`,
          data: closing,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_sales_payment": {
        const pay = await createSalesPayment(body.payload);
        return NextResponse.json({
          message: `收款紀錄 ${pay.id} 已入帳並拋轉銷貨傳票。`,
          data: pay,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_ap": {
        const ap = await createAccountsPayable(body.payload);
        return NextResponse.json({
          message: `應付帳款 ${ap.id} 已立帳（發票 ${ap.invoice_number}）。`,
          data: ap,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "pay_ap": {
        const res = await recordAccountsPayablePayment(body.payload);
        return NextResponse.json({
          message: `應付付款 ${res.payment.id} 已登錄，帳款狀態更新為 ${res.payable.payable_status}。`,
          data: res,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_expense": {
        const exp = await createExpenseRecord(body.payload);
        return NextResponse.json({
          message: `費用申請 ${exp.id} 已送出待審。`,
          data: exp,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "transition_expense": {
        const exp = await transitionExpenseStatus(body.payload);
        return NextResponse.json({
          message: `費用單 ${exp.id} 已更新為 ${exp.expense_status}。`,
          data: exp,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "pay_payroll": {
        const res = await executePayrollPayment(body.payload);
        return NextResponse.json({
          message: `薪資撥款 ${res.payment.id} 已執行，傳票 ${res.journalEntry.voucher_no} 已過帳，並回寫 HR 薪資單為 PAID。`,
          data: res,
          snapshot: await getFullErpSnapshot(),
        });
      }
      default:
        return NextResponse.json({ error: "未知的財務模組操作" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "財務模組處理失敗" },
      { status: 400 }
    );
  }
}
