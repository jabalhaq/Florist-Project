"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  MessageSquareQuote,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { FREE_DELIVERY_THRESHOLD } from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";
import { formatRupiah } from "@/lib/format";
import { SafeImage } from "./SafeImage";

export function CartDrawer() {
  const router = useRouter();
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useFlorist();

  useEffect(() => {
    if (!isCartOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCartOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - cartSubtotal
  );

  const handleGoCheckout = () => {
    setIsCartOpen(false);
    router.push("/checkout");
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    >
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-[#2C302E]/45 backdrop-blur-[2px] transition-opacity"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5DFD7] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
                Keranjang Belanja
              </h2>
              <p className="text-xs text-[#646B67]">
                {cartCount} buket siap dirangkai
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Tutup keranjang"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DFD7] bg-white text-[#2C302E] transition hover:bg-[#F4E7E1] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping hint */}
        {cart.length > 0 && (
          <div className="border-b border-[#E5DFD7] bg-[#E8EFEA]/70 px-5 py-2.5 text-xs text-[#3B574B]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              {remainingForFreeShipping === 0 ? (
                <span className="font-medium">
                  Selamat! Pesanan Anda mendapatkan{" "}
                  <strong>Gratis Ongkos Kirim</strong> kurir florist.
                </span>
              ) : (
                <span>
                  Tambah{" "}
                  <strong>{formatRupiah(remainingForFreeShipping)}</strong> lagi
                  untuk gratis ongkir kurir florist.
                </span>
              )}
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
                <ShoppingBag className="h-9 w-9" strokeWidth={1.5} />
              </div>
              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#2C302E]">
                Keranjang Masih Kosong
              </h3>
              <p className="mt-2 max-w-xs text-sm text-[#646B67]">
                Pilih buket favorit Anda dan sesuaikan ukuran, warna wrapping,
                serta kartu ucapan pribadi.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  router.push("/#katalog");
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-2.5 text-sm font-medium text-[#FAF9F6] transition hover:bg-[#3B574B] cursor-pointer"
              >
                Lihat Koleksi Buket
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => (
                <li
                  key={item.cartItemId}
                  className="rounded-2xl border border-[#E5DFD7] bg-white p-3.5 shadow-xs"
                >
                  <div className="flex gap-3.5">
                    <div className="h-22 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4E7E1]">
                      <SafeImage
                        src={item.productImage}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-medium uppercase tracking-wider text-[#4A6B5D]">
                            {item.category}
                          </span>
                          <h3 className="font-serif text-lg font-semibold leading-tight text-[#2C302E]">
                            {item.productName}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label={`Hapus ${item.productName}`}
                          className="rounded-lg p-1.5 text-[#646B67] transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Customization Details */}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#2C302E]">
                        <span className="rounded-full bg-[#F4E7E1] px-2.5 py-0.5 font-medium">
                          Ukuran: {item.size}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-2.5 py-0.5 font-medium">
                          <span
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{
                              backgroundColor: item.wrappingColor.hex,
                            }}
                          />
                          {item.wrappingColor.name}
                        </span>
                      </div>

                      {/* Greeting Card Snippet */}
                      <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-[#FAF9F6] px-2.5 py-2 text-xs text-[#646B67]">
                        <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4A6B5D]" />
                        <p className="line-clamp-2 italic">
                          {item.greetingCardMessage
                            ? `"${item.greetingCardMessage}"`
                            : "Tanpa pesan kartu ucapan"}
                        </p>
                      </div>

                      {/* Price & Quantity Stepper */}
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#E5DFD7] bg-[#FAF9F6]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartItemId, -1)
                            }
                            aria-label="Kurangi jumlah"
                            className="flex h-7 w-7 items-center justify-center rounded-l-full text-[#2C302E] transition hover:bg-[#F4E7E1] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-semibold text-[#2C302E]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartItemId, 1)
                            }
                            aria-label="Tambah jumlah"
                            className="flex h-7 w-7 items-center justify-center rounded-r-full text-[#2C302E] transition hover:bg-[#F4E7E1] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#2C302E]">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#E5DFD7] bg-white px-5 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#646B67]">
                <span>Subtotal Produk</span>
                <span className="font-semibold text-[#2C302E]">
                  {formatRupiah(cartSubtotal)}
                </span>
              </div>
              <p className="text-xs text-[#646B67]">
                Ongkos kirim & jadwal pengiriman dipilih pada langkah checkout.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] shadow-sm transition hover:bg-[#3B574B] cursor-pointer"
            >
              Lanjut ke Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
