import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const baseUrl = rawUrl.trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");

if (!baseUrl || !anonKey) {
  console.error(
    "Error: NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY wajib ada di .env.local"
  );
  process.exitCode = 1;
}

const supabase = createClient(baseUrl, anonKey, {
  auth: { persistSession: false },
});

const SIZES = [
  {
    id: "size-regular",
    size: "Regular",
    label: "Regular",
    stems_note: "7–9 tangkai pilihan",
    price_add: 0,
    sort_order: 1,
  },
  {
    id: "size-medium",
    size: "Medium",
    label: "Medium",
    stems_note: "12–15 tangkai + foliage penuh",
    price_add: 120000,
    sort_order: 2,
  },
  {
    id: "size-large",
    size: "Large",
    label: "Large",
    stems_note: "20–24 tangkai signature grand",
    price_add: 245000,
    sort_order: 3,
  },
];

const WRAPPING_COLORS = [
  {
    id: "soft-pink",
    name: "Soft Pink",
    hex: "#F2C6CC",
    border_hex: "#DCA7AF",
    description: "Nuansa lembut romantis dengan pita satin blush.",
    sort_order: 1,
  },
  {
    id: "sage-green",
    name: "Sage Green",
    hex: "#4A6B5D",
    border_hex: "#385247",
    description: "Kesan natural botanical khas atelier Bloom & Co.",
    sort_order: 2,
  },
  {
    id: "kraft-brown",
    name: "Kraft Brown",
    hex: "#B8926A",
    border_hex: "#97734D",
    description: "Tekstur kertas kraft organik hangat dan estetik.",
    sort_order: 3,
  },
  {
    id: "cream-white",
    name: "Cream White",
    hex: "#F5EFE6",
    border_hex: "#D8CEC0",
    description: "Bersih, klasik, dan elegan untuk momen sakral.",
    sort_order: 4,
  },
  {
    id: "midnight-black",
    name: "Midnight Black",
    hex: "#232725",
    border_hex: "#111312",
    description: "Kontras modern mewah dengan sentuhan editorial.",
    sort_order: 5,
  },
];

