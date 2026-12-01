import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import {
  BOUQUET_SIZES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  WRAPPING_COLORS,
} from "@/data/mock-data";
import {
  AuthUser,
  BouquetCategory,
  BouquetSize,
  DeliverySlot,
  LoginInput,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  RegisterInput,
  SizeOption,
  StockStatus,
  UserRole,
  WrappingColorName,
  WrappingColorOption,
} from "@/types/florist";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

interface DbProfileRow {
  id: string;
  auth_user_id: string | null;
  full_name: string;
  email: string;
  whatsapp: string;
  role: UserRole;
  default_address: string | null;
  created_at: string;
}

interface DbProductRow {
  id: string;
  slug: string;
  name: string;
  category: BouquetCategory;
  base_price: number;
  image_url: string;
  stock_status: StockStatus;
  stock_count: number;
  description: string;
  floral_notes: string[] | null;
  available_size_ids?: string[] | null;
  available_wrapping_ids?: string[] | null;
  size_price_overrides?: Record<string, number> | null;
  featured: boolean | null;
  created_at: string;
  updated_at: string;
}

interface DbSizeRow {
  id: string;
  size: string;
  label: string;
  stems_note: string;
  price_add: number;
  sort_order: number | null;
}

interface DbWrappingColorRow {
  id: string;
  name: string;
  hex: string;
  border_hex: string;
  description: string;
  sort_order: number | null;
}

interface DbOrderItemRow {
  id?: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_image: string;
  category: BouquetCategory;
  size: BouquetSize;
  wrapping_color_name: WrappingColorName;
  wrapping_color_hex: string;
  greeting_card_message: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

interface DbOrderRow {
  id: string;
  order_number: string;
  buyer_name: string;
  buyer_whatsapp: string;
  recipient_name: string;
  recipient_whatsapp: string;
  delivery_address: string;
  delivery_notes: string | null;
  delivery_date: string;
  delivery_slot: DeliverySlot;
  payment_method: PaymentMethod;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  order_items?: DbOrderItemRow[];
}

function normalizeSizePriceOverrides(
  raw: Record<string, number> | null | undefined
): Record<string, number> | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const normalized: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw)) {
    const numeric = Number(val);
    if (key && Number.isFinite(numeric) && numeric >= 0) {
      normalized[key] = Math.round(numeric);
    }
  }
  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

function mapProductFromDb(row: DbProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    basePrice: row.base_price,
    imageUrl: row.image_url,
    stockStatus: row.stock_status,
    stockCount: row.stock_count,
    description: row.description,
    floralNotes: Array.isArray(row.floral_notes) ? row.floral_notes : [],
    availableSizeIds:
      Array.isArray(row.available_size_ids) &&
      row.available_size_ids.length > 0
        ? row.available_size_ids
        : undefined,
    availableWrappingIds:
      Array.isArray(row.available_wrapping_ids) &&
      row.available_wrapping_ids.length > 0
        ? row.available_wrapping_ids
        : undefined,
    sizePriceOverrides: normalizeSizePriceOverrides(row.size_price_overrides),
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapProductToDb(product: Product): DbProductRow {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    base_price: product.basePrice,
    image_url: product.imageUrl,
    stock_status: product.stockStatus,
    stock_count: product.stockCount,
    description: product.description,
    floral_notes: product.floralNotes,
    available_size_ids: product.availableSizeIds ?? [],
    available_wrapping_ids: product.availableWrappingIds ?? [],
    size_price_overrides: product.sizePriceOverrides ?? {},
    featured: Boolean(product.featured),
    created_at: product.createdAt,
    updated_at: product.updatedAt,
  };
}

function mapSizeFromDb(row: DbSizeRow): SizeOption {
  return {
    id: row.id,
    size: row.size,
    label: row.label,
    stemsNote: row.stems_note,
    priceAdd: row.price_add,
    sortOrder: row.sort_order ?? 0,
  };
}

function mapSizeToDb(size: SizeOption, idx = 0): DbSizeRow {
  return {
    id: size.id,
    size: size.size,
    label: size.label,
    stems_note: size.stemsNote,
    price_add: size.priceAdd,
    sort_order: size.sortOrder ?? idx + 1,
  };
}

