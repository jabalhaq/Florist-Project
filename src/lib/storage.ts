import {
  BOUQUET_SIZES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  WRAPPING_COLORS,
} from "@/data/mock-data";
import {
  CartItem,
  Order,
  Product,
  SizeOption,
  WrappingColorOption,
} from "@/types/florist";

export const STORAGE_KEYS = {
  PRODUCTS: "bloomco_products_v1",
  CART: "bloomco_cart_v1",
  ORDERS: "bloomco_orders_v1",
  SIZES: "bloomco_sizes_v1",
  WRAPPING_COLORS: "bloomco_wrapping_colors_v1",
} as const;

const BROKEN_IMAGE_REPLACEMENTS: Record<string, string> = {
  "https://images.unsplash.com/photo-1508747703725-71c7776f5ac8?auto=format&fit=crop&w=1000&q=80":
    "https://images.unsplash.com/photo-1764380745112-607d80af5d74?auto=format&fit=crop&w=1000&q=80",
};

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Storage adapter layer for storefront cart & offline cache.
 * Authentication sessions are handled directly by Supabase Auth.
 */
export const floristStorage = {
  loadProducts(): Product[] {
    if (typeof window === "undefined") return INITIAL_PRODUCTS;
    const raw = window.localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEYS.PRODUCTS,
        JSON.stringify(INITIAL_PRODUCTS)
      );
      return INITIAL_PRODUCTS;
    }
    const parsed = safeParseJson<Product[]>(raw, INITIAL_PRODUCTS);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_PRODUCTS;

    let upgraded = false;
    const cleaned = parsed.map((p) => {
      const replacement = BROKEN_IMAGE_REPLACEMENTS[p.imageUrl];
      if (replacement) {
        upgraded = true;
        return { ...p, imageUrl: replacement };
      }
      return p;
    });
    if (upgraded) {
      window.localStorage.setItem(
        STORAGE_KEYS.PRODUCTS,
        JSON.stringify(cleaned)
      );
    }
    return cleaned;
  },

  saveProducts(products: Product[]): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  loadSizes(): SizeOption[] {
    if (typeof window === "undefined") return BOUQUET_SIZES;
    const raw = window.localStorage.getItem(STORAGE_KEYS.SIZES);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEYS.SIZES,
        JSON.stringify(BOUQUET_SIZES)
      );
      return BOUQUET_SIZES;
    }
    const parsed = safeParseJson<SizeOption[]>(raw, BOUQUET_SIZES);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : BOUQUET_SIZES;
  },

  saveSizes(sizes: SizeOption[]): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEYS.SIZES, JSON.stringify(sizes));
  },

  loadWrappingColors(): WrappingColorOption[] {
    if (typeof window === "undefined") return WRAPPING_COLORS;
    const raw = window.localStorage.getItem(STORAGE_KEYS.WRAPPING_COLORS);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEYS.WRAPPING_COLORS,
        JSON.stringify(WRAPPING_COLORS)
      );
      return WRAPPING_COLORS;
    }
    const parsed = safeParseJson<WrappingColorOption[]>(raw, WRAPPING_COLORS);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : WRAPPING_COLORS;
  },

  saveWrappingColors(colors: WrappingColorOption[]): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      STORAGE_KEYS.WRAPPING_COLORS,
      JSON.stringify(colors)
    );
  },

  loadCart(): CartItem[] {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(STORAGE_KEYS.CART);
    const parsed = safeParseJson<CartItem[]>(raw, []);
    return Array.isArray(parsed) ? parsed : [];
  },

  saveCart(cart: CartItem[]): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  },

  loadOrders(): Order[] {
    if (typeof window === "undefined") return INITIAL_ORDERS;
    const raw = window.localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEYS.ORDERS,
        JSON.stringify(INITIAL_ORDERS)
      );
      return INITIAL_ORDERS;
    }
    const parsed = safeParseJson<Order[]>(raw, INITIAL_ORDERS);
    return Array.isArray(parsed) ? parsed : INITIAL_ORDERS;
  },

  saveOrders(orders: Order[]): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  },

  resetAll(): {
    products: Product[];
    orders: Order[];
    cart: CartItem[];
    sizes: SizeOption[];
    wrappingColors: WrappingColorOption[];
  } {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        STORAGE_KEYS.PRODUCTS,
        JSON.stringify(INITIAL_PRODUCTS)
      );
      window.localStorage.setItem(
        STORAGE_KEYS.ORDERS,
        JSON.stringify(INITIAL_ORDERS)
      );
      window.localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
      window.localStorage.setItem(
        STORAGE_KEYS.SIZES,
        JSON.stringify(BOUQUET_SIZES)
      );
      window.localStorage.setItem(
        STORAGE_KEYS.WRAPPING_COLORS,
        JSON.stringify(WRAPPING_COLORS)
      );
    }
    return {
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      cart: [],
      sizes: BOUQUET_SIZES,
      wrappingColors: WRAPPING_COLORS,
    };
  },
};
