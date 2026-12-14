"use client";

import Link from "next/link";
import { useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getStoreLabel, roundMoney, todayDate } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";

export function HrWorkspace() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();

  const employees = snapshot?.tables.employees ?? [];
  const schedules = snapshot?.tables.work_schedules ?? [];
  const attendance = snapshot?.tables.attendance_records ?? [];
  const supports = snapshot?.tables.support_records ?? [];
  const salaries = snapshot?.tables.salary_records ?? [];

  // Schedule form
  const [schEmpId, setSchEmpId] = useState("EMP-003");
  const [shiftType, setShiftType] = useState<"MORNING" | "EVENING">("EVENING");
  const [schDate, setSchDate] = useState(todayDate());

  // Cross-store support form
  const [supEmpId, setSupEmpId] = useState("EMP-002");
  const [supHours, setSupHours] = useState(4);

  // Salary calculation form
  const [salEmpId, setSalEmpId] = useState("EMP-003");
  const [salHours, setSalHours] = useState(104);
  const [salOvertimePay, setSalOvertimePay] = useState(0);
  const [salBonus, setSalBonus] = useState(500);
  const [salDeduction, setSalDeduction] = useState(420);

  // Add employee & Attendance forms
  const [newEmpName, setNewEmpName] = useState("周俊傑");
  const [newEmpType, setNewEmpType] = useState<"FULL_TIME" | "PART_TIME">("PART_TIME");
  const [attEmpId, setAttEmpId] = useState("EMP-003");
  const [attHours, setAttHours] = useState(9);

  const selectedSalEmp = employees.find((e) => e.id === salEmpId);
  const previewBase = selectedSalEmp?.employee_type === "FULL_TIME" ? 36000 : roundMoney(195 * salHours);
  const previewNet = roundMoney(previewBase + salOvertimePay + salBonus - salDeduction);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.2%]">
      <NoticeBanner notice={notice} onClose={clearNotice} />

      <div className="mb-7 rounded-2xl border-[1.5px] border-px-ink bg-px-periwinkle p-6 shadow-brutal">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="px-section-label font-bold text-px-navy">
              HR MODULE · 5 TABLES · 51 COLUMNS
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              人力資源模組（排班 · 出勤加班 · 跨店支援 · 計薪拋轉）
            </h1>
            <p className="mt-1.5 text-sm text-neutral-800">
              依正職（月薪制）與 PT（時薪制）計算實發薪資；確認為 <code className="rounded bg-white px-1 font-mono">CONFIRMED</code> 後拋轉財務執行撥款。
            </p>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full border border-px-ink bg-white px-3 py-1 text-xs font-bold">
              在職員工 {snapshot?.kpis.active_employees_count ?? 0} 位
            </span>
            <span className="rounded-full border border-px-ink bg-white px-3 py-1 text-xs font-bold text-px-navy">
              跨店支援 {snapshot?.kpis.total_support_hours ?? 0} 小時
            </span>
          </div>
        </div>
      </div>

      {/* Employees + Support */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="px-card overflow-hidden">
          <div className="border-b-[1.5px] border-px-ink bg-px-paper px-5 py-3.5">
            <span className="px-section-label text-px-navy font-bold">01 / EMPLOYEES ROSTER</span>
            <h2 className="text-lg font-bold">門市與總部員工名冊（employees）</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-px-ink/30 bg-px-ice/60 font-mono">
                <tr>
                  <th className="px-4 py-2.5">編號 / 姓名</th>
                  <th className="px-4 py-2.5">類別</th>
                  <th className="px-4 py-2.5">門市 / 部門</th>
                  <th className="px-4 py-2.5">技能認證</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-px-paper/50">
                    <td className="px-4 py-3">
                      <div className="font-bold">{emp.name}</div>
                      <div className="font-mono text-[10px] text-neutral-500">{emp.id}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border border-px-ink px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          emp.employee_type === "FULL_TIME" ? "bg-px-mint" : "bg-px-yellow"
                        }`}
                      >
                        {emp.employee_type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>{getStoreLabel(emp.store_id)}</div>
                      <div className="text-neutral-500">{emp.department}</div>
                    </td>
                    <td className="px-4 py-3 text-neutral-700">{emp.skills}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Quick Schedule + Cross-store Support */}
        <section className="px-card p-5">
          <div className="px-section-label text-px-navy font-bold">02 / SCHEDULING & CROSS-STORE SUPPORT</div>
          <h2 className="mt-1 text-lg font-bold">快速排班與跨店支援調度</h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/hr", {
                action: "create_schedule",
                payload: {
                  employee_id: schEmpId,
                  store_id: "STORE-TPE-001",
                  work_date: schDate,
                  shift_type: shiftType,
                  start_time: shiftType === "MORNING" ? "07:30:00" : "14:00:00",
                  end_time: shiftType === "MORNING" ? "16:30:00" : "22:00:00",
                  department: "收銀課",
                },
              });
            }}
            className="mt-3 space-y-2.5 rounded-xl border border-px-ink/30 bg-px-paper/50 p-3.5 text-xs"
          >
            <div className="font-bold">新增門市排班 (work_schedules)</div>
            <div className="grid grid-cols-3 gap-2">
              <select value={schEmpId} onChange={(e) => setSchEmpId(e.target.value)} className="px-input">
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
              <select value={shiftType} onChange={(e) => setShiftType(e.target.value as "MORNING" | "EVENING")} className="px-input">
                <option value="MORNING">早班</option>
                <option value="EVENING">晚班</option>
              </select>
              <input type="date" value={schDate} onChange={(e) => setSchDate(e.target.value)} className="px-input" />
            </div>
            <button type="submit" disabled={busy} className="px-btn px-btn-dark w-full py-2 text-xs">
              建立排班紀錄
            </button>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/hr", {
                action: "create_support",
                payload: {
                  employee_id: supEmpId,
                  original_store_id: "STORE-TPE-001",
                  support_store_id: "STORE-TPE-002",
                  original_department: "生鮮部",
                  support_department: "生鮮部",
                  support_date: todayDate(),
                  start_time: "13:00:00",
                  end_time: "17:00:00",
                  support_hours: Number(supHours),
                },
              });
            }}
            className="mt-3 space-y-2.5 rounded-xl border border-px-ink/30 bg-px-ice/50 p-3.5 text-xs"
          >
            <div className="font-bold">跨店支援調度 (support_records · 大安店 → 信義店)</div>
            <div className="grid grid-cols-2 gap-2">
              <select value={supEmpId} onChange={(e) => setSupEmpId(e.target.value)} className="px-input">
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
              <input type="number" min={1} max={8} value={supHours} onChange={(e) => setSupHours(Number(e.target.value))} className="px-input" />
            </div>
            <button type="submit" disabled={busy} className="px-btn px-btn-navy w-full py-2 text-xs">
              核准跨店支援
            </button>
          </form>

          <div className="mt-3 text-[11px] text-neutral-600">
            現有 {schedules.length} 筆排班 · {attendance.length} 筆打卡 · {supports.length} 筆跨店支援
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const targetSch = schedules.find((s) => s.employee_id === attEmpId) ?? schedules[0];
              if (!targetSch) return;
              void mutate("/api/hr", {
                action: "record_attendance",
                payload: {
                  employee_id: attEmpId,
                  schedule_id: targetSch.id,
                  clock_in: `${todayDate()} 08:30:00`,
                  clock_out: `${todayDate()} 17:30:00`,
                  actual_work_hours: Number(attHours),
                  attendance_status: "NORMAL",
                },
              });
            }}
            className="mt-3 grid grid-cols-[1fr_90px_90px] gap-2 rounded-xl border border-px-ink/30 bg-white p-2.5 text-xs"
          >
            <select value={attEmpId} onChange={(e) => setAttEmpId(e.target.value)} className="px-input">
              {employees.map((e) => (
                <option key={e.id} value={e.id}>打卡：{e.name}</option>
              ))}
            </select>
            <input type="number" min={1} max={14} value={attHours} onChange={(e) => setAttHours(Number(e.target.value))} className="px-input" />
            <button type="submit" disabled={busy} className="rounded-lg border border-px-ink bg-px-mint font-bold">
              登錄出勤
            </button>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/hr", {
                action: "create_employee",
                payload: {
                  store_id: "STORE-TPE-001",
                  name: newEmpName,
                  employee_type: newEmpType,
                  department: "收銀課",
                  phone: "0988-123-456",
                  skills: "POS收銀,賣場補貨",
                },
              });
            }}
            className="mt-2.5 grid grid-cols-[1fr_110px_90px] gap-2 rounded-xl border border-px-ink/30 bg-white p-2.5 text-xs"
          >
            <input type="text" value={newEmpName} onChange={(e) => setNewEmpName(e.target.value)} placeholder="新員工姓名" className="px-input" />
            <select value={newEmpType} onChange={(e) => setNewEmpType(e.target.value as "FULL_TIME" | "PART_TIME")} className="px-input">
              <option value="PART_TIME">PT 計時</option>
              <option value="FULL_TIME">正職</option>
            </select>
            <button type="submit" disabled={busy} className="rounded-lg border border-px-ink bg-px-navy font-bold text-white">
              新增員工
            </button>
          </form>
        </section>
      </div>

      {/* Salary Calculation & Handoff to Finance */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="px-card p-6">
          <div className="px-section-label text-px-navy font-bold">03 / SALARY CALCULATION</div>
          <h2 className="mt-1 text-lg font-bold">月結薪資試算（正職 / PT 公式）</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void mutate("/api/hr", {
                action: "create_salary",
                payload: {
                  employee_id: salEmpId,
                  salary_year: 2026,
                  salary_month: 12,
                  base_salary: selectedSalEmp?.employee_type === "FULL_TIME" ? 36000 : null,
                  hourly_rate: selectedSalEmp?.employee_type === "PART_TIME" ? 195 : null,
                  total_work_hours: Number(salHours),
                  overtime_hours: 0,
                  overtime_pay: Number(salOvertimePay),
                  attendance_bonus: Number(salBonus),
                  other_allowance: 0,
                  total_deduction: Number(salDeduction),
                  confirm_immediately: true,
                },
              });
            }}
            className="mt-4 space-y-3 text-xs"
          >
            <div>
              <label className="mb-1 block font-bold">選擇計薪員工</label>
              <select value={salEmpId} onChange={(e) => setSalEmpId(e.target.value)} className="px-input">
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} ({e.employee_type})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-bold">計薪工時 (hr)</label>
                <input type="number" min={1} value={salHours} onChange={(e) => setSalHours(Number(e.target.value))} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">加班費</label>
                <input type="number" min={0} value={salOvertimePay} onChange={(e) => setSalOvertimePay(Number(e.target.value))} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">全勤／津貼</label>
                <input type="number" min={0} value={salBonus} onChange={(e) => setSalBonus(Number(e.target.value))} className="px-input" />
              </div>
              <div>
                <label className="mb-1 block font-bold">勞健保扣款</label>
                <input type="number" min={0} value={salDeduction} onChange={(e) => setSalDeduction(Number(e.target.value))} className="px-input" />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-px-ink bg-px-ice px-3.5 py-2.5 text-sm">
              <span>實發應付薪資 (net_salary)</span>
              <span className="font-bold text-px-navy">{formatNtd(previewNet)}</span>
            </div>
            <button type="submit" disabled={busy} className="px-btn px-btn-navy w-full">
              產生薪資單並確認 (CONFIRMED) ↗︎
            </button>
          </form>
        </section>

        <section className="px-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-px-ink bg-px-paper px-5 py-3.5">
            <h3 className="font-bold">薪資紀錄與財務撥款對接（salary_records）</h3>
            <Link href="/finance/payroll" className="text-xs font-bold text-px-navy underline">
              前往財務薪資撥款頁 ↗︎
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-px-ink/30 bg-px-ice/60 font-mono">
                <tr>
                  <th className="px-4 py-2.5">薪資單號 / 員工</th>
                  <th className="px-4 py-2.5">年月</th>
                  <th className="px-4 py-2.5 text-right">工時</th>
                  <th className="px-4 py-2.5 text-right">實發薪資</th>
                  <th className="px-4 py-2.5">狀態 / 拋轉</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {salaries.map((sal) => {
                  const emp = employees.find((e) => e.id === sal.employee_id);
                  return (
                    <tr key={sal.id} className="hover:bg-px-paper/50">
                      <td className="px-4 py-3">
                        <div className="font-bold">{emp?.name ?? sal.employee_id}</div>
                        <div className="font-mono text-[10px] text-neutral-500">{sal.id}</div>
                      </td>
                      <td className="px-4 py-3 font-mono">{sal.salary_year}/{sal.salary_month}</td>
                      <td className="px-4 py-3 text-right">{sal.total_work_hours}h</td>
                      <td className="px-4 py-3 text-right font-bold text-px-navy">{formatNtd(sal.net_salary)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full border border-px-ink px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                              sal.payment_status === "PAID"
                                ? "bg-px-mint"
                                : sal.payment_status === "CONFIRMED"
                                  ? "bg-px-yellow"
                                  : "bg-white"
                            }`}
                          >
                            {sal.payment_status}
                          </span>
                          {sal.payment_status === "DRAFT" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => mutate("/api/hr", { action: "confirm_salary", id: sal.id })}
                              className="rounded border border-px-ink bg-white px-2 py-0.5 text-[11px] font-bold hover:bg-px-sky"
                            >
                              確認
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
      </div>
    </div>
  );
}