function mapWrappingFromDb(row: DbWrappingColorRow): WrappingColorOption {
  return {
    id: row.id,
    name: row.name,
    hex: row.hex,
    borderHex: row.border_hex,
    description: row.description,
    sortOrder: row.sort_order ?? 0,
  };
}

function mapWrappingToDb(color: WrappingColorOption, idx = 0): DbWrappingColorRow {
  return {
    id: color.id,
    name: color.name,
    hex: color.hex,
    border_hex: color.borderHex,
    description: color.description,
    sort_order: color.sortOrder ?? idx + 1,
  };
}

function mapOrderItemFromDb(row: DbOrderItemRow): OrderItem {
  return {
    productId: row.product_id ?? "",
    productName: row.product_name,
    productImage: row.product_image,
    category: row.category,
    size: row.size,
    wrappingColorName: row.wrapping_color_name,
    wrappingColorHex: row.wrapping_color_hex,
    greetingCardMessage: row.greeting_card_message ?? "",
    unitPrice: row.unit_price,
    quantity: row.quantity,
    lineTotal: row.line_total,
  };
}

function mapOrderFromDb(row: DbOrderRow): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    buyerName: row.buyer_name,
    buyerWhatsapp: row.buyer_whatsapp,
    recipientName: row.recipient_name,
    recipientWhatsapp: row.recipient_whatsapp,
    deliveryAddress: row.delivery_address,
    deliveryNotes: row.delivery_notes ?? undefined,
    deliveryDate: row.delivery_date,
    deliverySlot: row.delivery_slot,
    paymentMethod: row.payment_method,
    items: (row.order_items ?? []).map(mapOrderItemFromDb),
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    totalAmount: row.total_amount,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const OPTIONAL_PRODUCT_COLUMNS = [
  "size_price_overrides",
  "available_size_ids",
  "available_wrapping_ids",
] as const;

async function mutateProductWithSchemaFallback(
  execute: (
    payload: Partial<DbProductRow>
  ) => PromiseLike<{ error: { code?: string; message?: string } | null }>,
  initialPayload: DbProductRow
): Promise<{ ok: boolean; error?: string }> {
  const payload: Partial<DbProductRow> = { ...initialPayload };

  for (let attempt = 0; attempt <= OPTIONAL_PRODUCT_COLUMNS.length; attempt += 1) {
    const { error } = await execute(payload);
    if (!error) return { ok: true };

    const msg = error.message ?? "";
    const missingColumn = OPTIONAL_PRODUCT_COLUMNS.find(
      (col) => col in payload && msg.includes(col)
    );
    if (!missingColumn) {
      return { ok: false, error: msg };
    }
    delete payload[missingColumn];
  }

  return { ok: false, error: "Gagal menyimpan produk ke Supabase." };
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    error.code === "42501" ||
    msg.includes("could not find the table") ||
    msg.includes("permission denied")
  );
}

const DEMO_ITEM_UUIDS: Record<string, string> = {
  "ord-demo-101": "11111111-1111-4111-8111-111111111101",
  "ord-demo-102": "11111111-1111-4111-8111-111111111102",
  "ord-demo-103": "11111111-1111-4111-8111-111111111103",
};

export interface SyncStartupResult {
  status: "connected" | "needs_schema" | "local_only";
  products?: Product[];
  orders?: Order[];
  sizes?: SizeOption[];
  wrappingColors?: WrappingColorOption[];
  seeded?: boolean;
  errorMessage?: string;
}

