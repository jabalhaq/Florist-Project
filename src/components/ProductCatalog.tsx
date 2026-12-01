"use client";

import React, { useMemo, useState } from "react";
import { Flower2, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";
import { formatRupiah } from "@/lib/format";
import { BouquetCategory } from "@/types/florist";
import { SafeImage } from "./SafeImage";

export function ProductCatalog() {
  const { products, setActiveProduct } = useFlorist();
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | BouquetCategory
  >("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "Semua" || product.category === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.floralNotes.some((note) => note.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: products.length };
    for (const cat of PRODUCT_CATEGORIES) {
      if (cat !== "Semua") {
        counts[cat] = products.filter((p) => p.category === cat).length;
      }
    }
    return counts;
  }, [products]);

  return (
    <section id="katalog" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      {/* Section Heading */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#4A6B5D]">
            <Sparkles className="h-3.5 w-3.5" />
            Koleksi Pilihan Atelier
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C302E] sm:text-4xl">
            Katalog Buket Bunga Segar
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[#646B67] sm:text-base">
            Klik buket mana saja untuk memilih ukuran, warna kertas wrapping,
            serta menuliskan pesan di kartu ucapan.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama buket atau jenis bunga..."
            aria-label="Cari nama buket"
            className="w-full rounded-full border border-[#E5DFD7] bg-white py-3 pl-11 pr-10 text-sm text-[#2C302E] placeholder:text-[#646B67]/65 shadow-xs transition focus:border-[#4A6B5D] focus:outline-none focus:ring-2 focus:ring-[#4A6B5D]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#646B67] hover:bg-[#F4E7E1] hover:text-[#2C302E] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-8 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#646B67]">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Kategori:
        </span>
        {PRODUCT_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                active
                  ? "bg-[#4A6B5D] text-[#FAF9F6] shadow-xs"
                  : "border border-[#E5DFD7] bg-white text-[#2C302E]/85 hover:border-[#4A6B5D]/40 hover:bg-[#F4E7E1]/50"
              }`}
            >
              <span>{category}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-[#FAF9F6] text-[#646B67]"
                }`}
              >
                {categoryCounts[category] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#E5DFD7] bg-white/70 px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
            <Flower2 className="h-8 w-8" strokeWidth={1.5} />
          </div>
          <h3 className="mt-4 font-serif text-2xl font-semibold text-[#2C302E]">
            Buket Tidak Ditemukan
          </h3>
          <p className="mt-2 max-w-md text-sm text-[#646B67]">
            Tidak ada koleksi buket yang cocok dengan pencarian &ldquo;
            {searchQuery}&rdquo; pada kategori {selectedCategory}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("Semua");
              setSearchQuery("");
            }}
            className="mt-5 rounded-full bg-[#4A6B5D] px-6 py-2.5 text-sm font-medium text-[#FAF9F6] transition hover:bg-[#3B574B] cursor-pointer"
          >
            Tampilkan Semua Koleksi
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const isOutOfStock =
              product.stockStatus === "Habis" || product.stockCount <= 0;

            return (
              <article
                key={product.id}
                onClick={() => setActiveProduct(product)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#E5DFD7] bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-[#4A6B5D]/40 hover:shadow-lg"
              >
                {/* Product Image */}
                <div className="relative aspect-[4/4.6] overflow-hidden bg-[#F4E7E1]">
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.name}
                    className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                      isOutOfStock ? "opacity-75 grayscale-[25%]" : ""
                    }`}
                  />

                  {/* Top Badges */}
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FAF9F6]/92 px-3 py-1 text-[11px] font-semibold text-[#4A6B5D] shadow-xs backdrop-blur-xs">
                      {product.category}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs backdrop-blur-xs ${
                        product.stockStatus === "Tersedia"
                          ? "bg-[#E8EFEA]/95 text-[#3B574B]"
                          : product.stockStatus === "Stok Terbatas"
                            ? "bg-amber-100/95 text-amber-800"
                            : "bg-stone-800/80 text-white"
                      }`}
                    >
                      {product.stockStatus}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-serif text-xl font-semibold leading-snug text-[#2C302E] transition group-hover:text-[#4A6B5D]">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#646B67]">
                      {product.floralNotes.join(" • ")}
                    </p>
                  </div>

                  <div className="mt-4 flex items-end justify-between border-t border-[#FAF9F6] pt-3">
                    <div>
                      <span className="block text-[11px] text-[#646B67]">
                        Mulai dari
                      </span>
                      <span className="text-base font-bold text-[#2C302E]">
                        {formatRupiah(product.basePrice)}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        isOutOfStock
                          ? "bg-stone-100 text-stone-500"
                          : "bg-[#F4E7E1] text-[#2C302E] group-hover:bg-[#4A6B5D] group-hover:text-[#FAF9F6]"
                      }`}
                    >
                      {isOutOfStock ? "Lihat Detail" : "Kustomisasi"}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
