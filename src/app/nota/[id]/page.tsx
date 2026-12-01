"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  MessageSquareQuote,
  Printer,
  Search,
  User,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { QrisPlaceholder } from "@/components/QrisPlaceholder";
import { SafeImage } from "@/components/SafeImage";
import { BANK_ACCOUNTS, ORDER_STATUS_FLOW } from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";
import {
  buildWhatsAppOrderUrl,
  formatIndonesianDate,
  formatOrderTimestamp,
  formatRupiah,
  getDeliverySlotLabel,
} from "@/lib/format";

export default function OrderReceiptPage() {
  const params = useParams<{ id: string }>();
  const { isHydrated, orders, showToast } = useFlorist();
  const [copiedBank, setCopiedBank] = useState(false);

  const order = orders.find(
    (item) => item.id === params.id || item.orderNumber === params.id
  );

  const bankDetail = order
    ? BANK_ACCOUNTS.find((b) => b.method === order.paymentMethod)
    : undefined;

  const handleCopyAccount = async (accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber.replace(/\s+/g, ""));
      setCopiedBank(true);
      showToast("Nomor rekening berhasil disalin.");
      window.setTimeout(() => setCopiedBank(false), 2000);
    } catch {
      showToast("Silakan salin nomor rekening secara manual.", "info");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4A6B5D] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/cek-pesanan"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD7] bg-white px-4 py-2 text-xs font-semibold text-[#2C302E] hover:border-[#4A6B5D]"
            >
              <Search className="h-3.5 w-3.5" />
              Cek Pesanan Lain
            </Link>
            {order && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD7] bg-white px-4 py-2 text-xs font-semibold text-[#2C302E] transition hover:bg-[#F4E7E1] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak Nota
              </button>
            )}
          </div>
        </div>

        {!isHydrated ? (
          <div className="h-96 animate-pulse rounded-3xl border border-[#E5DFD7] bg-white" />
        ) : !order ? (
          <div className="rounded-3xl border border-[#E5DFD7] bg-white p-10 text-center shadow-xs">
            <h1 className="font-serif text-3xl font-semibold text-[#2C302E]">
              Nota Pesanan Tidak Ditemukan
            </h1>
            <p className="mt-2 text-sm text-[#646B67]">
              Kode pesanan yang Anda cari tidak tersedia di penyimpanan lokal
              peramban ini.
            </p>
            <Link
              href="/cek-pesanan"
              className="mt-6 inline-flex items-center rounded-full bg-[#4A6B5D] px-6 py-3 text-sm font-semibold text-[#FAF9F6]"
            >
              Cari di Halaman Cek Pesanan
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Status Banner */}
            <section className="rounded-3xl border border-[#E5DFD7] bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E5DFD7] pb-6 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8EFEA] text-[#4A6B5D]">
                    <CheckCircle2 className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A6B5D]">
                      Nota &amp; Ringkasan Pesanan
                    </span>
                    <h1 className="mt-0.5 font-serif text-3xl font-semibold text-[#2C302E]">
                      {order.orderNumber}
                    </h1>
                    <p className="mt-0.5 text-xs text-[#646B67]">
                      Dibuat pada {formatOrderTimestamp(order.createdAt)}
                    </p>
                  </div>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              {/* Order Status Stepper */}
              <div className="mt-6">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#646B67]">
                  Progres Rangkaian
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {ORDER_STATUS_FLOW.map((step, index) => {
                    const currentIdx = ORDER_STATUS_FLOW.indexOf(order.status);
                    const isCompletedOrCurrent = index <= currentIdx;
                    return (
                      <div
                        key={step}
                        className={`rounded-2xl border px-3 py-2.5 text-xs ${
                          isCompletedOrCurrent
                            ? "border-[#4A6B5D]/30 bg-[#E8EFEA]/70 text-[#2C302E]"
                            : "border-[#E5DFD7] bg-[#FAF9F6] text-[#646B67]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                              isCompletedOrCurrent
                                ? "bg-[#4A6B5D] text-white"
                                : "bg-[#E5DFD7] text-[#646B67]"
                            }`}
                          >
                            {index + 1}
                          </span>
                          <span className="leading-tight">{step}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Buyer / Recipient & Payment Grid */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Customer & Delivery Info */}
              <section className="rounded-3xl border border-[#E5DFD7] bg-white p-6 shadow-xs">
                <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
                  Detail Pengiriman
                </h2>
                <div className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
                    <div>
                      <p className="text-xs text-[#646B67]">Pemesan</p>
                      <p className="font-semibold text-[#2C302E]">
                        {order.buyerName} ({order.buyerWhatsapp})
                      </p>
                      <p className="mt-2 text-xs text-[#646B67]">Penerima</p>
                      <p className="font-semibold text-[#2C302E]">
                        {order.recipientName} ({order.recipientWhatsapp})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
                    <div>
                      <p className="text-xs text-[#646B67]">
                        Jadwal Pengiriman
                      </p>
                      <p className="font-semibold text-[#2C302E]">
                        {formatIndonesianDate(order.deliveryDate)}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs font-medium text-[#4A6B5D]">
                        <Clock className="h-3.5 w-3.5" />
                        {getDeliverySlotLabel(order.deliverySlot)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
                    <div>
                      <p className="text-xs text-[#646B67]">Alamat Tujuan</p>
                      <p className="leading-relaxed text-[#2C302E]">
                        {order.deliveryAddress}
                      </p>
                      {order.deliveryNotes && (
                        <p className="mt-1 text-xs italic text-[#646B67]">
                          Catatan: {order.deliveryNotes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Payment Instructions & WhatsApp Confirmation */}
              <section className="flex flex-col justify-between rounded-3xl border border-[#E5DFD7] bg-white p-6 shadow-xs">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
                    Instruksi Pembayaran
                  </h2>
                  <p className="mt-1 text-xs text-[#646B67]">
                    Metode dipilih:{" "}
                    <strong className="text-[#2C302E]">
                      {order.paymentMethod}
                    </strong>
                  </p>

                  {bankDetail ? (
                    <div className="mt-4 rounded-2xl border border-[#E5DFD7] bg-[#FAF9F6] p-4">
                      <p className="text-xs text-[#646B67]">
                        {bankDetail.bankName}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="font-mono text-lg font-bold text-[#2C302E]">
                          {bankDetail.accountNumber}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyAccount(bankDetail.accountNumber)
                          }
                          className="no-print inline-flex items-center gap-1 rounded-full border border-[#E5DFD7] bg-white px-3 py-1 text-xs font-semibold text-[#4A6B5D] hover:bg-[#F4E7E1] cursor-pointer"
                        >
                          {copiedBank ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Disalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Salin
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#646B67]">
                        a.n. {bankDetail.accountHolder}
                      </p>
                      <div className="mt-3 border-t border-[#E5DFD7] pt-3 text-xs text-[#2C302E]">
                        Total Tagihan:{" "}
                        <strong className="text-base text-[#4A6B5D]">
                          {formatRupiah(order.totalAmount)}
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4">
                      <QrisPlaceholder
                        amountLabel={formatRupiah(order.totalAmount)}
                      />
                    </div>
                  )}
                </div>

                <a
                  href={buildWhatsAppOrderUrl(order)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-print mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] shadow-sm transition hover:bg-[#3B574B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Konfirmasi Pembayaran ke WhatsApp
                </a>
              </section>
            </div>

            {/* Ordered Items */}
            <section className="rounded-3xl border border-[#E5DFD7] bg-white p-6 shadow-xs">
              <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
                Rincian Buket Dipesan
              </h2>

              <ul className="mt-4 divide-y divide-[#E5DFD7]">
                {order.items.map((item, idx) => (
                  <li key={`${item.productId}-${idx}`} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F4E7E1]">
                        <SafeImage
                          src={item.productImage}
                          alt={item.productName}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-lg font-semibold text-[#2C302E]">
                              {item.productName}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                              <span className="rounded-full bg-[#F4E7E1] px-2.5 py-0.5 font-medium text-[#2C302E]">
                                Ukuran: {item.size}
                              </span>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-2.5 py-0.5 font-medium text-[#2C302E]">
                                <span
                                  className="h-3 w-3 rounded-full border border-black/15"
                                  style={{
                                    backgroundColor: item.wrappingColorHex,
                                  }}
                                />
                                Wrapping: {item.wrappingColorName}
                              </span>
                              <span className="text-[#646B67]">
                                Qty: {item.quantity} x{" "}
                                {formatRupiah(item.unitPrice)}
                              </span>
                            </div>
                          </div>

                          <span className="text-base font-bold text-[#2C302E]">
                            {formatRupiah(item.lineTotal)}
                          </span>
                        </div>

                        <div className="mt-3 rounded-2xl border border-[#F4E7E1] bg-[#FAF9F6] p-3 text-xs text-[#2C302E]">
                          <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#4A6B5D]">
                            <MessageSquareQuote className="h-3.5 w-3.5" />
                            Kartu Ucapan:
                          </p>
                          <p className="italic text-[#646B67]">
                            {item.greetingCardMessage
                              ? `"${item.greetingCardMessage}"`
                              : "Tidak ada pesan cetak."}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2 border-t border-[#E5DFD7] pt-4 text-sm">
                <div className="flex justify-between text-[#646B67]">
                  <span>Subtotal</span>
                  <span>{formatRupiah(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#646B67]">
                  <span>Ongkos Kirim</span>
                  <span>
                    {order.deliveryFee === 0
                      ? "Gratis"
                      : formatRupiah(order.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E5DFD7] pt-2 text-base font-bold text-[#2C302E]">
                  <span>Total Dibayar</span>
                  <span className="text-xl text-[#4A6B5D]">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
