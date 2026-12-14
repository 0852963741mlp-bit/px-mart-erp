"use client";

import { useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getStoreLabel, roundMoney, todayDate } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { FinanceSubNav } from "@/components/finance/FinanceSubNav";

export function PayablesAndExpensesWorkspace() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();

  const payables = snapshot?.tables.accounts_payable ?? [];
  const apPayments = snapshot?.tables.accounts_payable_payments ?? [];
  const suppliers = snapshot?.tables.suppliers ?? [];
  const expenses = snapshot?.tables.expense_records ?? [];
  const employees = snapshot?.tables.employees ?? [];

  // Pay AP form
  const unpaidOptions = payables.filter((ap) => ap.payable_status !== "PAID" && ap.payable_status !== "VOID");
  const [selectedApId, setSelectedApId] = useState("");
  const activeAp = unpaidOptions.find((a) => a.id === selectedApId) ?? unpaidOptions[0];
  const [payAmount, setPayAmount] = useState(1000);
  const [apMethod, setApMethod] = useState<"BANK_TRANSFER" | "CHECK" | "CASH">("BANK_TRANSFER");

  // Expense form
  const [expStoreId, setExpStoreId] = useState("STORE-TPE-001");
  const [expCategory, setExpCategory] = useState("冷鏈設備維護費");
  const [expDesc, setExpDesc] = useState("乳品開放櫃冷媒壓力檢測");
  const [expAmount, setExpAmount] = useState(2400);
  const [expMethod, setExpMethod] = useState<"CASH" | "BANK_TRANSFER" | "CREDIT_CARD" | "PETTY_CASH">("PETTY_CASH");

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.2%]">
      <NoticeBanner notice={notice} onClose={clearNotice} />
      <FinanceSubNav />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Accounts Payable List + Payment Action */}
        <section className="px-card p-6">
          <div className="px-section-label text-px-navy font-bold">01 / ACCOUNTS PAYABLE CONTROL</div>
          <h2 className="mt-1 text-xl font-bold">供應商應付帳款與付款沖銷</h2>
          <p className="mt-1 text-xs text-neutral-600">
            依累計付款金額比對 <code className="font-mono">invoice_amount</code> 自動更新狀態（UNPAID / PARTIALLY_PAID / PAID），嚴格禁止超付。
          </p>

          <div className="mt-4 space-y-3">
            {payables.map((ap) => {
              const sup = suppliers.find((s) => s.id === ap.supplier_id);
              const paidSum = roundMoney(
                apPayments.filter((p) => p.payable_id === ap.id).reduce((s, p) => s + p.paid_amount, 0)
              );
              const remaining = roundMoney(Math.max(0, ap.invoice_amount - paidSum));
              const pct = Math.min(100, Math.round((paidSum / ap.invoice_amount) * 100));

              return (
                <div key={ap.id} className="rounded-xl border-[1.5px] border-px-ink bg-px-paper/50 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold">{sup?.name ?? ap.supplier_id}</div>
                      <div className="font-mono text-[11px] text-neutral-600">
                        {ap.id} · 發票 {ap.invoice_number} · 到期日 {ap.due_date}
                      </div>
                    </div>
                    <span
                      className={`rounded-full border border-px-ink px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                        ap.payable_status === "PAID"
                          ? "bg-px-mint"
                          : ap.payable_status === "PARTIALLY_PAID"
                            ? "bg-px-yellow"
                            : "bg-px-blush text-px-red"
                      }`}
                    >
                      {ap.payable_status}
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full border border-px-ink bg-white">
                    <div className="h-full bg-px-navy transition-all" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="mt-2 flex flex-wrap justify-between gap-2 font-mono">
                    <span>應付總額：{formatNtd(ap.invoice_amount)}</span>
                    <span>已付：{formatNtd(paidSum)}</span>
                    <span className="font-bold text-px-red">未付餘額：{formatNtd(remaining)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {activeAp && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void mutate("/api/finance", {
                  action: "pay_ap",
                  payload: {
                    payable_id: activeAp.id,
                    paid_by: "EMP-004",
                    payment_date: todayDate(),
                    payment_method: apMethod,
                    paid_amount: Number(payAmount),
                  },
                });
              }}
              className="mt-5 space-y-3 rounded-xl border-[1.5px] border-px-ink bg-px-ice p-4 text-xs"
            >
              <div className="font-bold text-sm text-px-navy">記錄應付帳款付款 (accounts_payable_payments)</div>
              <div className="grid gap-2 sm:grid-cols-3">
                <select value={activeAp.id} onChange={(e) => setSelectedApId(e.target.value)} className="px-input">
                  {unpaidOptions.map((ap) => (
                    <option key={ap.id} value={ap.id}>
                      {ap.invoice_number} ({ap.payable_status})
                    </option>
                  ))}
                </select>
                <select value={apMethod} onChange={(e) => setApMethod(e.target.value as "BANK_TRANSFER" | "CHECK" | "CASH")} className="px-input">
                  <option value="BANK_TRANSFER">BANK_TRANSFER (匯款)</option>
                  <option value="CHECK">CHECK (支票)</option>
                  <option value="CASH">CASH (現金)</option>
                </select>
                <input
                  type="number"
                  step="0.01"
                  min={1}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="px-input"
                />
              </div>
              <button type="submit" disabled={busy} className="px-btn px-btn-navy w-full">
                執行付款並立帳沖銷傳票 ↗︎
              </button>
            </form>
          )}
        </section>

        {/* Expense Records */}
        <section className="px-card p-6">
          <div className="px-section-label text-px-navy font-bold">02 / OPERATING EXPENSES</div>
          <h2 className="mt-1 text-xl font-bold">門市／總部營業費用報銷（expense_records）</h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/finance", {
                action: "create_expense",
                payload: {
                  store_id: expStoreId || null,
                  submitted_by: "EMP-001",
                  expense_date: todayDate(),
                  expense_category: expCategory,
                  description: expDesc,
                  amount: Number(expAmount),
                  payment_method: expMethod,
                  receipt_number: `REC-${Date.now().toString().slice(-6)}`,
                },
              });
            }}
            className="mt-4 space-y-3 rounded-xl border border-px-ink/30 bg-px-paper/50 p-4 text-xs"
          >
            <div className="font-bold">新增營業費用報銷申請</div>
            <div className="grid grid-cols-2 gap-2">
              <select value={expStoreId} onChange={(e) => setExpStoreId(e.target.value)} className="px-input">
                <option value="STORE-TPE-001">{getStoreLabel("STORE-TPE-001")}</option>
                <option value="">全聯總公司 (HQ)</option>
              </select>
              <input type="text" value={expCategory} onChange={(e) => setExpCategory(e.target.value)} placeholder="費用類別" className="px-input" />
            </div>
            <input type="text" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} placeholder="費用說明" className="px-input" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={1} value={expAmount} onChange={(e) => setExpAmount(Number(e.target.value))} className="px-input" />
              <select value={expMethod} onChange={(e) => setExpMethod(e.target.value as "CASH" | "BANK_TRANSFER" | "CREDIT_CARD" | "PETTY_CASH")} className="px-input">
                <option value="PETTY_CASH">PETTY_CASH (零用金)</option>
                <option value="BANK_TRANSFER">BANK_TRANSFER (轉帳)</option>
                <option value="CASH">CASH (現金)</option>
                <option value="CREDIT_CARD">CREDIT_CARD (公司卡)</option>
              </select>
            </div>
            <button type="submit" disabled={busy} className="px-btn px-btn-dark w-full">
              送出費用申請 (PENDING)
            </button>
          </form>

          <div className="mt-5 space-y-2.5">
            {expenses.map((exp) => {
              const submitter = employees.find((e) => e.id === exp.submitted_by)?.name ?? exp.submitted_by;
              return (
                <div key={exp.id} className="rounded-xl border border-px-ink/30 bg-white p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold">{exp.expense_category}</div>
                      <div className="text-neutral-600">
                        {exp.description} · {getStoreLabel(exp.store_id)} · {submitter}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-px-navy">{formatNtd(exp.amount)}</div>
                      <span
                        className={`mt-1 inline-block rounded-full border border-px-ink px-2 py-0.5 font-mono text-[10px] font-bold ${
                          exp.expense_status === "PAID"
                            ? "bg-px-mint"
                            : exp.expense_status === "APPROVED"
                              ? "bg-px-sky"
                              : exp.expense_status === "REJECTED"
                                ? "bg-px-blush"
                                : "bg-px-yellow"
                        }`}
                      >
                        {exp.expense_status}
                      </span>
                    </div>
                  </div>
                  {(exp.expense_status === "PENDING" || exp.expense_status === "APPROVED") && (
                    <div className="mt-2.5 flex gap-2 border-t border-neutral-200 pt-2">
                      {exp.expense_status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              mutate("/api/finance", {
                                action: "transition_expense",
                                payload: { id: exp.id, next_status: "APPROVED", actor_id: "EMP-004" },
                              })
                            }
                            className="rounded border border-px-ink bg-px-sky px-2.5 py-1 font-bold"
                          >
                            核准
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              mutate("/api/finance", {
                                action: "transition_expense",
                                payload: { id: exp.id, next_status: "REJECTED", actor_id: "EMP-004" },
                              })
                            }
                            className="rounded border border-px-ink bg-px-blush px-2.5 py-1 font-bold"
                          >
                            退回
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          mutate("/api/finance", {
                            action: "transition_expense",
                            payload: { id: exp.id, next_status: "PAID", actor_id: "EMP-004" },
                          })
                        }
                        className="rounded border border-px-ink bg-px-navy px-2.5 py-1 font-bold text-white"
                      >
                        撥款並立傳票 ↗︎
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
