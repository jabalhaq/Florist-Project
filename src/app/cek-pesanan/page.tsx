"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  PackageSearch,
  Search,
  X,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { useFlorist } from "@/context/FloristContext";
import {
  formatIndonesianDate,
  formatRupiah,
  getDeliverySlotLabel,
} from "@/lib/format";

export default function TrackOrdersPage() {
  const { isHydrated, orders } = useFlorist();
  const [query, setQuery] = useState("");

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (order) =>
        order.orderNumber.toLowerCase().includes(q) ||
        order.buyerName.toLowerCase().includes(q) ||
        order.buyerWhatsapp.toLowerCase().includes(q) ||
        order.recipientName.toLowerCase().includes(q)
    );
  }, [orders, query]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4E7E1] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#4A6B5D]">
            <PackageSearch className="h-3.5 w-3.5" />
            Lacak Status Pesanan
          </span>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#2C302E] sm:text-4xl">
            Cek Status Buket Anda
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#646B67]">
            Masukkan nomor pesanan (contoh: <code>BLM-2611-101</code>), nama
            pemesan, atau nomor WhatsApp untuk memantau progres rangkaian.
          </p>

          {/* Search box */}
          <div className="relative mx-auto mt-6 max-w-lg">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nomor pesanan, nama, atau No. WhatsApp..."
              className="w-full rounded-full border border-[#E5DFD7] bg-white py-3.5 pl-11 pr-10 text-sm text-[#2C302E] shadow-xs focus:border-[#4A6B5D] focus:outline-none focus:ring-2 focus:ring-[#4A6B5D]/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#646B67] hover:bg-[#F4E7E1] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Orders List */}
        <div className="mt-10 space-y-4">
          {!isHydrated ? (
            <div className="h-40 animate-pulse rounded-3xl border border-[#E5DFD7] bg-white" />
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#E5DFD7] bg-white p-10 text-center">
              <p className="font-serif text-2xl font-semibold text-[#2C302E]">
                Pesanan Tidak Ditemukan
              </p>
              <p className="mt-1.5 text-sm text-[#646B67]">
                Pastikan nomor pesanan atau nama pemesan sesuai.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E5DFD7] bg-white p-5 shadow-xs transition hover:border-[#4A6B5D]/40 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#2C302E]">
                      {order.orderNumber}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  <p className="text-sm text-[#2C302E]">
                    Pemesan: <strong>{order.buyerName}</strong> • Penerima:{" "}
                    <strong>{order.recipientName}</strong>
                  </p>

                  <p className="flex items-center gap-1.5 text-xs text-[#646B67]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#4A6B5D]" />
                    Kirim {formatIndonesianDate(order.deliveryDate)} •{" "}
                    {getDeliverySlotLabel(order.deliverySlot)}
                  </p>

                  <p className="text-xs text-[#646B67]">
                    {order.items
                      .map(
                        (item) =>
                          `${item.productName} (${item.size}, ${item.wrappingColorName}) x${item.quantity}`
                      )
                      .join(" • ")}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[#E5DFD7] pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <span className="block text-[11px] text-[#646B67]">
                      Total Tagihan
                    </span>
                    <span className="text-base font-bold text-[#4A6B5D]">
                      {formatRupiah(order.totalAmount)}
                    </span>
                  </div>

                  <Link
                    href={`/nota/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F4E7E1] px-4 py-2 text-xs font-semibold text-[#2C302E] transition hover:bg-[#4A6B5D] hover:text-[#FAF9F6]"
                  >
                    Lihat Nota
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
