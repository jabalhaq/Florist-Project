import React from "react";
import Link from "next/link";
import { Flower2, Instagram, MapPin, Phone } from "lucide-react";
import { STORE_NAME } from "@/data/mock-data";

export function Footer() {
  return (
    <footer className="no-print border-t border-[#E5DFD7] bg-[#F4E7E1]/45">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4A6B5D] text-[#FAF9F6]">
                <Flower2 className="h-4 w-4" />
              </span>
              <span className="font-serif text-2xl font-semibold text-[#2C302E]">
                {STORE_NAME}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#646B67]">
              Atelier bunga kontemporer yang merangkai setiap momen istimewa
              dengan bunga potong segar pilihan, kertas wrapping premium, dan
              kartu ucapan personal.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A6B5D]">
              Navigasi Cepat
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#2C302E]/85">
              <li>
                <Link href="/#katalog" className="hover:text-[#4A6B5D]">
                  Katalog Buket
                </Link>
              </li>
              <li>
                <Link href="/cek-pesanan" className="hover:text-[#4A6B5D]">
                  Cek Status Pesanan
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-[#4A6B5D]">
                  Halaman Checkout
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#4A6B5D]">
                  Masuk / Daftar Akun
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A6B5D]">
              Atelier & Pengiriman
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#646B67]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
                <span>Jl. Senopati No. 62, Kebayoran Baru, Jakarta Selatan</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#4A6B5D]" />
                <span>+62 812-3456-7890 (08:00 – 20:00 WIB)</span>
              </li>
              <li className="flex items-center gap-2">
                <Instagram className="h-4 w-4 shrink-0 text-[#4A6B5D]" />
                <span>@bloomandco.atelier</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E5DFD7] pt-6 text-xs text-[#646B67] sm:flex-row">
          <p>
            © 2026 {STORE_NAME} Botanical Atelier. Seluruh
            hak cipta dilindungi.
          </p>
          <p>Palet Estetika Natural • Siap Integrasi Supabase</p>
        </div>
      </div>
    </footer>
  );
}
