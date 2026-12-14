# 團隊擴充整合指南（不刪除原 Skill 檔案的擴充設計）

本文件補充說明四位組員在 `px-mart-erp` 中如何分工、如何串接財務模組，以及如何將本地 Demo 資料庫無痛升級至 PostgreSQL / MySQL。

## 1. 與原組員 Skill (`px-mart-erp-copilot`) 的整合原則
- **零刪減**：`.agents/skills/px-mart-erp-copilot/` 內所有檔案（`SKILL.md`、`README.md`、`references/*`、`scripts/*`）皆維持原始版本。
- **單一真理自動產生**：`db/schema.sql`、`db/seed.json`、`db/seed.sql` 與 `src/types/erp.ts` 皆直接由組員腳本生成，並通過 `validate_schema.py` 檢查。
- **擴充文件獨立存放**：新增之說明與架構指南統一放在專案根目錄 `README.md` 與 `docs/`，不覆寫組員的 Markdown 文件。

## 2. 跨模組拋轉對接點（財務模組為匯流核心）

| 來源模組 | 觸發動作 | 財務模組建立/更新資料表 | 傳票 `source_type` |
| :--- | :--- | :--- | :--- |
| 行銷 (`marketing`) | POS / 小時達結帳 | `sales_payments` + `journal_entries` + `journal_entry_lines` | `SALES` |
| 行銷 (`marketing`) | 生鮮／即期品報廢 | `journal_entries` + `journal_entry_lines`（依批號進價 `unit_cost`） | `SCRAP` |
| 生產 (`production`) | 採購驗收合格入庫 | `accounts_payable` + `journal_entries` | `PURCHASE` |
| 生產 (`production`) | 門市盤點覆核 | `journal_entries`（盤盈收入 / 盤損費用） | `STOCK_COUNT` |
| 人力 (`hr`) | 薪資單確認 (`CONFIRMED`) | 財務執行 `payroll_payments` + `journal_entries` 並回寫 `PAID` | `PAYROLL` |
| 財務 (`finance`) | 門市日結對帳覆核 | `store_daily_closings` + `journal_entries` | `DAILY_CLOSING` |
| 財務 (`finance`) | 營業費用撥款 | `expense_records` + `journal_entries` | `EXPENSE` |

## 3. 財務模組內建防呆檢核（Invariants）
1. **複式簿記借貸平衡**：`SUM(debit_amount) === SUM(credit_amount)` 且大於 0；單筆明細不可同時填借方與貸方。
2. **會計期間鎖帳檢查**：`accounting_periods.period_status === 'CLOSED'` 時，禁止新增或過帳任何傳票。
3. **應付帳款防超付**：累計付款金額不得大於 `accounts_payable.invoice_amount`。
4. **門市日結差異控管**：只要 `cash_difference !== 0` 或刷卡／電支實收與系統不符，自動標記 `PENDING_REVIEW` 強制主管覆核。
