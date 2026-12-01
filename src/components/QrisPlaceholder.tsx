import React from "react";
import { QRIS_MERCHANT_INFO } from "@/data/mock-data";

export function QrisPlaceholder({ amountLabel }: { amountLabel?: string }) {
  return (
    <div className="rounded-2xl border border-[#E5DFD7] bg-white p-5 text-center shadow-xs">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#F4E7E1] px-3 py-1 text-[11px] font-bold tracking-widest text-[#2C302E]">
        QRIS STATIS • GPN
      </div>
      <p className="mt-2.5 text-sm font-bold text-[#2C302E]">
        {QRIS_MERCHANT_INFO.merchantName}
      </p>
      <p className="text-[11px] text-[#646B67]">
        NMID: {QRIS_MERCHANT_INFO.nmid} • {QRIS_MERCHANT_INFO.city}
      </p>

      {/* Stylized Static QR Code Vector */}
      <div className="mx-auto my-4 flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-[#E5DFD7] bg-[#FAF9F6] p-3">
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full text-[#2C302E]"
          aria-label="Kode QRIS Statis Bloom & Co."
        >
          {/* Top-left finder */}
          <rect
            x="6"
            y="6"
            width="30"
            height="30"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
          />
          <rect x="15" y="15" width="12" height="12" rx="2" fill="#4A6B5D" />

          {/* Top-right finder */}
          <rect
            x="84"
            y="6"
            width="30"
            height="30"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
          />
          <rect x="93" y="15" width="12" height="12" rx="2" fill="#4A6B5D" />

          {/* Bottom-left finder */}
          <rect
            x="6"
            y="84"
            width="30"
            height="30"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
          />
          <rect x="15" y="93" width="12" height="12" rx="2" fill="#4A6B5D" />

          {/* Matrix blocks */}
          <rect x="44" y="8" width="6" height="6" fill="currentColor" />
          <rect x="54" y="8" width="10" height="6" fill="currentColor" />
          <rect x="70" y="8" width="6" height="6" fill="currentColor" />
          <rect x="44" y="18" width="12" height="6" fill="currentColor" />
          <rect x="64" y="18" width="12" height="6" fill="currentColor" />
          <rect x="44" y="28" width="6" height="8" fill="currentColor" />
          <rect x="56" y="28" width="8" height="8" fill="#4A6B5D" />
          <rect x="70" y="28" width="6" height="8" fill="currentColor" />

          <rect x="8" y="44" width="8" height="6" fill="currentColor" />
          <rect x="22" y="44" width="12" height="6" fill="currentColor" />
          <rect x="40" y="44" width="8" height="10" fill="currentColor" />
          <rect x="54" y="44" width="14" height="14" rx="2" fill="#4A6B5D" />
          <rect x="74" y="44" width="8" height="6" fill="currentColor" />
          <rect x="90" y="44" width="12" height="6" fill="currentColor" />
          <rect x="108" y="44" width="6" height="12" fill="currentColor" />

          <rect x="8" y="56" width="14" height="6" fill="currentColor" />
          <rect x="28" y="56" width="6" height="12" fill="currentColor" />
          <rect x="40" y="62" width="10" height="6" fill="currentColor" />
          <rect x="74" y="56" width="14" height="8" fill="currentColor" />
          <rect x="96" y="56" width="8" height="12" fill="currentColor" />

          <rect x="8" y="70" width="8" height="8" fill="currentColor" />
          <rect x="22" y="70" width="10" height="6" fill="currentColor" />
          <rect x="46" y="72" width="12" height="6" fill="currentColor" />
          <rect x="64" y="70" width="10" height="10" fill="currentColor" />
          <rect x="84" y="72" width="8" height="6" fill="currentColor" />
          <rect x="100" y="74" width="14" height="6" fill="currentColor" />

          <rect x="44" y="86" width="8" height="10" fill="currentColor" />
          <rect x="58" y="86" width="12" height="6" fill="currentColor" />
          <rect x="76" y="86" width="8" height="8" fill="#4A6B5D" />
          <rect x="90" y="86" width="12" height="10" fill="currentColor" />
          <rect x="108" y="86" width="6" height="14" fill="currentColor" />

          <rect x="44" y="104" width="14" height="8" fill="currentColor" />
          <rect x="64" y="102" width="8" height="10" fill="currentColor" />
          <rect x="78" y="104" width="16" height="8" fill="currentColor" />
          <rect x="100" y="104" width="14" height="8" fill="currentColor" />
        </svg>
      </div>

      {amountLabel && (
        <p className="text-xs font-medium text-[#2C302E]">
          Nominal Transfer:{" "}
          <span className="font-bold text-[#4A6B5D]">{amountLabel}</span>
        </p>
      )}
      <p className="mt-1 text-[11px] text-[#646B67]">
        Scan menggunakan BCA Mobile, Mandiri Livin&apos;, GoPay, OVO, atau Dana.
      </p>
    </div>
  );
}
