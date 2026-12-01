"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Flower2,
  MessageSquareHeart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { useFlorist } from "@/context/FloristContext";
import {
  calculateUnitPrice,
  formatRupiah,
  getEffectiveSizePriceAdd,
  isDarkColorHex,
} from "@/lib/format";
import { Product } from "@/types/florist";
import { SafeImage } from "./SafeImage";

const QUICK_CARD_TEMPLATES = [
  "Selamat atas kelulusannya! Semoga langkah barumu penuh kebahagiaan.",
  "Happy Anniversary! Terima kasih selalu menemani di setiap musim.",
  "Untukmu yang terkasih, semoga bunga ini menghangatkan harimu.",
];

function ProductCustomizationContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addToCart, bouquetSizes, wrappingColors } = useFlorist();

  const availableSizes = useMemo(() => {
    if (product.availableSizeIds && product.availableSizeIds.length > 0) {
      const filtered = bouquetSizes.filter((s) =>
        product.availableSizeIds?.includes(s.id)
      );
      if (filtered.length > 0) return filtered;
    }
    return bouquetSizes;
  }, [bouquetSizes, product.availableSizeIds]);

  const availableColors = useMemo(() => {
    if (
      product.availableWrappingIds &&
      product.availableWrappingIds.length > 0
    ) {
      const filtered = wrappingColors.filter((c) =>
        product.availableWrappingIds?.includes(c.id)
      );
      if (filtered.length > 0) return filtered;
    }
    return wrappingColors;
  }, [wrappingColors, product.availableWrappingIds]);

  const [selectedSizeId, setSelectedSizeId] = useState<string>(
    availableSizes[0]?.id ?? ""
  );
  const [selectedWrappingId, setSelectedWrappingId] = useState<string>(
    availableColors[1]?.id ?? availableColors[0]?.id ?? ""
  );
  const [greetingCardMessage, setGreetingCardMessage] = useState("");
  const [quantity, setQuantity] = useState(1);

  const selectedSizeOption =
    availableSizes.find((s) => s.id === selectedSizeId) ?? availableSizes[0];
  const selectedWrapping =
    availableColors.find((c) => c.id === selectedWrappingId) ??
    availableColors[0];

  const isOutOfStock =
    product.stockStatus === "Habis" || product.stockCount <= 0;
  const selectedPriceAdd = selectedSizeOption
    ? getEffectiveSizePriceAdd(selectedSizeOption, product.sizePriceOverrides)
    : 0;
  const unitPrice = selectedSizeOption
    ? calculateUnitPrice(
        product.basePrice,
        selectedSizeOption.size,
        availableSizes,
        product.sizePriceOverrides
      )
    : product.basePrice;
  const totalPrice = unitPrice * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isOutOfStock || !selectedSizeOption || !selectedWrapping) return;
    addToCart({
      product,
      size: selectedSizeOption.size,
      wrappingColor: selectedWrapping,
      greetingCardMessage,
      quantity,
    });
  };

  return (
    <div className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#E5DFD7] bg-[#FAF9F6] shadow-2xl">
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup detail buket"
        className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DFD7] bg-white/95 text-[#2C302E] shadow-sm transition hover:bg-[#F4E7E1] cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="grid flex-1 overflow-y-auto md:grid-cols-12">
        {/* Left: Image & Floral Info */}
        <div className="bg-[#F4E7E1]/45 p-5 sm:p-6 md:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#F4E7E1] shadow-sm">
            <SafeImage
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <span className="absolute left-3 top-3 rounded-full bg-[#FAF9F6]/95 px-3 py-1 text-xs font-semibold text-[#4A6B5D] shadow-xs">
              {product.category}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#646B67]">Status Stok</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  product.stockStatus === "Tersedia"
                    ? "bg-[#E8EFEA] text-[#4A6B5D]"
                    : product.stockStatus === "Stok Terbatas"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-stone-200 text-stone-600"
                }`}
              >
                {product.stockStatus}
                {product.stockCount > 0 ? ` (${product.stockCount})` : ""}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#2C302E]/85">
              {product.description}
            </p>

            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4A6B5D]">
                <Flower2 className="h-3.5 w-3.5" />
                Komposisi Bunga
              </p>
              <div className="flex flex-wrap gap-1.5">
                {product.floralNotes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full border border-[#E5DFD7] bg-white px-2.5 py-1 text-xs text-[#2C302E]"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Florist Customization Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col justify-between p-5 sm:p-7 md:col-span-7"
        >
          <div className="space-y-6">
            {/* Title & Live Price */}
            <div className="pr-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A6B5D]">
                Kustomisasi Buket Atelier
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#2C302E]">
                {product.name}
              </h2>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-[#4A6B5D]">
                  {formatRupiah(unitPrice)}
                </span>
                {selectedSizeOption && selectedPriceAdd > 0 && (
                  <span className="text-xs text-[#646B67]">
                    (Harga dasar {formatRupiah(product.basePrice)})
                  </span>
                )}
              </div>
            </div>

            {/* 1. Bouquet Size Selection */}
            <div>
              <label className="mb-2.5 block text-sm font-semibold text-[#2C302E]">
                1. Pilih Ukuran Buket
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {availableSizes.map((option) => {
                  const isActive = selectedSizeOption?.id === option.id;
                  const optionPriceAdd = getEffectiveSizePriceAdd(
                    option,
                    product.sizePriceOverrides
                  );
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedSizeId(option.id)}
                      className={`flex flex-col items-start rounded-2xl border p-3 text-left transition cursor-pointer ${
                        isActive
                          ? "border-[#4A6B5D] bg-[#E8EFEA]/65 ring-1 ring-[#4A6B5D]"
                          : "border-[#E5DFD7] bg-white hover:border-[#4A6B5D]/50"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-sm font-semibold text-[#2C302E]">
                          {option.label}
                        </span>
                        {isActive && (
                          <Check className="h-4 w-4 text-[#4A6B5D]" />
                        )}
                      </div>
                      <span className="mt-0.5 text-[11px] text-[#646B67]">
                        {option.stemsNote}
                      </span>
                      <span className="mt-2 text-xs font-semibold text-[#4A6B5D]">
                        {optionPriceAdd === 0
                          ? "Harga Dasar"
                          : `+${formatRupiah(optionPriceAdd)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Wrapping Paper Color Swatches */}
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <label className="text-sm font-semibold text-[#2C302E]">
                  2. Warna Kertas Wrapping
                </label>
                <span className="text-xs font-medium text-[#4A6B5D]">
                  {selectedWrapping?.name}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {availableColors.map((color) => {
                  const isSelected = selectedWrapping?.id === color.id;
                  const isDarkSwatch = isDarkColorHex(color.hex);
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedWrappingId(color.id)}
                      title={color.name}
                      aria-label={`Pilih wrapping ${color.name}`}
                      className="group flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                          isSelected
                            ? "scale-110 ring-2 ring-[#4A6B5D] ring-offset-2 ring-offset-[#FAF9F6]"
                            : "hover:scale-105"
                        }`}
                        style={{
                          backgroundColor: color.hex,
                          borderColor: color.borderHex,
                        }}
                      >
                        {isSelected && (
                          <Check
                            className={`h-4 w-4 ${
                              isDarkSwatch ? "text-white" : "text-[#2C302E]"
                            }`}
                          />
                        )}
                      </span>
                      <span
                        className={`text-[11px] ${
                          isSelected
                            ? "font-semibold text-[#2C302E]"
                            : "text-[#646B67]"
                        }`}
                      >
                        {color.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              {selectedWrapping && (
                <p className="mt-2 text-xs text-[#646B67]">
                  {selectedWrapping.description}
                </p>
              )}
            </div>

            {/* 3. Greeting Card Message */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="greeting-card-input"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#2C302E]"
                >
                  <MessageSquareHeart className="h-4 w-4 text-[#4A6B5D]" />
                  3. Kartu Ucapan (Cetak Gratis)
                </label>
                <span className="text-xs text-[#646B67]">
                  {greetingCardMessage.length}/250 karakter
                </span>
              </div>

              <div className="mb-2 flex flex-wrap gap-1.5">
                {QUICK_CARD_TEMPLATES.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setGreetingCardMessage(tpl)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD7] bg-white px-2.5 py-1 text-[11px] text-[#646B67] transition hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3 text-[#4A6B5D]" />
                    Template {idx + 1}
                  </button>
                ))}
              </div>

              <textarea
                id="greeting-card-input"
                rows={3}
                maxLength={250}
                value={greetingCardMessage}
                onChange={(e) => setGreetingCardMessage(e.target.value)}
                placeholder="Tuliskan pesan manis yang akan kami cetak di kartu ucapan (opsional)..."
                className="w-full rounded-2xl border border-[#E5DFD7] bg-white px-4 py-3 text-sm text-[#2C302E] placeholder:text-[#646B67]/60 focus:border-[#4A6B5D] focus:outline-none focus:ring-2 focus:ring-[#4A6B5D]/15"
              />
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-6 flex flex-col gap-3 border-t border-[#E5DFD7] pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center justify-between rounded-full border border-[#E5DFD7] bg-white px-2 py-1 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#2C302E] transition hover:bg-[#F4E7E1] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-semibold text-[#2C302E]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Tambah jumlah"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#2C302E] transition hover:bg-[#F4E7E1] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="submit"
              disabled={isOutOfStock}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] shadow-sm transition hover:bg-[#3B574B] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              {isOutOfStock
                ? "Stok Sedang Habis"
                : `Tambah ke Keranjang • ${formatRupiah(totalPrice)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ProductDetailModal() {
  const { activeProduct, setActiveProduct } = useFlorist();

  useEffect(() => {
    if (!activeProduct) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveProduct(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeProduct, setActiveProduct]);

  if (!activeProduct) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail produk ${activeProduct.name}`}
    >
      <div
        onClick={() => setActiveProduct(null)}
        className="fixed inset-0 bg-[#2C302E]/50 backdrop-blur-[2px]"
      />
      <ProductCustomizationContent
        key={activeProduct.id}
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
