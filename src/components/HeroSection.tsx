import React from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  CalendarClock,
  Flower2,
  HeartHandshake,
  Sparkles,
} from "lucide-react";
import { HERO_IMAGE_URL } from "@/data/mock-data";
import { SafeImage } from "./SafeImage";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[#E5DFD7] bg-[#FAF9F6]">
      {/* Soft Botanical Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-[#F4E7E1]/75 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-[#E8EFEA]/80 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        {/* Editorial Text Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DFD7] bg-white/85 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#4A6B5D] shadow-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Rangkaian Segar Harian • Hand-Tied Atelier
          </div>

          <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#2C302E] sm:text-5xl lg:text-[3.5rem]">
            Rangkai Momen Berharga dengan Sentuhan{" "}
            <span className="italic text-[#4A6B5D]">Bunga Segar</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#646B67] sm:text-lg">
            Setiap buket Bloom &amp; Co. dirangkai khusus oleh florist kami
            menggunakan bunga potong pilihan. Sesuaikan ukuran, warna kertas
            wrapping, hingga kartu ucapan personal untuk orang terkasih.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#katalog"
              className="inline-flex items-center gap-2 rounded-full bg-[#4A6B5D] px-7 py-3.5 text-sm font-semibold text-[#FAF9F6] shadow-sm transition hover:bg-[#3B574B]"
            >
              Lihat Koleksi Buket
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <Link
              href="/cek-pesanan"
              className="inline-flex items-center gap-2 rounded-full border border-[#E5DFD7] bg-white px-6 py-3.5 text-sm font-semibold text-[#2C302E] transition hover:border-[#4A6B5D] hover:text-[#4A6B5D]"
            >
              Cek Status Pesanan
            </Link>
          </div>

          {/* Artisanal Trust Pillars */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#E5DFD7] pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
                <Flower2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#2C302E]">
                  Bunga Pilihan
                </p>
                <p className="text-xs text-[#646B67]">
                  Dipetik segar setiap pagi
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
                <HeartHandshake className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#2C302E]">
                  Custom Wrapping
                </p>
                <p className="text-xs text-[#646B67]">
                  5 palet &amp; kartu cetak
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
                <CalendarClock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#2C302E]">
                  Jadwal Fleksibel
                </p>
                <p className="text-xs text-[#646B67]">
                  Pilih slot pagi, siang, sore
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Visual Column */}
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto max-w-lg lg:ml-auto lg:max-w-none">
            <div className="overflow-hidden rounded-[2rem] border border-[#E5DFD7] bg-[#F4E7E1] p-2.5 shadow-xl">
              <div className="aspect-[4/4.4] overflow-hidden rounded-[1.5rem]">
                <SafeImage
                  src={HERO_IMAGE_URL}
                  alt="Rangkaian buket bunga mawar dan peony premium Bloom & Co."
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Floating Atelier Note Card */}
            <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-[#E5DFD7] bg-white/95 p-4 shadow-md backdrop-blur-sm sm:absolute sm:-bottom-5 sm:-left-6 sm:mt-0 sm:max-w-xs">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A6B5D]">
                  Signature Collection
                </p>
                <p className="mt-0.5 font-serif text-lg font-semibold text-[#2C302E]">
                  Gratis Kartu Ucapan Cetak
                </p>
                <p className="text-xs text-[#646B67]">
                  Bebas ongkir pembelian min. Rp 500rb
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
                <Flower2 className="h-5 w-5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
