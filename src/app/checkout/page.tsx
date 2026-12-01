"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Copy,
  CreditCard,
  Lock,
  MapPin,
  MessageSquareQuote,
  QrCode,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { QrisPlaceholder } from "@/components/QrisPlaceholder";
import { SafeImage } from "@/components/SafeImage";
import {
  BANK_ACCOUNTS,
  DELIVERY_SLOTS,
  FREE_DELIVERY_THRESHOLD,
} from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";
import { formatRupiah } from "@/lib/format";
import { DeliverySlot, PaymentMethod } from "@/types/florist";

interface FormErrors {
  buyerName?: string;
  buyerWhatsapp?: string;
  recipientName?: string;
  recipientWhatsapp?: string;
  deliveryAddress?: string;
  deliveryDate?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    isHydrated,
    cart,
    currentUser,
    cartSubtotal,
    estimatedDeliveryFee,
    placeOrder,
    showToast,
  } = useFlorist();

  const [buyerName, setBuyerName] = useState("");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState("");
  const [sameAsBuyer, setSameAsBuyer] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientWhatsapp, setRecipientWhatsapp] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [minDate, setMinDate] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState<DeliverySlot>("09:00-12:00");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("Transfer BCA");
  const [errors, setErrors] = useState<FormErrors>({});
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set today's minimum date safely on client to prevent SSR/client hydration mismatch
  useEffect(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const todayStr = `${yyyy}-${mm}-${dd}`;
    setMinDate(todayStr);
    setDeliveryDate((prev) => prev || todayStr);
  }, []);

  useEffect(() => {
    if (!isHydrated || !currentUser) return;
    setBuyerName((prev) => prev || currentUser.fullName);
    setBuyerWhatsapp((prev) => prev || currentUser.whatsapp);
    if (currentUser.defaultAddress) {
      setDeliveryAddress((prev) => prev || currentUser.defaultAddress || "");
    }
  }, [isHydrated, currentUser]);

  useEffect(() => {
    if (sameAsBuyer) {
      setRecipientName(buyerName);
      setRecipientWhatsapp(buyerWhatsapp);
    }
  }, [sameAsBuyer, buyerName, buyerWhatsapp]);

  const grandTotal = cartSubtotal + estimatedDeliveryFee;

  const handleCopyAccount = async (accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber.replace(/\s+/g, ""));
      setCopiedAccount(accountNumber);
      showToast("Nomor rekening disalin ke clipboard.");
      window.setTimeout(() => setCopiedAccount(null), 2000);
    } catch {
      showToast("Silakan salin nomor rekening secara manual.", "info");
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!buyerName.trim()) nextErrors.buyerName = "Nama pemesan wajib diisi.";
    if (!buyerWhatsapp.trim() || buyerWhatsapp.trim().length < 9) {
      nextErrors.buyerWhatsapp = "Masukkan nomor WhatsApp pemesan yang valid.";
    }
    if (!recipientName.trim()) {
      nextErrors.recipientName = "Nama penerima wajib diisi.";
    }
    if (!recipientWhatsapp.trim() || recipientWhatsapp.trim().length < 9) {
      nextErrors.recipientWhatsapp =
        "Masukkan nomor WhatsApp penerima yang valid.";
    }
    if (!deliveryAddress.trim() || deliveryAddress.trim().length < 10) {
      nextErrors.deliveryAddress =
        "Mohon isi alamat lengkap pengiriman (jalan, nomor, kecamatan/kota).";
    }
    if (!deliveryDate) {
      nextErrors.deliveryDate = "Tanggal pengiriman wajib dipilih.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!validateForm()) {
      showToast("Mohon lengkapi data yang masih kurang.", "error");
      return;
    }

    setIsSubmitting(true);
    const createdOrder = placeOrder({
      buyerName,
      buyerWhatsapp,
      recipientName,
      recipientWhatsapp,
      deliveryAddress,
      deliveryNotes,
      deliveryDate,
      deliverySlot,
      paymentMethod,
    });

    router.push(`/nota/${createdOrder.id}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-6">
          <Link
            href="/#katalog"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4A6B5D] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Katalog
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#2C302E] sm:text-4xl">
            Checkout &amp; Jadwal Pengiriman
          </h1>
          <p className="mt-1 text-sm text-[#646B67]">
            Lengkapi detail pemesan, penerima, waktu antar, dan metode
            pembayaran manual.
          </p>
        </div>

        {!isHydrated ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-3xl border border-[#E5DFD7] bg-white lg:col-span-7" />
            <div className="h-80 animate-pulse rounded-3xl border border-[#E5DFD7] bg-white lg:col-span-5" />
          </div>
        ) : cart.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-[#E5DFD7] bg-white p-10 text-center shadow-xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h2 className="mt-4 font-serif text-2xl font-semibold text-[#2C302E]">
              Keranjang Anda Kosong
            </h2>
            <p className="mt-2 text-sm text-[#646B67]">
              Tambahkan buket bunga terlebih dahulu sebelum melakukan checkout.
            </p>
            <Link
              href="/#katalog"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#4A6B5D] px-6 py-3 text-sm font-semibold text-[#FAF9F6] transition hover:bg-[#3B574B]"
            >
              Jelajahi Katalog Buket
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid items-start gap-8 lg:grid-cols-12"
          >
            {/* Left Form Sections */}
            <div className="space-y-6 lg:col-span-7">
              {/* 1. Buyer & Recipient Details */}
              <section className="rounded-3xl border border-[#E5DFD7] bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD7] pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4E7E1] text-sm font-bold text-[#4A6B5D]">
                      1
                    </span>
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
                        Data Pemesan &amp; Penerima
                      </h2>
                      <p className="text-xs text-[#646B67]">
                        Informasi kontak untuk konfirmasi pesanan &amp; kurir
                      </p>
                    </div>
                  </div>
                  {currentUser ? (
                    <span className="rounded-full bg-[#E8EFEA] px-3 py-1 text-[11px] font-semibold text-[#4A6B5D]">
                      Terisi otomatis ({currentUser.fullName.split(" ")[0]})
                    </span>
                  ) : (
                    <Link
                      href="/login?redirect=/checkout"
                      className="text-xs font-semibold text-[#4A6B5D] hover:underline"
                    >
                      Masuk untuk isi otomatis →
                    </Link>
                  )}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="buyerName"
                      className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                    >
                      Nama Pemesan *
                    </label>
                    <input
                      id="buyerName"
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Contoh: Nadia Kusuma"
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                    {errors.buyerName && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.buyerName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="buyerWhatsapp"
                      className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                    >
                      No. WhatsApp Pemesan *
                    </label>
                    <input
                      id="buyerWhatsapp"
                      type="tel"
                      value={buyerWhatsapp}
                      onChange={(e) => setBuyerWhatsapp(e.target.value)}
                      placeholder="Contoh: 081288901122"
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                    {errors.buyerWhatsapp && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.buyerWhatsapp}
                      </p>
                    )}
                  </div>
                </div>

                {/* Same as buyer checkbox */}
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#F4E7E1]/55 px-3.5 py-2 text-xs font-medium text-[#2C302E]">
                  <input
                    type="checkbox"
                    checked={sameAsBuyer}
                    onChange={(e) => setSameAsBuyer(e.target.checked)}
                    className="h-4 w-4 accent-[#4A6B5D]"
                  />
                  <UserCheck className="h-3.5 w-3.5 text-[#4A6B5D]" />
                  Data penerima sama dengan pemesan
                </label>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="recipientName"
                      className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                    >
                      Nama Penerima *
                    </label>
                    <input
                      id="recipientName"
                      type="text"
                      value={recipientName}
                      onChange={(e) => {
                        setSameAsBuyer(false);
                        setRecipientName(e.target.value);
                      }}
                      placeholder="Contoh: Alya Maharani"
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                    {errors.recipientName && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.recipientName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="recipientWhatsapp"
                      className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                    >
                      No. WhatsApp Penerima *
                    </label>
                    <input
                      id="recipientWhatsapp"
                      type="tel"
                      value={recipientWhatsapp}
                      onChange={(e) => {
                        setSameAsBuyer(false);
                        setRecipientWhatsapp(e.target.value);
                      }}
                      placeholder="Contoh: 085611223344"
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                    {errors.recipientWhatsapp && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.recipientWhatsapp}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="deliveryAddress"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2C302E]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#4A6B5D]" />
                    Alamat Lengkap Pengiriman *
                  </label>
                  <textarea
                    id="deliveryAddress"
                    rows={3}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Nama jalan, nomor rumah/gedung, patokan, kecamatan, kota & kode pos..."
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                  {errors.deliveryAddress && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.deliveryAddress}
                    </p>
                  )}
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="deliveryNotes"
                    className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                  >
                    Catatan untuk Kurir (Opsional)
                  </label>
                  <input
                    id="deliveryNotes"
                    type="text"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Misal: Titip di lobby resepsionis atau hubungi saat tiba"
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                </div>
              </section>

              {/* 2. Mandatory Delivery Scheduling */}
              <section className="rounded-3xl border border-[#E5DFD7] bg-white p-6 shadow-xs">
                <div className="flex items-center gap-2.5 border-b border-[#E5DFD7] pb-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4E7E1] text-sm font-bold text-[#4A6B5D]">
                    2
                  </span>
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
                      Penjadwalan Pengiriman (Wajib)
                    </h2>
                    <p className="text-xs text-[#646B67]">
                      Tentukan tanggal dan slot jam pengiriman bunga segar
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-5">
                  <div>
                    <label
                      htmlFor="deliveryDate"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2C302E]"
                    >
                      <CalendarDays className="h-4 w-4 text-[#4A6B5D]" />
                      Pilih Tanggal Pengiriman *
                    </label>
                    <input
                      id="deliveryDate"
                      type="date"
                      min={minDate || undefined}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none sm:max-w-xs"
                    />
                    {errors.deliveryDate && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.deliveryDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#2C302E]">
                      <Clock className="h-4 w-4 text-[#4A6B5D]" />
                      Pilih Slot Jam Pengiriman *
                    </span>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {DELIVERY_SLOTS.map((item) => {
                        const active = deliverySlot === item.slot;
                        return (
                          <label
                            key={item.slot}
                            className={`flex cursor-pointer flex-col rounded-2xl border p-3.5 transition ${
                              active
                                ? "border-[#4A6B5D] bg-[#E8EFEA]/70 ring-1 ring-[#4A6B5D]"
                                : "border-[#E5DFD7] bg-[#FAF9F6] hover:border-[#4A6B5D]/50"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-[#2C302E]">
                                {item.label}
                              </span>
                              <input
                                type="radio"
                                name="deliverySlot"
                                value={item.slot}
                                checked={active}
                                onChange={() => setDeliverySlot(item.slot)}
                                className="accent-[#4A6B5D]"
                              />
                            </div>
                            <span className="mt-1 text-xs font-medium text-[#4A6B5D]">
                              {item.timeRange} WIB
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. Manual Payment Method */}
              <section className="rounded-3xl border border-[#E5DFD7] bg-white p-6 shadow-xs">
                <div className="flex items-center gap-2.5 border-b border-[#E5DFD7] pb-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4E7E1] text-sm font-bold text-[#4A6B5D]">
                    3
                  </span>
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
                      Metode Pembayaran Manual
                    </h2>
                    <p className="text-xs text-[#646B67]">
                      Konfirmasi bukti transfer dilakukan via WhatsApp setelah
                      nota dibuat
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {/* Bank Transfer Options */}
                  {BANK_ACCOUNTS.map((bank) => {
                    const selected = paymentMethod === bank.method;
                    return (
                      <div
                        key={bank.method}
                        className={`rounded-2xl border p-4 transition ${
                          selected
                            ? "border-[#4A6B5D] bg-[#E8EFEA]/50 ring-1 ring-[#4A6B5D]"
                            : "border-[#E5DFD7] bg-[#FAF9F6]"
                        }`}
                      >
                        <label className="flex cursor-pointer items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={bank.method}
                              checked={selected}
                              onChange={() => setPaymentMethod(bank.method)}
                              className="h-4 w-4 accent-[#4A6B5D]"
                            />
                            <div>
                              <span className="flex items-center gap-2 text-sm font-semibold text-[#2C302E]">
                                <CreditCard className="h-4 w-4 text-[#4A6B5D]" />
                                {bank.method}
                              </span>
                              <span className="text-xs text-[#646B67]">
                                {bank.bankName} • a.n. {bank.accountHolder}
                              </span>
                            </div>
                          </div>
                        </label>

                        {selected && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5DFD7] bg-white px-4 py-3">
                            <div>
                              <span className="text-[11px] uppercase tracking-wider text-[#646B67]">
                                Nomor Rekening
                              </span>
                              <p className="font-mono text-base font-bold text-[#2C302E]">
                                {bank.accountNumber}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyAccount(bank.accountNumber)
                              }
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold text-[#4A6B5D] transition hover:bg-[#F4E7E1] cursor-pointer"
                            >
                              {copiedAccount === bank.accountNumber ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  Disalin
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  Salin Rek
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Static QRIS Option */}
                  <div
                    className={`rounded-2xl border p-4 transition ${
                      paymentMethod === "QRIS Statis"
                        ? "border-[#4A6B5D] bg-[#E8EFEA]/50 ring-1 ring-[#4A6B5D]"
                        : "border-[#E5DFD7] bg-[#FAF9F6]"
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="QRIS Statis"
                        checked={paymentMethod === "QRIS Statis"}
                        onChange={() => setPaymentMethod("QRIS Statis")}
                        className="h-4 w-4 accent-[#4A6B5D]"
                      />
                      <div>
                        <span className="flex items-center gap-2 text-sm font-semibold text-[#2C302E]">
                          <QrCode className="h-4 w-4 text-[#4A6B5D]" />
                          QRIS Statis (Semua E-Wallet &amp; Mobile Banking)
                        </span>
                        <span className="text-xs text-[#646B67]">
                          Scan kode QRIS statis Bloom &amp; Co. Atelier
                        </span>
                      </div>
                    </label>

                    {paymentMethod === "QRIS Statis" && (
                      <div className="mt-4">
                        <QrisPlaceholder
                          amountLabel={formatRupiah(grandTotal)}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* Right Sticky Order Summary */}
            <aside className="lg:sticky lg:top-24 lg:col-span-5">
              <div className="rounded-3xl border border-[#E5DFD7] bg-white p-6 shadow-sm">
                <h2 className="font-serif text-2xl font-semibold text-[#2C302E]">
                  Ringkasan Pesanan
                </h2>
                <p className="text-xs text-[#646B67]">
                  Periksa detail buket &amp; kartu ucapan sebelum konfirmasi
                </p>

                <ul className="mt-5 max-h-80 space-y-3.5 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <li
                      key={item.cartItemId}
                      className="flex gap-3 rounded-2xl border border-[#E5DFD7] bg-[#FAF9F6] p-3"
                    >
                      <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F4E7E1]">
                        <SafeImage
                          src={item.productImage}
                          alt={item.productName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-serif text-base font-semibold text-[#2C302E]">
                            {item.productName}
                          </p>
                          <span className="shrink-0 text-xs font-semibold text-[#2C302E]">
                            x{item.quantity}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#646B67]">
                          <span className="rounded-full bg-[#F4E7E1] px-2 py-0.5 font-medium text-[#2C302E]">
                            {item.size}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 ring-1 ring-[#E5DFD7]">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{
                                backgroundColor: item.wrappingColor.hex,
                              }}
                            />
                            {item.wrappingColor.name}
                          </span>
                        </div>
                        {item.greetingCardMessage && (
                          <p className="mt-1.5 flex items-start gap-1 text-[11px] italic text-[#646B67]">
                            <MessageSquareQuote className="mt-0.5 h-3 w-3 shrink-0 text-[#4A6B5D]" />
                            <span className="line-clamp-2">
                              &ldquo;{item.greetingCardMessage}&rdquo;
                            </span>
                          </p>
                        )}
                        <p className="mt-1.5 text-right text-xs font-bold text-[#4A6B5D]">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-2.5 border-t border-[#E5DFD7] pt-4 text-sm">
                  <div className="flex items-center justify-between text-[#646B67]">
                    <span>Subtotal Buket</span>
                    <span className="font-medium text-[#2C302E]">
                      {formatRupiah(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#646B67]">
                    <span>
                      Ongkos Kirim Florist{" "}
                      {cartSubtotal >= FREE_DELIVERY_THRESHOLD && "(Promo)"}
                    </span>
                    <span className="font-medium text-[#4A6B5D]">
                      {estimatedDeliveryFee === 0
                        ? "Gratis"
                        : formatRupiah(estimatedDeliveryFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E5DFD7] pt-3">
                    <span className="font-semibold text-[#2C302E]">
                      Total Pembayaran
                    </span>
                    <span className="text-xl font-bold text-[#4A6B5D]">
                      {formatRupiah(grandTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-4 text-sm font-semibold text-[#FAF9F6] shadow-sm transition hover:bg-[#3B574B] disabled:opacity-70 cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  {isSubmitting ? "Membuat Pesanan..." : "Buat Pesanan"}
                </button>
                <p className="mt-3 text-center text-[11px] text-[#646B67]">
                  Status awal pesanan tercatat sebagai{" "}
                  <strong>Menunggu Konfirmasi</strong> hingga bukti transfer
                  diverifikasi.
                </p>
              </div>
            </aside>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
