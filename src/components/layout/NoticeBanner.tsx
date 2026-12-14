"use client";

import type { ToastNotice } from "@/hooks/useErpData";

export function NoticeBanner({
  notice,
  onClose,
}: {
  notice: ToastNotice | null;
  onClose: () => void;
}) {
  if (!notice) return null;

  const isErr = notice.type === "error";
  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-6 flex items-start justify-between gap-4 rounded-xl border-[1.5px] border-px-ink px-4 py-3 text-sm font-medium shadow-brutal-sm ${
        isErr ? "bg-[#fde2e4] text-[#8b0000]" : "bg-px-mint text-px-ink"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-px-ink bg-current" />
        <span>{notice.text}</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="shrink-0 rounded-md px-2 py-0.5 text-xs font-bold hover:bg-black/10"
        aria-label="關閉訊息"
      >
        ✕
      </button>
    </div>
  );
}
