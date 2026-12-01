"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  BOUQUET_SIZES,
  FREE_DELIVERY_THRESHOLD,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  STANDARD_DELIVERY_FEE,
  WRAPPING_COLORS,
} from "@/data/mock-data";
import { floristDb } from "@/lib/florist-db";
import { calculateUnitPrice, slugify } from "@/lib/format";
import { floristStorage } from "@/lib/storage";
import { getSupabaseClient } from "@/lib/supabase";
import {
  AuthUser,
  BouquetSize,
  CartItem,
  CreateOrderInput,
  CreateProductInput,
  CreateSizeInput,
  CreateWrappingColorInput,
  LoginInput,
  Order,
  OrderStatus,
  Product,
  RegisterInput,
  SizeOption,
  StockStatus,
  WrappingColorOption,
} from "@/types/florist";

type AuthResult = { ok: true; user: AuthUser } | { ok: false; error: string };

type RegisterResult =
  | {
      ok: true;
      user: AuthUser;
      needsEmailConfirmation: boolean;
      profileSynced: boolean;
      profileError?: string;
    }
  | { ok: false; error: string };

interface AddToCartPayload {
  product: Product;
  size: BouquetSize;
  wrappingColor: WrappingColorOption;
  greetingCardMessage: string;
  quantity?: number;
}

interface ToastMessage {
  id: string;
  text: string;
  tone?: "success" | "info" | "error";
}

type DbStatus = "checking" | "connected" | "needs_schema" | "local_only";

interface FloristContextValue {
  isHydrated: boolean;
  dbStatus: DbStatus;
  dbMessage: string | null;
  isSyncingDb: boolean;
  products: Product[];
  bouquetSizes: SizeOption[];
  wrappingColors: WrappingColorOption[];
  cart: CartItem[];
  orders: Order[];
  currentUser: AuthUser | null;
  isCartOpen: boolean;
  activeProduct: Product | null;
  toast: ToastMessage | null;
  cartCount: number;
  cartSubtotal: number;
  estimatedDeliveryFee: number;
  setIsCartOpen: (open: boolean) => void;
  setActiveProduct: (product: Product | null) => void;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
  clearToast: () => void;
  login: (input: LoginInput) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<RegisterResult>;
  logout: () => Promise<void>;
  addToCart: (payload: AddToCartPayload) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  placeOrder: (input: CreateOrderInput) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addProduct: (input: CreateProductInput) => Product;
  updateProduct: (
    productId: string,
    patch: Partial<
      Pick<
        Product,
        | "name"
        | "category"
        | "basePrice"
        | "imageUrl"
        | "stockStatus"
        | "stockCount"
        | "description"
        | "floralNotes"
        | "availableSizeIds"
        | "availableWrappingIds"
        | "sizePriceOverrides"
      >
    >
  ) => void;
  deleteProduct: (productId: string) => void;
  addBouquetSize: (input: CreateSizeInput) => SizeOption;
  updateBouquetSize: (sizeId: string, patch: Partial<CreateSizeInput>) => void;
  deleteBouquetSize: (sizeId: string) => void;
  addWrappingColor: (input: CreateWrappingColorInput) => WrappingColorOption;
  updateWrappingColor: (
    colorId: string,
    patch: Partial<CreateWrappingColorInput>
  ) => void;
  deleteWrappingColor: (colorId: string) => void;
  resetDemoData: () => void;
  migrateDummyToSupabase: () => Promise<boolean>;
}

const FloristContext = createContext<FloristContextValue | undefined>(undefined);