export const floristDb = {
  async syncAndSeedOnStartup(): Promise<SyncStartupResult> {
    if (!isSupabaseConfigured) {
      return { status: "local_only" };
    }
    const client = getSupabaseClient();
    if (!client) return { status: "local_only" };

    const { data: productRows, error: prodError } = await client
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (prodError) {
      if (isMissingTableError(prodError)) {
        return {
          status: "needs_schema",
          errorMessage:
            "Tabel Supabase belum dibuat. Jalankan supabase/schema.sql di SQL Editor Supabase.",
        };
      }
      return {
        status: "local_only",
        errorMessage: prodError.message,
      };
    }

    let seeded = false;
    let finalProducts = (productRows as DbProductRow[]).map(mapProductFromDb);

    if (finalProducts.length === 0) {
      const seedRes = await floristDb.seedDummyData();
      if (seedRes.ok) {
        seeded = true;
        finalProducts = INITIAL_PRODUCTS;
      }
    }

    const [{ data: orderRows }, { data: sizeRows }, { data: colorRows }] =
      await Promise.all([
        client
          .from("orders")
          .select("*, order_items(*)")
          .order("created_at", { ascending: false }),
        client
          .from("bouquet_sizes")
          .select("*")
          .order("sort_order", { ascending: true }),
        client
          .from("wrapping_colors")
          .select("*")
          .order("sort_order", { ascending: true }),
      ]);

    const finalOrders = Array.isArray(orderRows)
      ? (orderRows as DbOrderRow[]).map(mapOrderFromDb)
      : undefined;

    const finalSizes =
      Array.isArray(sizeRows) && sizeRows.length > 0
        ? (sizeRows as DbSizeRow[]).map(mapSizeFromDb)
        : undefined;

    const finalColors =
      Array.isArray(colorRows) && colorRows.length > 0
        ? (colorRows as DbWrappingColorRow[]).map(mapWrappingFromDb)
        : undefined;

    return {
      status: "connected",
      products: finalProducts,
      orders: finalOrders,
      sizes: finalSizes,
      wrappingColors: finalColors,
      seeded,
    };
  },

  async seedDummyData(): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, error: "Konfigurasi Supabase belum tersedia." };
    }

    const { error: sizeErr } = await client
      .from("bouquet_sizes")
      .upsert(BOUQUET_SIZES.map(mapSizeToDb), { onConflict: "id" });

    if (sizeErr) {
      return {
        ok: false,
        error: `Tabel bouquet_sizes belum siap (${sizeErr.message}). Jalankan seluruh isi file supabase/schema.sql di SQL Editor Supabase.`,
      };
    }

    const { error: wrapErr } = await client
      .from("wrapping_colors")
      .upsert(WRAPPING_COLORS.map(mapWrappingToDb), { onConflict: "id" });

    if (wrapErr) {
      return {
        ok: false,
        error: `Tabel wrapping_colors belum siap (${wrapErr.message}). Jalankan seluruh isi file supabase/schema.sql di SQL Editor Supabase.`,
      };
    }

    const { error: prodErr } = await client
      .from("products")
      .upsert(INITIAL_PRODUCTS.map(mapProductToDb), { onConflict: "id" });

    if (prodErr) {
      if ((prodErr.message ?? "").includes("schema cache")) {
        return {
          ok: false,
          error: `${prodErr.message} — Jalankan ulang seluruh isi supabase/schema.sql di SQL Editor Supabase agar kolom terbaru & schema cache diperbarui.`,
        };
      }
      return { ok: false, error: prodErr.message };
    }

    const orderRows = INITIAL_ORDERS.map((order) => ({
      id: order.id,
      order_number: order.orderNumber,
      buyer_name: order.buyerName,
      buyer_whatsapp: order.buyerWhatsapp,
      recipient_name: order.recipientName,
      recipient_whatsapp: order.recipientWhatsapp,
      delivery_address: order.deliveryAddress,
      delivery_notes: order.deliveryNotes ?? null,
      delivery_date: order.deliveryDate,
      delivery_slot: order.deliverySlot,
      payment_method: order.paymentMethod,
      subtotal: order.subtotal,
      delivery_fee: order.deliveryFee,
      total_amount: order.totalAmount,
      status: order.status,
      created_at: order.createdAt,
      updated_at: order.updatedAt,
    }));

    const { error: ordErr } = await client
      .from("orders")
      .upsert(orderRows, { onConflict: "id" });

    if (ordErr) {
      return { ok: false, error: ordErr.message };
    }

    const itemRows = INITIAL_ORDERS.flatMap((order) =>
      order.items.map((item, idx) => ({
        ...(DEMO_ITEM_UUIDS[order.id] && idx === 0
          ? { id: DEMO_ITEM_UUIDS[order.id] }
          : {}),
        order_id: order.id,
        product_id: item.productId || null,
        product_name: item.productName,
        product_image: item.productImage,
        category: item.category,
        size: item.size,
        wrapping_color_name: item.wrappingColorName,
        wrapping_color_hex: item.wrappingColorHex,
        greeting_card_message: item.greetingCardMessage,
        unit_price: item.unitPrice,
        quantity: item.quantity,
        line_total: item.lineTotal,
      }))
    );

    const { error: itemErr } = await client
      .from("order_items")
      .upsert(itemRows, { onConflict: "id" });

    if (itemErr) {
      return { ok: false, error: itemErr.message };
    }

    return { ok: true };
  },

  async uploadProductImage(
    file: File
  ): Promise<{ url: string; storageType: "supabase" | "local" }> {
    const compressToDataUrl = (inputFile: File): Promise<string> =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
        reader.onload = () => {
          const rawDataUrl =
            typeof reader.result === "string" ? reader.result : "";
          if (!rawDataUrl) {
            reject(new Error("File gambar kosong."));
            return;
          }

          const img = new Image();
          img.onerror = () => resolve(rawDataUrl);
          img.onload = () => {
            const maxDim = 960;
            let { width, height } = img;
            if (width > maxDim || height > maxDim) {
              if (width >= height) {
                height = Math.round((height * maxDim) / width);
                width = maxDim;
              } else {
                width = Math.round((width * maxDim) / height);
                height = maxDim;
              }
            }
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              resolve(rawDataUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.84));
          };
          img.src = rawDataUrl;
        };
        reader.readAsDataURL(inputFile);
      });

    const dataUrlToBlob = (dataUrl: string): Blob => {
      const [header, base64] = dataUrl.split(",");
      const mimeMatch = header.match(/data:(.*?);base64/);
      const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new Blob([bytes], { type: mime });
    };

    const compressedDataUrl = await compressToDataUrl(file);
    const client = getSupabaseClient();

    if (client) {
      try {
        const cleanBase = file.name
          .replace(/\.[^.]+$/, "")
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .slice(0, 40);
        const filePath = `bouquets/${Date.now()}-${cleanBase || "buket"}.jpg`;
        const blob = dataUrlToBlob(compressedDataUrl);

        const { error: uploadError } = await client.storage
          .from("bouquet-images")
          .upload(filePath, blob, {
            contentType: "image/jpeg",
            upsert: false,
          });

        if (!uploadError) {
          const { data: urlData } = client.storage
            .from("bouquet-images")
            .getPublicUrl(filePath);
          if (urlData?.publicUrl) {
            return { url: urlData.publicUrl, storageType: "supabase" };
          }
        }
      } catch {
        // Fallback smoothly to compressed Data URL when Storage bucket isn't ready
      }
    }

    return { url: compressedDataUrl, storageType: "local" };
  },

  async insertProduct(product: Product): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };
    return mutateProductWithSchemaFallback(
      (payload) => client.from("products").insert(payload),
      mapProductToDb(product)
    );
  },

  async updateProduct(
    productId: string,
    updatedProduct: Product
  ): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };
    return mutateProductWithSchemaFallback(
      (payload) =>
        client.from("products").update(payload).eq("id", productId),
      mapProductToDb(updatedProduct)
    );
  },

  async deleteProduct(productId: string): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };
    const { error } = await client.from("products").delete().eq("id", productId);
    return error ? { ok: false, error: error.message } : { ok: true };
  },

  async upsertSize(size: SizeOption, sortOrder = 0): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };
    const { error } = await client
      .from("bouquet_sizes")
      .upsert(mapSizeToDb(size, sortOrder), { onConflict: "id" });
    return error ? { ok: false, error: error.message } : { ok: true };
  },

  async deleteSize(sizeId: string): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };
    const { error } = await client
      .from("bouquet_sizes")
      .delete()
      .eq("id", sizeId);
    return error ? { ok: false, error: error.message } : { ok: true };
  },

  async upsertWrappingColor(
    color: WrappingColorOption,
    sortOrder = 0
  ): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };
    const { error } = await client
      .from("wrapping_colors")
      .upsert(mapWrappingToDb(color, sortOrder), { onConflict: "id" });
    return error ? { ok: false, error: error.message } : { ok: true };
  },

  async deleteWrappingColor(
    colorId: string
  ): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };
    const { error } = await client
      .from("wrapping_colors")
      .delete()
      .eq("id", colorId);
    return error ? { ok: false, error: error.message } : { ok: true };
  },

  async insertOrder(order: Order): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };

    const { error: ordErr } = await client.from("orders").insert({
      id: order.id,
      order_number: order.orderNumber,
      buyer_name: order.buyerName,
      buyer_whatsapp: order.buyerWhatsapp,
      recipient_name: order.recipientName,
      recipient_whatsapp: order.recipientWhatsapp,
      delivery_address: order.deliveryAddress,
      delivery_notes: order.deliveryNotes ?? null,
      delivery_date: order.deliveryDate,
      delivery_slot: order.deliverySlot,
      payment_method: order.paymentMethod,
      subtotal: order.subtotal,
      delivery_fee: order.deliveryFee,
      total_amount: order.totalAmount,
      status: order.status,
      created_at: order.createdAt,
      updated_at: order.updatedAt,
    });

    if (ordErr) return { ok: false, error: ordErr.message };

    if (order.items.length > 0) {
      const { error: itemErr } = await client.from("order_items").insert(
        order.items.map((item) => ({
          order_id: order.id,
          product_id: item.productId || null,
          product_name: item.productName,
          product_image: item.productImage,
          category: item.category,
          size: item.size,
          wrapping_color_name: item.wrappingColorName,
          wrapping_color_hex: item.wrappingColorHex,
          greeting_card_message: item.greetingCardMessage,
          unit_price: item.unitPrice,
          quantity: item.quantity,
          line_total: item.lineTotal,
        }))
      );
      if (itemErr) return { ok: false, error: itemErr.message };
    }

    return { ok: true };
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    updatedAt: string
  ): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false };
    const { error } = await client
      .from("orders")
      .update({ status, updated_at: updatedAt })
      .eq("id", orderId);
    return error ? { ok: false, error: error.message } : { ok: true };
  },

  async syncAuthUserToProfile(
    authUser: SupabaseAuthUser,
    overrides?: {
      fullName?: string;
      whatsapp?: string;
      defaultAddress?: string;
    }
  ): Promise<{ user: AuthUser; profileSynced: boolean; profileError?: string }> {
    const email = (authUser.email ?? "").trim().toLowerCase();
    const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;

    const fallbackUser: AuthUser = {
      id: authUser.id,
      fullName:
        overrides?.fullName?.trim() ||
        (typeof meta.full_name === "string" && meta.full_name.trim()) ||
        (email ? email.split("@")[0] : "Pelanggan Bloom"),
      email,
      whatsapp:
        overrides?.whatsapp?.trim() ||
        (typeof meta.whatsapp === "string" ? meta.whatsapp.trim() : ""),
      role: meta.role === "admin" ? "admin" : "customer",
      defaultAddress:
        overrides?.defaultAddress?.trim() ||
        (typeof meta.default_address === "string" && meta.default_address.trim()
          ? meta.default_address.trim()
          : undefined),
      createdAt: authUser.created_at ?? new Date().toISOString(),
    };

    const client = getSupabaseClient();
    if (!client) {
      return { user: fallbackUser, profileSynced: false };
    }

    // 1. Cari di tabel public.profiles berdasarkan auth_user_id atau email
    const { data: existingByAuth } = await client
      .from("profiles")
      .select("*")
      .eq("auth_user_id", authUser.id)
      .maybeSingle();

    const existingRow =
      (existingByAuth as DbProfileRow | null) ??
      (email
        ? ((
            await client
              .from("profiles")
              .select("*")
              .eq("email", email)
              .maybeSingle()
          ).data as DbProfileRow | null)
        : null);

    if (existingRow) {
      const needsPatch =
        !existingRow.auth_user_id ||
        (!existingRow.whatsapp && Boolean(fallbackUser.whatsapp)) ||
        (!existingRow.full_name && Boolean(fallbackUser.fullName));

      if (needsPatch) {
        await client
          .from("profiles")
          .update({
            auth_user_id: existingRow.auth_user_id || authUser.id,
            full_name: existingRow.full_name || fallbackUser.fullName,
            whatsapp: existingRow.whatsapp || fallbackUser.whatsapp,
            default_address:
              existingRow.default_address ?? fallbackUser.defaultAddress ?? null,
          })
          .eq("id", existingRow.id);
      }
      return {
        user: {
          id: existingRow.auth_user_id || existingRow.id,
          fullName: existingRow.full_name || fallbackUser.fullName,
          email: existingRow.email || fallbackUser.email,
          whatsapp: existingRow.whatsapp || fallbackUser.whatsapp,
          role: existingRow.role === "admin" ? "admin" : "customer",
          defaultAddress:
            existingRow.default_address ?? fallbackUser.defaultAddress,
          createdAt: existingRow.created_at || fallbackUser.createdAt,
        },
        profileSynced: true,
      };
    }

    // 2. Belum ada di tabel profiles -> insert/upsert langsung agar muncul di Table Editor
    const { data: upserted, error: upsertErr } = await client
      .from("profiles")
      .upsert(
        {
          id: authUser.id,
          auth_user_id: authUser.id,
          full_name: fallbackUser.fullName,
          email: fallbackUser.email,
          whatsapp: fallbackUser.whatsapp,
          role: fallbackUser.role,
          default_address: fallbackUser.defaultAddress ?? null,
          created_at: fallbackUser.createdAt,
        },
        { onConflict: "email" }
      )
      .select("*")
      .maybeSingle();

    if (upsertErr) {
      return {
        user: fallbackUser,
        profileSynced: false,
        profileError: upsertErr.message,
      };
    }

    const saved = upserted as DbProfileRow | null;
    if (!saved) return { user: fallbackUser, profileSynced: true };

    return {
      user: {
        id: saved.auth_user_id || saved.id,
        fullName: saved.full_name,
        email: saved.email,
        whatsapp: saved.whatsapp,
        role: saved.role === "admin" ? "admin" : "customer",
        defaultAddress: saved.default_address ?? undefined,
        createdAt: saved.created_at,
      },
      profileSynced: true,
    };
  },

  async signInWithSupabase(
    input: LoginInput
  ): Promise<
    | { ok: true; user: AuthUser; profileSynced: boolean }
    | { ok: false; error: string }
  > {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        error: "Konfigurasi Supabase belum tersedia di .env.local.",
      };
    }

    const email = input.email.trim().toLowerCase();
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password: input.password,
    });

    if (error || !data.user) {
      const msg = (error?.message ?? "").toLowerCase();
      if (msg.includes("email not confirmed")) {
        return {
          ok: false,
          error:
            "Email belum dikonfirmasi. Cek inbox email Anda atau nonaktifkan 'Confirm email' di Supabase Auth Settings.",
        };
      }
      if (msg.includes("invalid login credentials")) {
        return {
          ok: false,
          error:
            "Email atau kata sandi salah. Pastikan akun sudah didaftarkan melalui form Daftar Akun.",
        };
      }
      return {
        ok: false,
        error: error?.message ?? "Gagal masuk ke akun Supabase.",
      };
    }

    const synced = await floristDb.syncAuthUserToProfile(data.user);
    return { ok: true, user: synced.user, profileSynced: synced.profileSynced };
  },

  async signUpWithSupabase(
    input: RegisterInput
  ): Promise<
    | {
        ok: true;
        user: AuthUser;
        needsEmailConfirmation: boolean;
        profileSynced: boolean;
        profileError?: string;
      }
    | { ok: false; error: string }
  > {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        error: "Konfigurasi Supabase belum tersedia di .env.local.",
      };
    }

    const email = input.email.trim().toLowerCase();
    const { data, error } = await client.auth.signUp({
      email,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          whatsapp: input.whatsapp.trim(),
          default_address: input.defaultAddress?.trim() || null,
          role: "customer",
        },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("already registered") || msg.includes("already exists")) {
        return {
          ok: false,
          error: "Email sudah terdaftar di Supabase Auth. Silakan masuk.",
        };
      }
      if (msg.includes("rate limit")) {
        return {
          ok: false,
          error:
            "Terlalu banyak percobaan pendaftaran. Mohon tunggu sebentar atau nonaktifkan Confirm Email di Supabase.",
        };
      }
      return { ok: false, error: error.message };
    }

    if (!data.user) {
      return {
        ok: false,
        error: "Pendaftaran gagal diproses oleh Supabase Auth.",
      };
    }

    // Supabase returns empty identities array when email is already registered & confirmation is on
    if (
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return {
        ok: false,
        error: "Email ini sudah terdaftar di Supabase Auth. Silakan masuk.",
      };
    }

    const synced = await floristDb.syncAuthUserToProfile(data.user, {
      fullName: input.fullName,
      whatsapp: input.whatsapp,
      defaultAddress: input.defaultAddress,
    });

    return {
      ok: true,
      user: synced.user,
      needsEmailConfirmation: !data.session,
      profileSynced: synced.profileSynced,
      profileError: synced.profileError,
    };
  },

  async signOutWithSupabase(): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.auth.signOut();
  },
};
