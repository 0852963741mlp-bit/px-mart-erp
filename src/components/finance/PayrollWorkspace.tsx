"use client";

import { useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getStoreLabel, labelZh } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { FinanceSubNav } from "@/components/finance/FinanceSubNav";

export function PayrollWorkspace() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();

  const salaries = snapshot?.tables.salary_records ?? [];
  const payrollPayments = snapshot?.tables.payroll_payments ?? [];
  const employees = snapshot?.tables.employees ?? [];

  const [method, setMethod] = useState<"BANK_TRANSFER" | "CASH">("BANK_TRANSFER");

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.2%]">
      <NoticeBanner notice={notice} onClose={clearNotice} />
      <FinanceSubNav />

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Confirmed HR Salary Records waiting for Finance disbursement */}
        <section className="px-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-px-ink bg-px-paper px-5 py-3.5">
            <div>
              <span className="px-section-label text-px-navy font-bold">01 / PAYROLL DISBURSEMENT</span>
              <h2 className="text-lg font-bold">門市薪資核發清冊</h2>
            </div>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as "BANK_TRANSFER" | "CASH")}
              className="rounded-lg border border-px-ink bg-white px-2.5 py-1 text-xs font-bold"
            >
              <option value="BANK_TRANSFER">撥款方式：銀行轉帳</option>
              <option value="CASH">撥款方式：現金發放</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-px-ink/30 bg-px-ice/60">
                <tr>
                  <th className="px-4 py-2.5">員工 / 門市</th>
                  <th className="px-4 py-2.5">薪資年月</th>
                  <th className="px-4 py-2.5 text-right">應發淨額</th>
                  <th className="px-4 py-2.5">撥款作業</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {salaries.map((sal) => {
                  const emp = employees.find((e) => e.id === sal.employee_id);
                  return (
                    <tr key={sal.id} className="hover:bg-px-paper/50">
                      <td className="px-4 py-3">
                        <div className="font-bold">{emp?.name ?? sal.employee_id}</div>
                        <div className="text-[11px] text-neutral-500">
                          {emp ? labelZh(emp.employee_type) : ""} · {getStoreLabel(sal.store_id)}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono">
                        {sal.salary_year}/{sal.salary_month} ({sal.total_work_hours}h)
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-px-navy">
                        {formatNtd(sal.net_salary)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full border border-px-ink px-2.5 py-0.5 text-[10px] font-bold ${
                              sal.payment_status === "PAID"
                                ? "bg-px-mint"
                                : sal.payment_status === "CONFIRMED"
                                  ? "bg-px-yellow"
                                  : "bg-white"
                            }`}
                          >
                            {labelZh(sal.payment_status)}
                          </span>
                          {sal.payment_status === "CONFIRMED" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                mutate("/api/finance", {
                                  action: "pay_payroll",
                                  payload: {
                                    salary_record_id: sal.id,
                                    payment_method: method,
                                    actor_id: "EMP-004",
                                  },
                                })
                              }
                              className="rounded-lg border border-px-ink bg-px-navy px-3 py-1 font-bold text-white hover:bg-px-navy-dark"
                            >
                              執行撥款並立傳票 ↗︎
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

        {/* Payroll Payment Records */}
        <section className="px-card overflow-hidden">
          <div className="border-b-[1.5px] border-px-ink bg-px-mint px-5 py-3.5">
            <span className="px-section-label font-bold">02 / PAYMENT HISTORY</span>
            <h2 className="text-lg font-bold">已完成撥款明細</h2>
          </div>
          <div className="divide-y divide-neutral-200 p-4">
            {payrollPayments.map((pp) => (
              <div key={pp.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-xs">
                <div>
                  <div className="font-mono font-bold text-px-navy">{pp.id}</div>
                  <div className="text-neutral-600">
                    薪資單 {pp.salary_record_id} · {labelZh(pp.payment_method)}
                  </div>
                  <div className="font-mono text-[10px] text-neutral-500">
                    {pp.transaction_reference} · {pp.paid_at}
                  </div>
                </div>
                <div className="text-right font-bold text-px-ink">{formatNtd(pp.paid_amount)}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