const PRODUCTS = [
  {
    id: "prd-01",
    slug: "serenade-blush-peony",
    name: "Serenade Blush Peony",
    category: "Romantic",
    base_price: 365000,
    image_url:
      "https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&w=1000&q=80",
    stock_status: "Tersedia",
    stock_count: 14,
    description:
      "Rangkaian romantis perpaduan peony merah muda lembut, mawar taman krem, dan daun eucalyptus segar yang menghadirkan keharuman menenangkan.",
    floral_notes: ["Pink Peony", "Cream Garden Rose", "Silver Dollar Eucalyptus"],
    featured: true,
    created_at: "2026-11-10T08:00:00.000Z",
    updated_at: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-02",
    slug: "soleil-graduation-sunflower",
    name: "Soleil Graduation Joy",
    category: "Graduation",
    base_price: 275000,
    image_url:
      "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1000&q=80",
    stock_status: "Tersedia",
    stock_count: 18,
    description:
      "Bunga matahari cerah melambangkan langkah awal yang penuh harapan, dipadukan dengan chamomile dan statice putih untuk perayaan kelulusan istimewa.",
    floral_notes: ["Sunflower", "Chamomile", "White Statice", "Ruscus"],
    featured: true,
    created_at: "2026-11-11T08:00:00.000Z",
    updated_at: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-03",
    slug: "amara-eternal-anniversary",
    name: "Amara Eternal Rose",
    category: "Anniversary",
    base_price: 410000,
    image_url:
      "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=80",
    stock_status: "Tersedia",
    stock_count: 9,
    description:
      "Buket klasik mawar impor pilihan dengan gradasi blush hingga rosewood, dirangkai dalam gaya hand-tied yang anggun untuk merayakan hari jadi.",
    floral_notes: ["Ecuador Rose", "Spray Rose", "Baby's Breath", "Olive Leaf"],
    featured: true,
    created_at: "2026-11-12T08:00:00.000Z",
    updated_at: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-04",
    slug: "ivory-atelier-bridal",
    name: "Ivory Atelier Bridal",
    category: "Wedding",
    base_price: 540000,
    image_url:
      "https://images.unsplash.com/photo-1711002959733-aabb577c8d01?auto=format&fit=crop&w=1000&q=80",
    stock_status: "Stok Terbatas",
    stock_count: 4,
    description:
      "Komposisi mawar putih O'Hara yang harum, lisianthus gading, dan dedaunan sage lembut. Dirancang khusus untuk momen akad maupun resepsi.",
    floral_notes: ["White O'Hara Rose", "Ivory Lisianthus", "Waxflower", "Eucalyptus"],
    featured: true,
    created_at: "2026-11-13T08:00:00.000Z",
    updated_at: "2026-11-25T10:00:00.000Z",
  },
  {
    id: "prd-05",
    slug: "spring-tulip-whisper",
    name: "Spring Tulip Whisper",
    category: "Romantic",
    base_price: 385000,
    image_url:
      "https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=1000&q=80",
    stock_status: "Tersedia",
    stock_count: 11,
    description:
      "Tulip Belanda segar dalam palet pastel hangat dengan sentuhan minimalis modern. Pilihan sempurna untuk ungkapan kasih yang tulus dan manis.",
    floral_notes: ["Dutch Tulip", "Sweet Pea", "Seeded Eucalyptus"],
    featured: false,
    created_at: "2026-11-14T08:00:00.000Z",
    updated_at: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-06",
    slug: "meadow-laureate-bouquet",
    name: "Meadow Laureate Mix",
    category: "Graduation",
    base_price: 255000,
    image_url:
      "https://images.unsplash.com/photo-1764380745112-607d80af5d74?auto=format&fit=crop&w=1000&q=80",
    stock_status: "Tersedia",
    stock_count: 16,
    description:
      "Perpaduan bunga musiman warna pastel ceria dengan sentuhan daisy dan carnation yang tahan segar sepanjang acara foto wisuda.",
    floral_notes: ["Pastel Carnation", "Daisy", "Solidago", "Parvifolia"],
    featured: false,
    created_at: "2026-11-15T08:00:00.000Z",
    updated_at: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-07",
    slug: "velvet-blush-milestone",
    name: "Velvet Blush Milestone",
    category: "Anniversary",
    base_price: 345000,
    image_url:
      "https://images.unsplash.com/photo-1523693916903-027d144a2b7d?auto=format&fit=crop&w=1000&q=80",
    stock_status: "Tersedia",
    stock_count: 10,
    description:
      "Buket lembut penuh tekstur dengan mawar pink pastel, ranunculus, dan filler bunga liar yang merayakan setiap tahun kebersamaan.",
    floral_notes: ["Blush Rose", "Ranunculus", "Astilbe", "Dusty Miller"],
    featured: false,
    created_at: "2026-11-16T08:00:00.000Z",
    updated_at: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-08",
    slug: "alba-botanical-vow",
    name: "Alba Botanical Vow",
    category: "Wedding",
    base_price: 495000,
    image_url:
      "https://images.unsplash.com/photo-1552284696-91da120af7da?auto=format&fit=crop&w=1000&q=80",
    stock_status: "Habis",
    stock_count: 0,
    description:
      "Rangkaian pengantin bernuansa putih murni dan hijau sage organik dengan finishing pita sutra panjang yang menjuntai anggun.",
    floral_notes: ["White Rose", "Anemone", "Italian Ruscus"],
    featured: false,
    created_at: "2026-11-17T08:00:00.000Z",
    updated_at: "2026-11-25T16:00:00.000Z",
  },
];

const ORDERS = [
  {
    id: "ord-demo-101",
    order_number: "BLM-2611-101",
    buyer_name: "Nadia Kusuma",
    buyer_whatsapp: "081288901122",
    recipient_name: "Raka Pratama",
    recipient_whatsapp: "081288901122",
    delivery_address:
      "Jl. Kemang Raya No. 48, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
    delivery_notes: "Titipkan ke resepsionis lobby selatan bila belum diangkat.",
    delivery_date: "2026-11-27",
    delivery_slot: "09:00-12:00",
    payment_method: "Transfer BCA",
    subtotal: 485000,
    delivery_fee: 25000,
    total_amount: 510000,
    status: "Menunggu Konfirmasi",
    created_at: "2026-11-26T08:45:00.000Z",
    updated_at: "2026-11-26T08:45:00.000Z",
  },
  {
    id: "ord-demo-102",
    order_number: "BLM-2611-102",
    buyer_name: "Clarissa Wijaya",
    buyer_whatsapp: "081377654321",
    recipient_name: "Alya Maharani, S.Kom",
    recipient_whatsapp: "085611223344",
    delivery_address:
      "Gedung Balairung UI, Kampus Baru Depok, Beji, Kota Depok 16424",
    delivery_notes: "Area pintu utama wisuda, hubungi penerima saat kurir tiba.",
    delivery_date: "2026-11-27",
    delivery_slot: "13:00-16:00",
    payment_method: "QRIS Statis",
    subtotal: 520000,
    delivery_fee: 0,
    total_amount: 520000,
    status: "Sedang Dirangkai",
    created_at: "2026-11-26T06:15:00.000Z",
    updated_at: "2026-11-26T10:20:00.000Z",
  },
  {
    id: "ord-demo-103",
    order_number: "BLM-2611-103",
    buyer_name: "Dimas Mahendra",
    buyer_whatsapp: "081199887766",
    recipient_name: "Sienna Putri",
    recipient_whatsapp: "081844556677",
    delivery_address:
      "Apartemen Senopati Suites Tower 2 Unit 14B, Kebayoran Baru, Jakarta Selatan",
    delivery_notes: null,
    delivery_date: "2026-11-26",
    delivery_slot: "16:00-19:00",
    payment_method: "Transfer Mandiri",
    subtotal: 410000,
    delivery_fee: 25000,
    total_amount: 435000,
    status: "Dalam Pengiriman",
    created_at: "2026-11-25T15:10:00.000Z",
    updated_at: "2026-11-26T14:05:00.000Z",
  },
];

