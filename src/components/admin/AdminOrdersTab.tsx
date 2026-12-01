"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  MapPin,
  MessageSquareQuote,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { SafeImage } from "@/components/SafeImage";
import { ORDER_STATUS_FLOW } from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";
import {
  formatIndonesianDate,
  formatOrderTimestamp,
  formatRupiah,
  getDeliverySlotLabel,
} from "@/lib/format";
import { OrderStatus } from "@/types/florist";

export function AdminOrdersTab() {
  const { orders, updateOrderStatus, showToast } = useFlorist();
  const [statusFilter, setStatusFilter] = useState<"Semua" | OrderStatus>(
    "Semua"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedCardKey, setCopiedCardKey] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "Semua" || order.status === statusFilter;
      const matchesSearch =
        !q ||
        order.orderNumber.toLowerCase().includes(q) ||
        order.buyerName.toLowerCase().includes(q) ||
        order.recipientName.toLowerCase().includes(q) ||
        order.buyerWhatsapp.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchQuery]);

  const handleCopyGreetingCard = async (key: string, message: string) => {
    try {
      await navigator.clipboard.writeText(message);
      setCopiedCardKey(key);
      showToast("Isi kartu ucapan disalin untuk dicetak.");
      window.setTimeout(() => setCopiedCardKey(null), 1800);
    } catch {
      showToast("Gagal menyalin teks kartu ucapan.", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E5DFD7] bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {(["Semua", ...ORDER_STATUS_FLOW] as const).map((status) => {
            const count =
              status === "Semua"
                ? orders.length
                : orders.filter((o) => o.status === status).length;
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#4A6B5D] text-[#FAF9F6]"
                    : "border border-[#E5DFD7] bg-[#FAF9F6] text-[#2C302E] hover:bg-[#F4E7E1]/70"
                }`}
              >
                <span>{status}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-white text-[#646B67]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID pesanan / nama..."
            className="w-full rounded-full border border-[#E5DFD7] bg-[#FAF9F6] py-2 pl-10 pr-8 text-xs text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Bersihkan pencarian pesanan"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#646B67] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E5DFD7] bg-white p-12 text-center">
          <p className="font-serif text-2xl font-semibold text-[#2C302E]">
            Belum Ada Pesanan yang Cocok
          </p>
          <p className="mt-1 text-sm text-[#646B67]">
            Coba ubah filter status atau kata kunci pencarian.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-3xl border border-[#E5DFD7] bg-white shadow-xs"
            >
              {/* Top Order Header Bar */}
              <div className="flex flex-col justify-between gap-3 border-b border-[#E5DFD7] bg-[#FAF9F6]/80 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm font-bold text-[#2C302E]">
                    {order.orderNumber}
                  </span>
                  <OrderStatusBadge status={order.status} />
                  <span className="text-xs text-[#646B67]">
                    {formatOrderTimestamp(order.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`status-${order.id}`}
                      className="text-xs font-semibold text-[#646B67]"
                    >
                      Ubah Status:
                    </label>
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className="rounded-full border border-[#4A6B5D]/35 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none cursor-pointer"
                    >
                      {ORDER_STATUS_FLOW.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Link
                    href={`/nota/${order.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD7] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A6B5D] hover:bg-[#F4E7E1]"
                  >
                    Nota
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              {/* Body Grid */}
              <div className="grid gap-6 p-5 lg:grid-cols-12">
                {/* Left: Customer, Schedule & Payment */}
                <div className="space-y-3.5 border-b border-[#E5DFD7] pb-4 text-xs lg:col-span-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    <div className="flex items-start gap-2">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
                      <div>
                        <p className="font-semibold text-[#2C302E]">
                          Pemesan: {order.buyerName}
                        </p>
                        <p className="flex items-center gap-1 text-[#646B67]">
                          <Phone className="h-3 w-3" />
                          {order.buyerWhatsapp}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
                      <div>
                        <p className="font-semibold text-[#2C302E]">
                          Penerima: {order.recipientName}
                        </p>
                        <p className="flex items-center gap-1 text-[#646B67]">
                          <Phone className="h-3 w-3" />
                          {order.recipientWhatsapp}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-2xl bg-[#E8EFEA]/60 p-3">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
                    <div>
                      <p className="font-semibold text-[#2C302E]">
                        Jadwal Kirim: {formatIndonesianDate(order.deliveryDate)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 font-medium text-[#4A6B5D]">
                        <Clock className="h-3 w-3" />
                        {getDeliverySlotLabel(order.deliverySlot)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
                    <div className="text-[#2C302E]">
                      <p className="leading-relaxed">{order.deliveryAddress}</p>
                      {order.deliveryNotes && (
                        <p className="mt-1 italic text-[#646B67]">
                          Catatan: {order.deliveryNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E5DFD7] pt-3">
                    <span className="inline-flex items-center gap-1.5 text-[#646B67]">
                      <CreditCard className="h-3.5 w-3.5 text-[#4A6B5D]" />
                      {order.paymentMethod}
                    </span>
                    <span className="text-sm font-bold text-[#4A6B5D]">
                      {formatRupiah(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Right: Bouquets & Printable Greeting Cards */}
                <div className="space-y-3.5 lg:col-span-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#4A6B5D]">
                    Detail Buket &amp; Kartu Ucapan Cetak ({order.items.length}{" "}
                    item)
                  </p>

                  <div className="space-y-3">
                    {order.items.map((item, idx) => {
                      const copyKey = `${order.id}-${idx}`;
                      return (
                        <div
                          key={copyKey}
                          className="rounded-2xl border border-[#E5DFD7] bg-[#FAF9F6] p-3.5"
                        >
                          <div className="flex items-start gap-3">
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F4E7E1]">
                              <SafeImage
                                src={item.productImage}
                                alt={item.productName}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-serif text-lg font-semibold text-[#2C302E]">
                                  {item.productName}{" "}
                                  <span className="font-sans text-xs font-semibold text-[#4A6B5D]">
                                    x{item.quantity}
                                  </span>
                                </h3>
                                <span className="text-xs font-bold text-[#2C302E]">
                                  {formatRupiah(item.lineTotal)}
                                </span>
                              </div>

                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded-full bg-[#F4E7E1] px-2.5 py-0.5 font-semibold text-[#2C302E]">
                                  Ukuran: {item.size}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD7] bg-white px-2.5 py-0.5 font-medium text-[#2C302E]">
                                  <span
                                    className="h-3 w-3 rounded-full border border-black/15"
                                    style={{
                                      backgroundColor: item.wrappingColorHex,
                                    }}
                                  />
                                  Wrapping: {item.wrappingColorName}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Highlighted Printable Greeting Card Box */}
                          <div className="mt-3 rounded-xl border border-dashed border-[#4A6B5D]/40 bg-white p-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4A6B5D]">
                                <MessageSquareQuote className="h-3.5 w-3.5" />
                                Kartu Ucapan untuk Dicetak
                              </span>
                              {item.greetingCardMessage.trim() && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyGreetingCard(
                                      copyKey,
                                      item.greetingCardMessage
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-full bg-[#F4E7E1]/75 px-2.5 py-0.5 text-[11px] font-semibold text-[#2C302E] hover:bg-[#F4E7E1] cursor-pointer"
                                >
                                  {copiedCardKey === copyKey ? (
                                    <>
                                      <Check className="h-3 w-3 text-[#4A6B5D]" />
                                      Tersalin
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      Salin Teks
                                    </>
                                  )}
                                </button>
                              )}
                            </div>

                            <p className="mt-1.5 font-serif text-base italic leading-snug text-[#2C302E]">
                              {item.greetingCardMessage.trim()
                                ? `"${item.greetingCardMessage}"`
                                : "— Tanpa pesan kartu ucapan —"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
