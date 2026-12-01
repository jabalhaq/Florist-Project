import { BOUQUET_SIZES, STORE_WHATSAPP_NUMBER } from "@/data/mock-data";
import { BouquetSize, Order, SizeOption } from "@/types/florist";

const INDONESIAN_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/**
 * Deterministic IDR currency formatter to avoid Node/browser ICU hydration mismatches.
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Rp ${formatted}`;
}

/**
 * Formats YYYY-MM-DD or ISO timestamps deterministically in Indonesian.
 */
export function formatIndonesianDate(dateInput: string): string {
  if (!dateInput) return "-";
  const datePart = dateInput.slice(0, 10);
  const parts = datePart.split("-");
  if (parts.length !== 3) return dateInput;

  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);

  if (
    Number.isNaN(year) ||
    Number.isNaN(monthIdx) ||
    Number.isNaN(day) ||
    monthIdx < 0 ||
    monthIdx > 11
  ) {
    return dateInput;
  }

  return `${day} ${INDONESIAN_MONTHS[monthIdx]} ${year}`;
}

export function formatOrderTimestamp(isoString: string): string {
  if (!isoString) return "-";
  const dateLabel = formatIndonesianDate(isoString);
  const timeMatch = isoString.match(/T(\d{2}):(\d{2})/);
  if (!timeMatch) return dateLabel;
  return `${dateLabel}, ${timeMatch[1]}:${timeMatch[2]} WIB`;
}

export function getEffectiveSizePriceAdd(
  sizeOption: SizeOption,
  productOverrides?: Record<string, number>
): number {
  const override = productOverrides?.[sizeOption.id];
  if (typeof override === "number" && Number.isFinite(override) && override >= 0) {
    return override;
  }
  return sizeOption.priceAdd;
}

export function calculateUnitPrice(
  basePrice: number,
  size: BouquetSize,
  sizesList: SizeOption[] = BOUQUET_SIZES,
  productOverrides?: Record<string, number>
): number {
  const sizeOption = sizesList.find(
    (option) => option.size === size || option.label === size
  );
  if (!sizeOption) return basePrice;
  return basePrice + getEffectiveSizePriceAdd(sizeOption, productOverrides);
}

export function isDarkColorHex(hex: string): boolean {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return false;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function getDeliverySlotLabel(slot: string): string {
  switch (slot) {
    case "09:00-12:00":
      return "Pagi (09:00 - 12:00 WIB)";
    case "13:00-16:00":
      return "Siang (13:00 - 16:00 WIB)";
    case "16:00-19:00":
      return "Sore (16:00 - 19:00 WIB)";
    default:
      return slot;
  }
}

export function buildWhatsAppOrderUrl(order: Order): string {
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.productName} (${item.size}, Wrapping: ${item.wrappingColorName}) x${item.quantity} = ${formatRupiah(item.lineTotal)}${
          item.greetingCardMessage.trim()
            ? `\n   Kartu Ucapan: "${item.greetingCardMessage.trim()}"`
            : ""
        }`
    )
    .join("\n");

  const message = [
    `Halo *Bloom & Co.* 🌸`,
    `Saya ingin mengonfirmasi pesanan buket berikut:`,
    ``,
    `*No. Pesanan:* ${order.orderNumber}`,
    `*Nama Pemesan:* ${order.buyerName} (${order.buyerWhatsapp})`,
    `*Nama Penerima:* ${order.recipientName} (${order.recipientWhatsapp})`,
    `*Jadwal Pengiriman:* ${formatIndonesianDate(order.deliveryDate)} • ${getDeliverySlotLabel(order.deliverySlot)}`,
    `*Alamat Pengiriman:* ${order.deliveryAddress}`,
    ``,
    `*Detail Buket:*`,
    itemLines,
    ``,
    `*Total Pembayaran:* ${formatRupiah(order.totalAmount)}`,
    `*Metode Pembayaran:* ${order.paymentMethod}`,
    ``,
    `Berikut saya lampirkan bukti transfer/pembayaran. Terima kasih!`,
  ].join("\n");

  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
