# 全聯福利中心 PX Mart ERP 四大模組整合系統

本專案為 **全聯（PX Mart）ERP 管理資訊系統專題** 的完整全端系統，完整實作 **銷售與行銷（Marketing）**、**生產與庫存（Production）**、**人力資源（HR）**、**財務管理（Finance）** 四大模組，嚴格對齊組員建立的 `px-mart-erp-copilot` Skill（29 張官方資料表、250 個欄位）。

> **原組員檔案零改動承諾**：原 `px-mart-erp-copilot` 完整保留於 `.agents/skills/px-mart-erp-copilot/`，未刪除或改動任何原始 `.md` 或 `.py` 檔案；本專案以**擴充方式**提供前後端系統、MySQL 資料庫腳本、商品圖片、豐富測試假資料與團隊協作指南。

---

## 一、快速啟動（給隊友：載下來 3 步驟就能跑）

### 方式 A：免裝資料庫直接啟動（預設模式）
專案已內建完整 29 表假資料（`db/seed.json`），載下來不需設定資料庫就能直接體驗全部四大模組：

```bash
git clone <你的_REPO_URL>
cd px-mart-erp
npm install
npm run dev
```
開啟 `http://localhost:3000` 即可使用（支援電腦與手機 RWD）。

---

### 方式 B：連接 MySQL 資料庫並灌入假資料（含一鍵 Docker MySQL）

本專案已完整附帶 **MySQL DDL (`db/schema.mysql.sql`)**、**MySQL 假資料 SQL (`db/seed.mysql.sql`)** 與 **`mysql2` 後端驅動**。

#### 1. 如果你電腦有 Docker（最簡單一鍵啟動 MySQL + 自動建表灌假資料）：
```bash
docker compose up -d
cp .env.example .env.local
# 取消 .env.local 內 DB_DRIVER=mysql 與 MYSQL_* 的註解後：
npm run dev
```
> `docker-compose.yml` 啟動時會自動載入 `db/schema.mysql.sql` 與 `db/seed.mysql.sql`，直接建好 29 張表與全聯假資料！

#### 2. 如果你使用自己電腦的 MySQL / XAMPP / MAMP：
```bash
cp .env.example .env.local
# 在 .env.local 設定你的 MYSQL_HOST / MYSQL_PORT / MYSQL_USER / MYSQL_PASSWORD / MYSQL_DATABASE
npm run db:mysql:init   # 一鍵建 29 張表並灌入 db/seed.json 假資料
npm run dev
```

---

## 二、如何上傳到 GitHub（給你自己）

專案已設定好 `.gitignore`（自動忽略 `node_modules/`、`.next/`、`.env.local`、`db/runtime-db.json`，並**保留**所有程式碼、`db/schema.mysql.sql`、`db/seed.mysql.sql`、`db/seed.json`、`public/images/` 與 `.agents/skills/`）：

```bash
cd /Users/qv/.gemini/antigravity/scratch/px-mart-erp
git init
git add .
git commit -m "feat: full 4-module PX Mart ERP with MySQL schema, enriched seed data, and Finance module"
git branch -M main
git remote add origin <你的_GITHUB_REPO_URL>
git push -u origin main
```

---

## 三、四位組員檔案對應（下載後可直接分頭改自己那份）

| 組員負責模組 | 前端頁面 | UI 元件資料夾 | 後端 Service & API | 專屬資料表數 |
| :--- | :--- | :--- | :--- | :---: |
| **銷售行銷** | `src/app/marketing/` | `src/components/marketing/` | `src/services/marketing.service.ts` · `/api/marketing` | 4 表 |
| **生產庫存** | `src/app/production/` | `src/components/production/` | `src/services/production.service.ts` · `/api/production` | 10 表 |
| **人力資源** | `src/app/hr/` | `src/components/hr/` | `src/services/hr.service.ts` · `/api/hr` | 5 表 |
| **財務管理** | `src/app/finance/` | `src/components/finance/` | `src/services/finance.service.ts` · `/api/finance` | 10 表 |
| **跨模組總覽** | `src/app/integration/` | — | `src/services/erp.service.ts` · `/api/erp` | 29 表聚合 |

---

## 四、常用指令

```bash
npm run schema:validate   # 檢查 seed.json / schema.sql / schema.mysql.sql / erp.ts 是否 100% 符合 29 表規範
npm run db:seed:enrich    # 重新產生豐富版 29 表假資料 (db/seed.json, db/seed.sql, db/seed.mysql.sql)
npm run db:mysql:init     # 將 29 表 DDL 與假資料灌入 MySQL
npm run build             # 正式環境編譯檢查
```
