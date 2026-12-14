"use client";

import { useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, roundMoney, todayDate } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { FinanceSubNav } from "@/components/finance/FinanceSubNav";

export function LedgerWorkspace() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();

  const accounts = snapshot?.tables.chart_of_accounts ?? [];
  const periods = snapshot?.tables.accounting_periods ?? [];
  const entries = snapshot?.tables.journal_entries ?? [];
  const lines = snapshot?.tables.journal_entry_lines ?? [];

  const [voucherDate, setVoucherDate] = useState(todayDate());
  const [periodId, setPeriodId] = useState("AP-2026-12");
  const [description, setDescription] = useState("門市零用金補撥與營運調帳");
  const [debitAcc, setDebitAcc] = useState("COA-5120");
  const [creditAcc, setCreditAcc] = useState("COA-1101");
  const [debitAmt, setDebitAmt] = useState(1200);
  const [creditAmt, setCreditAmt] = useState(1200);

  // New Account form
  const [accCode, setAccCode] = useState("6201");
  const [accName, setAccName] = useState("冷鏈水電維修費");
  const [accType, setAccType] = useState<"ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE">("EXPENSE");

  const isBalanced = debitAmt > 0 && roundMoney(debitAmt) === roundMoney(creditAmt);
  const selectedPeriod = periods.find((p) => p.id === periodId) ?? periods[0];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.2%]">
      <NoticeBanner notice={notice} onClose={clearNotice} />
      <FinanceSubNav />

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Double-entry Voucher Builder */}
        <section className="px-card p-6">
          <div className="px-section-label text-px-navy font-bold">01 / DOUBLE-ENTRY VOUCHER BUILDER</div>
          <h2 className="mt-1 text-xl font-bold">開立會計傳票（journal_entries & lines）</h2>
          <p className="mt-1 text-xs text-neutral-600">
            必須符合 <code className="font-mono">SUM(debit_amount) === SUM(credit_amount)</code> 且目標會計期間為{" "}
            <code className="font-mono">OPEN</code>，否則系統強制阻擋過帳。
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/finance", {
                action: "create_journal",
                payload: {
                  voucher_date: voucherDate,
                  accounting_period_id: selectedPeriod?.id ?? periodId,
                  store_id: "STORE-TPE-001",
                  source_type: "MANUAL",
                  source_id: null,
                  description,
                  created_by: "EMP-004",
                  post_immediately: true,
                  lines: [
                    {
                      account_id: debitAcc,
                      debit_amount: Number(debitAmt),
                      credit_amount: 0,
                      line_description: `${description} (借方)`,
                    },
                    {
                      account_id: creditAcc,
                      debit_amount: 0,
                      credit_amount: Number(creditAmt),
                      line_description: `${description} (貸方)`,
                    },
                  ],
                },
              });
            }}
            className="mt-4 space-y-3 text-xs"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-bold">傳票日期</label>
                <input type="date" value={voucherDate} onChange={(e) => setVoucherDate(e.target.value)} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">會計期間</label>
                <select value={selectedPeriod?.id ?? periodId} onChange={(e) => setPeriodId(e.target.value)} className="px-input">
                  {periods.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.period_year}/{p.period_month} ({p.period_status})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold">傳票摘要 (description)</label>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="px-input" />
            </div>

            <div className="grid gap-3 rounded-xl border border-px-ink/30 bg-px-paper/60 p-3.5 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="font-mono text-[11px] font-bold text-px-navy">借方明細 (DEBIT)</div>
                <select value={debitAcc} onChange={(e) => setDebitAcc(e.target.value)} className="px-input">
                  {accounts.filter((a) => a.is_active).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_code} {a.account_name}
                    </option>
                  ))}
                </select>
                <input type="number" step="0.01" min={0} value={debitAmt} onChange={(e) => setDebitAmt(Number(e.target.value))} className="px-input" />
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[11px] font-bold text-px-red">貸方明細 (CREDIT)</div>
                <select value={creditAcc} onChange={(e) => setCreditAcc(e.target.value)} className="px-input">
                  {accounts.filter((a) => a.is_active).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_code} {a.account_name}
                    </option>
                  ))}
                </select>
                <input type="number" step="0.01" min={0} value={creditAmt} onChange={(e) => setCreditAmt(Number(e.target.value))} className="px-input" />
              </div>
            </div>

            <div
              className={`flex items-center justify-between rounded-xl border border-px-ink px-4 py-2.5 font-bold ${
                isBalanced ? "bg-px-mint" : "bg-[#fde2e4] text-px-red"
              }`}
            >
              <span>借方 {formatNtd(debitAmt)} vs 貸方 {formatNtd(creditAmt)}</span>
              <span>{isBalanced ? "✓ 借貸平衡" : "✕ 借貸不平 (禁止過帳)"}</span>
            </div>

            <button type="submit" disabled={busy} className="px-btn px-btn-navy w-full">
              開立並過帳傳票 (POSTED) ↗︎
            </button>
          </form>
        </section>

        {/* Accounting Periods & Chart of Accounts */}
        <section className="px-card p-6">
          <div className="px-section-label text-px-navy font-bold">02 / PERIODS & CHART OF ACCOUNTS</div>
          <h2 className="mt-1 text-xl font-bold">會計期間鎖帳與會計科目表</h2>

          <div className="mt-4 space-y-2.5">
            {periods.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-[1.5px] border-px-ink bg-px-ice/70 px-4 py-3 text-xs"
              >
                <div>
                  <div className="font-bold text-sm">
                    {p.period_year} 年 {p.period_month} 月 ({p.id})
                  </div>
                  <div className="font-mono text-[11px] text-neutral-600">
                    {p.start_date} ~ {p.end_date}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border border-px-ink px-3 py-0.5 font-mono font-bold ${
                      p.period_status === "OPEN" ? "bg-px-mint" : "bg-px-blush text-px-red"
                    }`}
                  >
                    {p.period_status}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      mutate("/api/finance", { action: "toggle_period", id: p.id, actor_id: "EMP-004" })
                    }
                    className="rounded-lg border border-px-ink bg-white px-3 py-1 font-bold hover:bg-px-yellow"
                  >
                    {p.period_status === "OPEN" ? "執行關帳" : "重新開帳"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t-[1.5px] border-px-ink/20 pt-4">
            <h3 className="text-sm font-bold">會計科目表（chart_of_accounts · {accounts.length} 科目）</h3>
            <div className="mt-2.5 max-h-56 overflow-y-auto rounded-xl border border-px-ink/30">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-px-ink/30 bg-px-paper font-mono">
                  <tr>
                    <th className="px-3 py-2">代碼</th>
                    <th className="px-3 py-2">科目名稱</th>
                    <th className="px-3 py-2">類別 / 餘額</th>
                    <th className="px-3 py-2 text-right">狀態</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {accounts.map((a) => (
                    <tr key={a.id}>
                      <td className="px-3 py-2 font-mono font-bold">{a.account_code}</td>
                      <td className="px-3 py-2 font-medium">{a.account_name}</td>
                      <td className="px-3 py-2 font-mono text-[10px]">
                        {a.account_type} · {a.normal_balance}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => mutate("/api/finance", { action: "toggle_account", id: a.id })}
                          className={`rounded-full border border-px-ink px-2 py-0.5 text-[10px] font-bold ${
                            a.is_active ? "bg-px-mint" : "bg-neutral-200"
                          }`}
                        >
                          {a.is_active ? "啟用" : "停用"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void mutate("/api/finance", {
                  action: "create_account",
                  payload: {
                    account_code: accCode,
                    account_name: accName,
                    account_type: accType,
                    parent_account_id: null,
                    normal_balance: accType === "LIABILITY" || accType === "EQUITY" || accType === "REVENUE" ? "CREDIT" : "DEBIT",
                  },
                });
              }}
              className="mt-3 grid grid-cols-[90px_1fr_110px_80px] gap-2 text-xs"
            >
              <input type="text" value={accCode} onChange={(e) => setAccCode(e.target.value)} placeholder="代碼" className="px-input" />
              <input type="text" value={accName} onChange={(e) => setAccName(e.target.value)} placeholder="科目名稱" className="px-input" />
              <select value={accType} onChange={(e) => setAccType(e.target.value as "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE")} className="px-input">
                <option value="EXPENSE">EXPENSE</option>
                <option value="ASSET">ASSET</option>
                <option value="LIABILITY">LIABILITY</option>
                <option value="REVENUE">REVENUE</option>
              </select>
              <button type="submit" disabled={busy} className="rounded-lg border border-px-ink bg-px-navy font-bold text-white">
                新增
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Journal Entries Ledger */}
      <section className="px-card mt-8 overflow-hidden">
        <div className="border-b-[1.5px] border-px-ink bg-px-paper px-5 py-3.5">
          <span className="px-section-label text-px-navy font-bold">03 / GENERAL LEDGER VOUCHERS</span>
          <h2 className="text-lg font-bold">總帳傳票與分錄明細（涵蓋銷售 / 報廢 / 採購 / 盤點 / 薪資 / 費用拋轉）</h2>
        </div>
        <div className="divide-y divide-neutral-200">
          {entries.map((je) => {
            const jeLines = lines.filter((l) => l.journal_entry_id === je.id);
            const totalD = roundMoney(jeLines.reduce((s, l) => s + l.debit_amount, 0));
            const totalC = roundMoney(jeLines.reduce((s, l) => s + l.credit_amount, 0));
            return (
              <div key={je.id} className="p-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-px-navy">{je.voucher_no}</span>
                    <span className="rounded-full border border-px-ink bg-px-sky px-2.5 py-0.5 font-mono text-[10px] font-bold">
                      {je.source_type}
                    </span>
                    <span className="rounded-full border border-px-ink bg-px-mint px-2.5 py-0.5 font-mono text-[10px] font-bold">
                      {je.posting_status}
                    </span>
                    <span className="text-xs font-semibold">{je.description}</span>
                  </div>
                  <div className="font-mono text-xs text-neutral-600">
                    {je.voucher_date} · 期間 {je.accounting_period_id} · 借貸 {formatNtd(totalD)} / {formatNtd(totalC)}
                  </div>
                </div>

                <div className="mt-2.5 grid gap-1.5 rounded-xl border border-px-ink/20 bg-px-paper/50 p-3 text-xs">
                  {jeLines.map((line) => {
                    const acc = accounts.find((a) => a.id === line.account_id);
                    return (
                      <div key={line.id} className="grid grid-cols-[1fr_110px_110px] items-center gap-2">
                        <div>
                          <span className="font-mono font-bold text-px-navy">{acc?.account_code}</span>{" "}
                          <span className="font-semibold">{acc?.account_name}</span>{" "}
                          <span className="text-neutral-500">— {line.line_description}</span>
                        </div>
                        <div className="text-right font-mono font-bold">
                          {line.debit_amount > 0 ? `借 ${formatNtd(line.debit_amount)}` : "—"}
                        </div>
                        <div className="text-right font-mono font-bold text-px-red">
                          {line.credit_amount > 0 ? `貸 ${formatNtd(line.credit_amount)}` : "—"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