const ORDER_ITEMS = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    order_id: "ord-demo-101",
    product_id: "prd-01",
    product_name: "Serenade Blush Peony",
    product_image:
      "https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&w=1000&q=80",
    category: "Romantic",
    size: "Medium",
    wrapping_color_name: "Sage Green",
    wrapping_color_hex: "#4A6B5D",
    greeting_card_message:
      "Selamat ulang tahun yang ke-26, Raka. Terima kasih selalu menjadi rumah paling hangat untukku.",
    unit_price: 485000,
    quantity: 1,
    line_total: 485000,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    order_id: "ord-demo-102",
    product_id: "prd-02",
    product_name: "Soleil Graduation Joy",
    product_image:
      "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1000&q=80",
    category: "Graduation",
    size: "Large",
    wrapping_color_name: "Kraft Brown",
    wrapping_color_hex: "#B8926A",
    greeting_card_message:
      "Happy Graduation, Alya! Bangga banget sama perjalanan kamu sampai titik ini. Terus bersinar!",
    unit_price: 520000,
    quantity: 1,
    line_total: 520000,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    order_id: "ord-demo-103",
    product_id: "prd-03",
    product_name: "Amara Eternal Rose",
    product_image:
      "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=80",
    category: "Anniversary",
    size: "Regular",
    wrapping_color_name: "Soft Pink",
    wrapping_color_hex: "#F2C6CC",
    greeting_card_message:
      "Happy 3rd Anniversary, Sienna. Semoga langkah kita selalu sejalan dalam suka maupun sederhana.",
    unit_price: 410000,
    quantity: 1,
    line_total: 410000,
  },
];

async function main() {
  if (!baseUrl || !anonKey) return;
  console.log(`Menghubungkan ke Supabase: ${baseUrl}`);

  const { error: prodErr } = await supabase
    .from("products")
    .upsert(PRODUCTS, { onConflict: "id" });

  if (prodErr) {
    console.error("Gagal migrasi tabel products:", prodErr.message);
    if (prodErr.code === "PGRST205" || prodErr.message.includes("Could not find the table")) {
      console.error(
        "\nTabel belum tersedia di Supabase. Jalankan isi file supabase/schema.sql terlebih dahulu di Supabase Dashboard -> SQL Editor, lalu jalankan ulang: npm run db:seed"
      );
    }
    process.exitCode = 1;
    return;
  }

  await supabase.from("bouquet_sizes").upsert(SIZES, { onConflict: "id" });
  await supabase
    .from("wrapping_colors")
    .upsert(WRAPPING_COLORS, { onConflict: "id" });

  const { error: ordErr } = await supabase
    .from("orders")
    .upsert(ORDERS, { onConflict: "id" });
  if (ordErr) {
    console.error("Gagal migrasi tabel orders:", ordErr.message);
    process.exitCode = 1;
    return;
  }

  const { error: itemErr } = await supabase
    .from("order_items")
    .upsert(ORDER_ITEMS, { onConflict: "id" });
  if (itemErr) {
    console.error("Gagal migrasi tabel order_items:", itemErr.message);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Migrasi selesai: ${PRODUCTS.length} produk, ${ORDERS.length} pesanan, ${ORDER_ITEMS.length} item pesanan berhasil masuk ke Supabase!`
  );
}

main();
