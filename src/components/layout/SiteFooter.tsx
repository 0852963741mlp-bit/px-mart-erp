import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-[#0c1659] bg-px-navy text-white">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-[4.2%] sm:py-12">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
          <div>
            <Image
              src="/images/pxmart-logo-white.svg"
              alt="全聯福利中心 PX Mart"
              width={260}
              height={30}
              className="h-9 w-auto sm:h-11"
            />
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80">
              全聯福利中心 ERP 管理資訊系統專題 — 整合銷售行銷（4表）、生產庫存（10表）、人力資源（5表）與財務管理（10表），嚴格遵守團隊 29 張表、250 個欄位唯一真理規範。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div className="space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-px-sky">
                四大模組
              </div>
              <ul className="space-y-1.5 text-white/85">
                <li>
                  <Link href="/marketing" className="hover:text-px-sky">
                    銷售與行銷 ↗︎
                  </Link>
                </li>
                <li>
                  <Link href="/production" className="hover:text-px-sky">
                    生產與庫存 ↗︎
                  </Link>
                </li>
                <li>
                  <Link href="/hr" className="hover:text-px-sky">
                    人力資源 ↗︎
                  </Link>
                </li>
                <li>
                  <Link href="/finance" className="hover:text-px-sky">
                    財務管理 ↗︎
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-px-sky">
                財務子系統
              </div>
              <ul className="space-y-1.5 text-white/85">
                <li>
                  <Link href="/finance" className="hover:text-px-sky">
                    門市日結與收款
                  </Link>
                </li>
                <li>
                  <Link href="/finance/ledger" className="hover:text-px-sky">
                    總帳傳票與期間
                  </Link>
                </li>
                <li>
                  <Link href="/finance/payables" className="hover:text-px-sky">
                    應付帳款與費用
                  </Link>
                </li>
                <li>
                  <Link href="/finance/payroll" className="hover:text-px-sky">
                    薪資撥款管理
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-px-sky">
                架構整合
              </div>
              <ul className="space-y-1.5 text-white/85">
                <li>
                  <Link href="/integration" className="hover:text-px-sky">
                    跨模組資料流 ↗︎
                  </Link>
                </li>
                <li>
                  <a href="#top" className="hover:text-px-sky">
                    回到頂端 ↑
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/20 pt-5 text-xs text-white/70 sm:flex-row sm:items-center">
          <span>© 2026 PX Mart ERP 專題團隊 · 保留原組員 px-mart-erp-copilot Skill 完整相容性</span>
          <span className="font-mono text-[11px] text-px-sky">
            4 MODULES · 29 TABLES · 250 COLUMNS · SINGLE SOURCE OF TRUTH
          </span>
        </div>
      </div>
    </footer>
  );
}