export function FloristProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [dbStatus, setDbStatus] = useState<DbStatus>("checking");
  const [dbMessage, setDbMessage] = useState<string | null>(null);
  const [isSyncingDb, setIsSyncingDb] = useState(false);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [bouquetSizes, setBouquetSizes] = useState<SizeOption[]>(BOUQUET_SIZES);
  const [wrappingColors, setWrappingColors] =
    useState<WrappingColorOption[]>(WRAPPING_COLORS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    setProducts(floristStorage.loadProducts());
    setBouquetSizes(floristStorage.loadSizes());
    setWrappingColors(floristStorage.loadWrappingColors());
    setCart(floristStorage.loadCart());
    setOrders(floristStorage.loadOrders());
    setIsHydrated(true);

    let cancelled = false;
    const client = getSupabaseClient();

    void (async () => {
      if (client) {
        const {
          data: { session },
        } = await client.auth.getSession();
        if (!cancelled && session?.user) {
          const synced = await floristDb.syncAuthUserToProfile(session.user);
          if (!cancelled) {
            setCurrentUser(synced.user);
          }
        }
      }

      const syncResult = await floristDb.syncAndSeedOnStartup();
      if (cancelled) return;
      setDbStatus(syncResult.status);
      setDbMessage(syncResult.errorMessage ?? null);
      if (syncResult.status === "connected") {
        if (syncResult.products && syncResult.products.length > 0) {
          setProducts(syncResult.products);
          floristStorage.saveProducts(syncResult.products);
        }
        if (syncResult.sizes && syncResult.sizes.length > 0) {
          setBouquetSizes(syncResult.sizes);
          floristStorage.saveSizes(syncResult.sizes);
        }
        if (syncResult.wrappingColors && syncResult.wrappingColors.length > 0) {
          setWrappingColors(syncResult.wrappingColors);
          floristStorage.saveWrappingColors(syncResult.wrappingColors);
        }
        if (syncResult.orders) {
          setOrders(syncResult.orders);
          floristStorage.saveOrders(syncResult.orders);
        }
      }
    })();

    const authSubscription = client?.auth.onAuthStateChange(
      (_event, session) => {
        if (!session?.user) {
          setCurrentUser(null);
          return;
        }
        void floristDb.syncAuthUserToProfile(session.user).then((synced) => {
          if (!cancelled) {
            setCurrentUser(synced.user);
          }
        });
      }
    );

    return () => {
      cancelled = true;
      authSubscription?.data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "success") => {
      setToast({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text,
        tone,
      });
    },
    []
  );

  const clearToast = useCallback(() => setToast(null), []);

  const login = useCallback(
    async (input: LoginInput): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase();
      if (!email || !email.includes("@")) {
        return { ok: false, error: "Masukkan alamat email yang valid." };
      }
      if (!input.password) {
        return { ok: false, error: "Kata sandi wajib diisi." };
      }

      const res = await floristDb.signInWithSupabase({
        email,
        password: input.password,
      });

      if (!res.ok) {
        return res;
      }

      setCurrentUser(res.user);
      showToast(`Selamat datang kembali, ${res.user.fullName}!`);
      return { ok: true, user: res.user };
    },
    [showToast]
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<RegisterResult> => {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (!input.fullName.trim()) {
        return { ok: false, error: "Nama lengkap wajib diisi." };
      }
      if (!normalizedEmail || !normalizedEmail.includes("@")) {
        return { ok: false, error: "Masukkan alamat email yang valid." };
      }
      if (!input.whatsapp.trim() || input.whatsapp.trim().length < 9) {
        return { ok: false, error: "Nomor WhatsApp minimal 9 digit." };
      }
      if (input.password.length < 6) {
        return { ok: false, error: "Kata sandi minimal 6 karakter." };
      }

      const res = await floristDb.signUpWithSupabase({
        ...input,
        email: normalizedEmail,
      });

      if (!res.ok) {
        return res;
      }

      if (!res.needsEmailConfirmation) {
        setCurrentUser(res.user);
        showToast(
          res.profileSynced
            ? `Akun berhasil dibuat & tersimpan ke Supabase! Halo, ${res.user.fullName}.`
            : `Akun Auth dibuat! Jalankan schema.sql agar profil muncul di Table Editor.`
        );
      } else {
        showToast(
          "Akun berhasil didaftarkan! Cek email Anda untuk verifikasi.",
          "info"
        );
      }

      return res;
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    await floristDb.signOutWithSupabase();
    setCurrentUser(null);
    showToast("Anda telah keluar dari akun.", "info");
  }, [showToast]);

  const addToCart = useCallback(
    ({
      product,
      size,
      wrappingColor,
      greetingCardMessage,
      quantity = 1,
    }: AddToCartPayload) => {
      if (product.stockStatus === "Habis" || product.stockCount <= 0) {
        showToast("Maaf, stok buket ini sedang habis.", "error");
        return;
      }

      const trimmedCard = greetingCardMessage.trim();
      const unitPrice = calculateUnitPrice(
        product.basePrice,
        size,
        bouquetSizes,
        product.sizePriceOverrides
      );

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.size === size &&
            item.wrappingColor.id === wrappingColor.id &&
            item.greetingCardMessage.trim() === trimmedCard
        );

        let next: CartItem[];
        if (existingIndex > -1) {
          next = prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          const newItem: CartItem = {
            cartItemId: `ci-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 7)}`,
            productId: product.id,
            productName: product.name,
            productImage: product.imageUrl,
            category: product.category,
            size,
            wrappingColor,
            greetingCardMessage: trimmedCard,
            unitPrice,
            quantity,
          };
          next = [...prev, newItem];
        }

        floristStorage.saveCart(next);
        return next;
      });

      setActiveProduct(null);
      setIsCartOpen(true);
      showToast(`${product.name} ditambahkan ke keranjang.`);
    },
    [bouquetSizes, showToast]
  );

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) => {
      const next = prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);
      floristStorage.saveCart(next);
      return next;
    });
  }, []);

  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCart((prev) => {
        const next = prev.filter((item) => item.cartItemId !== cartItemId);
        floristStorage.saveCart(next);
        return next;
      });
      showToast("Item dihapus dari keranjang.", "info");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    floristStorage.saveCart([]);
  }, []);

  const placeOrder = useCallback(
    (input: CreateOrderInput): Order => {
      const nowIso = new Date().toISOString();
      const orderItems = cart.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        productImage: item.productImage,
        category: item.category,
        size: item.size,
        wrappingColorName: item.wrappingColor.name,
        wrappingColorHex: item.wrappingColor.hex,
        greetingCardMessage: item.greetingCardMessage,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.unitPrice * item.quantity,
      }));

      const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
      const deliveryFee =
        subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
      const totalAmount = subtotal + deliveryFee;

      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const dateStamp = nowIso.slice(2, 10).replace(/-/g, "").slice(2);
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `BLM-${dateStamp}-${randomCode}`,
        buyerName: input.buyerName.trim(),
        buyerWhatsapp: input.buyerWhatsapp.trim(),
        recipientName: input.recipientName.trim(),
        recipientWhatsapp: input.recipientWhatsapp.trim(),
        deliveryAddress: input.deliveryAddress.trim(),
        deliveryNotes: input.deliveryNotes?.trim() || undefined,
        deliveryDate: input.deliveryDate,
        deliverySlot: input.deliverySlot,
        paymentMethod: input.paymentMethod,
        items: orderItems,
        subtotal,
        deliveryFee,
        totalAmount,
        status: "Menunggu Konfirmasi",
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setOrders((prev) => {
        const next = [newOrder, ...prev];
        floristStorage.saveOrders(next);
        return next;
      });

      if (dbStatus === "connected") {
        void floristDb.insertOrder(newOrder).then((res) => {
          if (!res.ok && res.error) {
            showToast(`Gagal sinkron pesanan ke Supabase: ${res.error}`, "error");
          }
        });
      }

      setCart([]);
      floristStorage.saveCart([]);
      setIsCartOpen(false);
      showToast(`Pesanan ${newOrder.orderNumber} berhasil dibuat!`);

      return newOrder;
    },
    [cart, dbStatus, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const nowIso = new Date().toISOString();
      setOrders((prev) => {
        const next = prev.map((order) =>
          order.id === orderId
            ? { ...order, status, updatedAt: nowIso }
            : order
        );
        floristStorage.saveOrders(next);
        return next;
      });
      if (dbStatus === "connected") {
        void floristDb.updateOrderStatus(orderId, status, nowIso).then((res) => {
          if (!res.ok && res.error) {
            showToast(`Gagal update status di Supabase: ${res.error}`, "error");
          }
        });
      }
      showToast(`Status pesanan diperbarui ke "${status}".`);
    },
    [dbStatus, showToast]
  );

  const addProduct = useCallback(
    (input: CreateProductInput): Product => {
      const nowIso = new Date().toISOString();
      const stockCount = Math.max(0, Math.round(input.stockCount));
      const derivedStatus: StockStatus =
        stockCount === 0 ? "Habis" : input.stockStatus;

      const newProduct: Product = {
        id: `prd-${Date.now()}`,
        slug: slugify(input.name) || `buket-${Date.now()}`,
        name: input.name.trim(),
        category: input.category,
        basePrice: Math.max(0, Math.round(input.basePrice)),
        imageUrl: input.imageUrl.trim(),
        stockStatus: derivedStatus,
        stockCount,
        description:
          input.description.trim() ||
          "Rangkaian bunga segar pilihan florist atelier Bloom & Co.",
        floralNotes:
          input.floralNotes.length > 0
            ? input.floralNotes
            : ["Fresh Seasonal Flowers", "Botanical Foliage"],
        availableSizeIds:
          input.availableSizeIds && input.availableSizeIds.length > 0
            ? input.availableSizeIds
            : undefined,
        availableWrappingIds:
          input.availableWrappingIds && input.availableWrappingIds.length > 0
            ? input.availableWrappingIds
            : undefined,
        sizePriceOverrides:
          input.sizePriceOverrides &&
          Object.keys(input.sizePriceOverrides).length > 0
            ? input.sizePriceOverrides
            : undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setProducts((prev) => {
        const next = [newProduct, ...prev];
        floristStorage.saveProducts(next);
        return next;
      });
      if (dbStatus === "connected") {
        void floristDb.insertProduct(newProduct).then((res) => {
          if (!res.ok && res.error) {
            showToast(`Gagal tambah produk di Supabase: ${res.error}`, "error");
          }
        });
      }
      showToast(`Produk "${newProduct.name}" ditambahkan ke katalog.`);
      return newProduct;
    },
    [dbStatus, showToast]
  );

  const updateProduct = useCallback(
    (
      productId: string,
      patch: Partial<
        Pick<
          Product,
          | "name"
          | "category"
          | "basePrice"
          | "imageUrl"
          | "stockStatus"
          | "stockCount"
          | "description"
          | "floralNotes"
          | "availableSizeIds"
          | "availableWrappingIds"
          | "sizePriceOverrides"
        >
      >
    ) => {
      const nowIso = new Date().toISOString();
      const existing = products.find((p) => p.id === productId);
      let updatedSnapshot: Product | null = null;

      if (existing) {
        const requestedCount =
          patch.stockCount !== undefined
            ? Math.max(0, Math.round(patch.stockCount))
            : existing.stockCount;
        let updatedStatus = patch.stockStatus ?? existing.stockStatus;
        let updatedCount = requestedCount;

        if (patch.stockStatus === "Habis") {
          updatedCount = 0;
        } else if (patch.stockCount !== undefined && requestedCount === 0) {
          updatedStatus = "Habis";
        } else if (patch.stockStatus && requestedCount === 0) {
          updatedCount = 5;
        }

        updatedSnapshot = {
          ...existing,
          ...patch,
          sizePriceOverrides:
            patch.sizePriceOverrides !== undefined
              ? Object.keys(patch.sizePriceOverrides).length > 0
                ? patch.sizePriceOverrides
                : undefined
              : existing.sizePriceOverrides,
          stockCount: updatedCount,
          stockStatus: updatedStatus,
          updatedAt: nowIso,
        };
      }

      setProducts((prev) => {
        const next = prev.map((product) =>
          product.id === productId && updatedSnapshot
            ? updatedSnapshot
            : product
        );
        floristStorage.saveProducts(next);
        return next;
      });

      if (dbStatus === "connected" && updatedSnapshot) {
        void floristDb.updateProduct(productId, updatedSnapshot).then((res) => {
          if (!res.ok && res.error) {
            showToast(`Gagal update produk di Supabase: ${res.error}`, "error");
          }
        });
      }
      showToast("Perubahan produk disimpan.");
    },
    [products, dbStatus, showToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => {
        const next = prev.filter((product) => product.id !== productId);
        floristStorage.saveProducts(next);
        return next;
      });
      if (dbStatus === "connected") {
        void floristDb.deleteProduct(productId).then((res) => {
          if (!res.ok && res.error) {
            showToast(`Gagal hapus produk di Supabase: ${res.error}`, "error");
          }
        });
      }
      showToast("Produk dihapus dari katalog.", "info");
    },
    [dbStatus, showToast]
  );

  const addBouquetSize = useCallback(
    (input: CreateSizeInput): SizeOption => {
      const cleanLabel = input.label.trim();
      const newSize: SizeOption = {
        id: `size-${slugify(cleanLabel) || Date.now()}-${Math.floor(10 + Math.random() * 90)}`,
        size: cleanLabel,
        label: cleanLabel,
        stemsNote: input.stemsNote.trim() || "Rangkaian pilihan florist",
        priceAdd: Math.max(0, Math.round(input.priceAdd)),
        sortOrder: bouquetSizes.length + 1,
      };
      const next = [...bouquetSizes, newSize];
      setBouquetSizes(next);
      floristStorage.saveSizes(next);
      if (dbStatus === "connected") {
        void floristDb.upsertSize(newSize, next.length).then((res) => {
          if (!res.ok && res.error) {
            showToast(`Gagal simpan ukuran di Supabase: ${res.error}`, "error");
          }
        });
      }
      showToast(`Ukuran "${newSize.label}" ditambahkan.`);
      return newSize;
    },
    [bouquetSizes, dbStatus, showToast]
  );

  const updateBouquetSize = useCallback(
    (sizeId: string, patch: Partial<CreateSizeInput>) => {
      const existing = bouquetSizes.find((s) => s.id === sizeId);
      if (!existing) return;
      const nextLabel = patch.label !== undefined ? patch.label.trim() : existing.label;
      const updated: SizeOption = {
        ...existing,
        label: nextLabel || existing.label,
        size: nextLabel || existing.size,
        stemsNote:
          patch.stemsNote !== undefined ? patch.stemsNote.trim() : existing.stemsNote,
        priceAdd:
          patch.priceAdd !== undefined
            ? Math.max(0, Math.round(patch.priceAdd))
            : existing.priceAdd,
      };
      const next = bouquetSizes.map((s) => (s.id === sizeId ? updated : s));
      setBouquetSizes(next);
      floristStorage.saveSizes(next);
      if (dbStatus === "connected") {
        void floristDb.upsertSize(updated, updated.sortOrder ?? 0);
      }
      showToast(`Ukuran "${updated.label}" diperbarui.`);
    },
    [bouquetSizes, dbStatus, showToast]
  );

  const deleteBouquetSize = useCallback(
    (sizeId: string) => {
      if (bouquetSizes.length <= 1) {
        showToast("Minimal harus tersedia 1 ukuran buket.", "error");
        return;
      }
      const next = bouquetSizes.filter((s) => s.id !== sizeId);
      setBouquetSizes(next);
      floristStorage.saveSizes(next);
      if (dbStatus === "connected") {
        void floristDb.deleteSize(sizeId);
      }
      showToast("Ukuran buket dihapus.", "info");
    },
    [bouquetSizes, dbStatus, showToast]
  );

  const addWrappingColor = useCallback(
    (input: CreateWrappingColorInput): WrappingColorOption => {
      const cleanName = input.name.trim();
      const hex = input.hex.trim() || "#4A6B5D";
      const newColor: WrappingColorOption = {
        id: `${slugify(cleanName) || "wrap"}-${Date.now().toString().slice(-4)}`,
        name: cleanName,
        hex,
        borderHex: input.borderHex?.trim() || hex,
        description:
          input.description.trim() || "Kertas wrapping florist premium.",
        sortOrder: wrappingColors.length + 1,
      };
      const next = [...wrappingColors, newColor];
      setWrappingColors(next);
      floristStorage.saveWrappingColors(next);
      if (dbStatus === "connected") {
        void floristDb.upsertWrappingColor(newColor, next.length).then((res) => {
          if (!res.ok && res.error) {
            showToast(`Gagal simpan warna di Supabase: ${res.error}`, "error");
          }
        });
      }
      showToast(`Warna wrapping "${newColor.name}" ditambahkan.`);
      return newColor;
    },
    [wrappingColors, dbStatus, showToast]
  );

  const updateWrappingColor = useCallback(
    (colorId: string, patch: Partial<CreateWrappingColorInput>) => {
      const existing = wrappingColors.find((c) => c.id === colorId);
      if (!existing) return;
      const nextHex = patch.hex !== undefined ? patch.hex.trim() : existing.hex;
      const updated: WrappingColorOption = {
        ...existing,
        name: patch.name !== undefined ? patch.name.trim() || existing.name : existing.name,
        hex: nextHex || existing.hex,
        borderHex:
          patch.borderHex !== undefined
            ? patch.borderHex.trim() || nextHex
            : patch.hex !== undefined
              ? nextHex
              : existing.borderHex,
        description:
          patch.description !== undefined
            ? patch.description.trim()
            : existing.description,
      };
      const next = wrappingColors.map((c) => (c.id === colorId ? updated : c));
      setWrappingColors(next);
      floristStorage.saveWrappingColors(next);
      if (dbStatus === "connected") {
        void floristDb.upsertWrappingColor(updated, updated.sortOrder ?? 0);
      }
      showToast(`Warna wrapping "${updated.name}" diperbarui.`);
    },
    [wrappingColors, dbStatus, showToast]
  );

  const deleteWrappingColor = useCallback(
    (colorId: string) => {
      if (wrappingColors.length <= 1) {
        showToast("Minimal harus tersedia 1 warna kertas wrapping.", "error");
        return;
      }
      const next = wrappingColors.filter((c) => c.id !== colorId);
      setWrappingColors(next);
      floristStorage.saveWrappingColors(next);
      if (dbStatus === "connected") {
        void floristDb.deleteWrappingColor(colorId);
      }
      showToast("Warna wrapping dihapus.", "info");
    },
    [wrappingColors, dbStatus, showToast]
  );

  const migrateDummyToSupabase = useCallback(async (): Promise<boolean> => {
    setIsSyncingDb(true);
    try {
      const seedRes = await floristDb.seedDummyData();
      if (!seedRes.ok) {
        setDbStatus("needs_schema");
        setDbMessage(seedRes.error ?? "Gagal migrasi ke Supabase.");
        showToast(
          seedRes.error ??
            "Tabel Supabase belum siap. Jalankan supabase/schema.sql dulu.",
          "error"
        );
        return false;
      }

      const syncResult = await floristDb.syncAndSeedOnStartup();
      setDbStatus(syncResult.status);
      setDbMessage(syncResult.errorMessage ?? null);
      if (syncResult.products && syncResult.products.length > 0) {
        setProducts(syncResult.products);
        floristStorage.saveProducts(syncResult.products);
      }
      if (syncResult.sizes && syncResult.sizes.length > 0) {
        setBouquetSizes(syncResult.sizes);
        floristStorage.saveSizes(syncResult.sizes);
      }
      if (syncResult.wrappingColors && syncResult.wrappingColors.length > 0) {
        setWrappingColors(syncResult.wrappingColors);
        floristStorage.saveWrappingColors(syncResult.wrappingColors);
      }
      if (syncResult.orders) {
        setOrders(syncResult.orders);
        floristStorage.saveOrders(syncResult.orders);
      }
      showToast("Data dummy berhasil dimigrasi & disinkronkan ke Supabase!");
      return true;
    } finally {
      setIsSyncingDb(false);
    }
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    const fresh = floristStorage.resetAll();
    setProducts(fresh.products);
    setOrders(fresh.orders);
    setCart(fresh.cart);
    setBouquetSizes(fresh.sizes);
    setWrappingColors(fresh.wrappingColors);
    if (dbStatus === "connected") {
      void floristDb.seedDummyData();
    }
    showToast("Data demo berhasil dikembalikan ke kondisi awal.");
  }, [dbStatus, showToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const estimatedDeliveryFee = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  }, [cartSubtotal]);

  const value = useMemo<FloristContextValue>(
    () => ({
      isHydrated,
      dbStatus,
      dbMessage,
      isSyncingDb,
      products,
      bouquetSizes,
      wrappingColors,
      cart,
      orders,
      currentUser,
      isCartOpen,
      activeProduct,
      toast,
      cartCount,
      cartSubtotal,
      estimatedDeliveryFee,
      setIsCartOpen,
      setActiveProduct,
      showToast,
      clearToast,
      login,
      register,
      logout,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      addProduct,
      updateProduct,
      deleteProduct,
      addBouquetSize,
      updateBouquetSize,
      deleteBouquetSize,
      addWrappingColor,
      updateWrappingColor,
      deleteWrappingColor,
      resetDemoData,
      migrateDummyToSupabase,
    }),
    [
      isHydrated,
      dbStatus,
      dbMessage,
      isSyncingDb,
      products,
      bouquetSizes,
      wrappingColors,
      cart,
      orders,
      currentUser,
      isCartOpen,
      activeProduct,
      toast,
      cartCount,
      cartSubtotal,
      estimatedDeliveryFee,
      showToast,
      clearToast,
      login,
      register,
      logout,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      addProduct,
      updateProduct,
      deleteProduct,
      addBouquetSize,
      updateBouquetSize,
      deleteBouquetSize,
      addWrappingColor,
      updateWrappingColor,
      deleteWrappingColor,
      resetDemoData,
      migrateDummyToSupabase,
    ]
  );

  return (
    <FloristContext.Provider value={value}>{children}</FloristContext.Provider>
  );
}

export function useFlorist(): FloristContextValue {
  const ctx = useContext(FloristContext);
  if (!ctx) {
    throw new Error("useFlorist must be used inside FloristProvider");
  }
  return ctx;
}
