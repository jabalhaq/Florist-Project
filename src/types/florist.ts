export type BouquetCategory =
  | "Graduation"
  | "Anniversary"
  | "Wedding"
  | "Romantic";

export type BouquetSize = string;

export type WrappingColorId = string;

export type WrappingColorName = string;

export interface WrappingColorOption {
  id: WrappingColorId;
  name: WrappingColorName;
  hex: string;
  borderHex: string;
  description: string;
  sortOrder?: number;
}

export interface SizeOption {
  id: string;
  size: BouquetSize;
  label: string;
  stemsNote: string;
  priceAdd: number;
  sortOrder?: number;
}

export interface CreateSizeInput {
  label: string;
  stemsNote: string;
  priceAdd: number;
}

export interface CreateWrappingColorInput {
  name: string;
  hex: string;
  borderHex?: string;
  description: string;
}

export type StockStatus = "Tersedia" | "Stok Terbatas" | "Habis";

/**
 * Product model structured cleanly for Supabase `products` table.
 */
export interface Product {
  id: string;
  slug: string;
  name: string;
  category: BouquetCategory;
  basePrice: number;
  imageUrl: string;
  stockStatus: StockStatus;
  stockCount: number;
  description: string;
  floralNotes: string[];
  availableSizeIds?: string[];
  availableWrappingIds?: string[];
  sizePriceOverrides?: Record<string, number>;
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  productImage: string;
  category: BouquetCategory;
  size: BouquetSize;
  wrappingColor: WrappingColorOption;
  greetingCardMessage: string;
  unitPrice: number;
  quantity: number;
}

export type DeliverySlot = "09:00-12:00" | "13:00-16:00" | "16:00-19:00";

export interface DeliverySlotOption {
  slot: DeliverySlot;
  label: string;
  timeRange: string;
}

export type PaymentMethod = "Transfer BCA" | "Transfer Mandiri" | "QRIS Statis";

export type OrderStatus =
  | "Menunggu Konfirmasi"
  | "Sedang Dirangkai"
  | "Dalam Pengiriman"
  | "Selesai";

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  category: BouquetCategory;
  size: BouquetSize;
  wrappingColorName: WrappingColorName;
  wrappingColorHex: string;
  greetingCardMessage: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

/**
 * Order model structured cleanly for Supabase `orders` & `order_items` tables.
 */
export interface Order {
  id: string;
  orderNumber: string;
  buyerName: string;
  buyerWhatsapp: string;
  recipientName: string;
  recipientWhatsapp: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  deliveryDate: string; // YYYY-MM-DD
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  buyerName: string;
  buyerWhatsapp: string;
  recipientName: string;
  recipientWhatsapp: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  deliveryDate: string;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
}

export interface CreateProductInput {
  name: string;
  category: BouquetCategory;
  basePrice: number;
  imageUrl: string;
  stockStatus: StockStatus;
  stockCount: number;
  description: string;
  floralNotes: string[];
  availableSizeIds?: string[];
  availableWrappingIds?: string[];
  sizePriceOverrides?: Record<string, number>;
}

export type UserRole = "customer" | "admin";

/**
 * Auth user model structured cleanly for Supabase Auth + `profiles` table.
 */
export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string;
  role: UserRole;
  defaultAddress?: string;
  createdAt: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  whatsapp: string;
  defaultAddress?: string;
  password: string;
}
