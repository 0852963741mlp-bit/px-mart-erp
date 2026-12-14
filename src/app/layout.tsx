import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";

export const metadata: Metadata = {
  title: "全聯福利中心 PX Mart ERP — 四大模組整合系統",
  description:
    "專為全聯福利中心打造之四大模組 ERP（銷售行銷、生產庫存、人力資源、財務管理），100% 對齊 29 表 / 250 欄位 Schema。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body className="min-h-screen flex flex-col bg-px-paper text-px-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-px-yellow focus:px-4 focus:py-2 focus:font-bold focus:text-px-ink focus:border focus:border-px-ink"
        >
          跳至主要內容
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <MobileBottomBar />
      </body>
    </html>
  );
}
