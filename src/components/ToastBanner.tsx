"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useFlorist } from "@/context/FloristContext";

export function ToastBanner() {
  const { toast, clearToast } = useFlorist();

  if (!toast) return null;

  const toneStyles =
    toast.tone === "error"
      ? "border-rose-200 bg-rose-50 text-rose-900"
      : toast.tone === "info"
        ? "border-[#E5DFD7] bg-white text-[#2C302E]"
        : "border-[#4A6B5D]/20 bg-[#2C302E] text-[#FAF9F6]";

  const Icon =
    toast.tone === "error"
      ? AlertCircle
      : toast.tone === "info"
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-[70] max-w-sm animate-[fadeIn_0.2s_ease-out]"
    >
      <div
        className={`flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg ${toneStyles}`}
      >
        <Icon className="h-5 w-5 shrink-0" />
        <p className="text-sm font-medium leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Tutup notifikasi"
          className="ml-1 rounded-full p-1 opacity-70 transition hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
