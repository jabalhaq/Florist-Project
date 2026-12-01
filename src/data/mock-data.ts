import {
  BouquetCategory,
  DeliverySlotOption,
  Order,
  OrderStatus,
  Product,
  SizeOption,
  WrappingColorOption,
} from "@/types/florist";

export const STORE_NAME = "Bloom & Co.";
export const STORE_TAGLINE = "Atelier Florist & Botanical Gifts";
export const STORE_WHATSAPP_NUMBER = "6281234567890";
export const STANDARD_DELIVERY_FEE = 25000;
export const FREE_DELIVERY_THRESHOLD = 500000;

export const HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=85";

export const PRODUCT_CATEGORIES: Array<"Semua" | BouquetCategory> = [
  "Semua",
  "Graduation",
  "Anniversary",
  "Wedding",
  "Romantic",
];

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "Menunggu Konfirmasi",
  "Sedang Dirangkai",
  "Dalam Pengiriman",
  "Selesai",
];

export const BOUQUET_SIZES: SizeOption[] = [
  {
    id: "size-regular",
    size: "Regular",
    label: "Regular",
    stemsNote: "7–9 tangkai pilihan",
    priceAdd: 0,
    sortOrder: 1,
  },
  {
    id: "size-medium",
    size: "Medium",
    label: "Medium",
    stemsNote: "12–15 tangkai + foliage penuh",
    priceAdd: 120000,
    sortOrder: 2,
  },
  {
    id: "size-large",
    size: "Large",
    label: "Large",
    stemsNote: "20–24 tangkai signature grand",
    priceAdd: 245000,
    sortOrder: 3,
  },
];

export const WRAPPING_COLORS: WrappingColorOption[] = [
  {
    id: "soft-pink",
    name: "Soft Pink",
    hex: "#F2C6CC",
    borderHex: "#DCA7AF",
    description: "Nuansa lembut romantis dengan pita satin blush.",
    sortOrder: 1,
  },
  {
    id: "sage-green",
    name: "Sage Green",
    hex: "#4A6B5D",
    borderHex: "#385247",
    description: "Kesan natural botanical khas atelier Bloom & Co.",
    sortOrder: 2,
  },
  {
    id: "kraft-brown",
    name: "Kraft Brown",
    hex: "#B8926A",
    borderHex: "#97734D",
    description: "Tekstur kertas kraft organik hangat dan estetik.",
    sortOrder: 3,
  },
  {
    id: "cream-white",
    name: "Cream White",
    hex: "#F5EFE6",
    borderHex: "#D8CEC0",
    description: "Bersih, klasik, dan elegan untuk momen sakral.",
    sortOrder: 4,
  },
  {
    id: "midnight-black",
    name: "Midnight Black",
    hex: "#232725",
    borderHex: "#111312",
    description: "Kontras modern mewah dengan sentuhan editorial.",
    sortOrder: 5,
  },
];

export const DELIVERY_SLOTS: DeliverySlotOption[] = [
  {
    slot: "09:00-12:00",
    label: "Pagi",
    timeRange: "09:00 - 12:00",
  },
  {
    slot: "13:00-16:00",
    label: "Siang",
    timeRange: "13:00 - 16:00",
  },
  {
    slot: "16:00-19:00",
    label: "Sore",
    timeRange: "16:00 - 19:00",
  },
];

export const BANK_ACCOUNTS = [
  {
    method: "Transfer BCA" as const,
    bankName: "Bank Central Asia (BCA)",
    accountNumber: "5271 8890 123",
    accountHolder: "PT Bloom & Co Florist",
  },
  {
    method: "Transfer Mandiri" as const,
    bankName: "Bank Mandiri",
    accountNumber: "1370 0991 2245 1",
    accountHolder: "PT Bloom & Co Florist",
  },
];

export const QRIS_MERCHANT_INFO = {
  merchantName: "BLOOM & CO ATELIER FLORIST",
  nmid: "ID1026048921740",
  city: "JAKARTA SELATAN",
};

export const PRESET_FLORAL_IMAGES = [
  {
    label: "Mawar Blush & Pastel",
    url: "https://images.unsplash.com/photo-1523693916903-027d144a2b7d?auto=format&fit=crop&w=1000&q=80",
  },
  {
    label: "Peony Soft Pink",
    url: "https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&w=1000&q=80",
  },
  {
    label: "Matahari Wisuda",
    url: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1000&q=80",
  },
  {
    label: "Mawar Putih Bridal",
    url: "https://images.unsplash.com/photo-1711002959733-aabb577c8d01?auto=format&fit=crop&w=1000&q=80",
  },
  {
    label: "Tulip Musim Semi",
    url: "https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=1000&q=80",
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prd-01",
    slug: "serenade-blush-peony",
    name: "Serenade Blush Peony",
    category: "Romantic",
    basePrice: 365000,
    imageUrl:
      "https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&w=1000&q=80",
    stockStatus: "Tersedia",
    stockCount: 14,
    description:
      "Rangkaian romantis perpaduan peony merah muda lembut, mawar taman krem, dan daun eucalyptus segar yang menghadirkan keharuman menenangkan.",
    floralNotes: ["Pink Peony", "Cream Garden Rose", "Silver Dollar Eucalyptus"],
    featured: true,
    createdAt: "2026-11-10T08:00:00.000Z",
    updatedAt: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-02",
    slug: "soleil-graduation-sunflower",
    name: "Soleil Graduation Joy",
    category: "Graduation",
    basePrice: 275000,
    imageUrl:
      "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1000&q=80",
    stockStatus: "Tersedia",
    stockCount: 18,
    description:
      "Bunga matahari cerah melambangkan langkah awal yang penuh harapan, dipadukan dengan chamomile dan statice putih untuk perayaan kelulusan istimewa.",
    floralNotes: ["Sunflower", "Chamomile", "White Statice", "Ruscus"],
    featured: true,
    createdAt: "2026-11-11T08:00:00.000Z",
    updatedAt: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-03",
    slug: "amara-eternal-anniversary",
    name: "Amara Eternal Rose",
    category: "Anniversary",
    basePrice: 410000,
    imageUrl:
      "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=80",
    stockStatus: "Tersedia",
    stockCount: 9,
    description:
      "Buket klasik mawar impor pilihan dengan gradasi blush hingga rosewood, dirangkai dalam gaya hand-tied yang anggun untuk merayakan hari jadi.",
    floralNotes: ["Ecuador Rose", "Spray Rose", "Baby's Breath", "Olive Leaf"],
    featured: true,
    createdAt: "2026-11-12T08:00:00.000Z",
    updatedAt: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-04",
    slug: "ivory-atelier-bridal",
    name: "Ivory Atelier Bridal",
    category: "Wedding",
    basePrice: 540000,
    imageUrl:
      "https://images.unsplash.com/photo-1711002959733-aabb577c8d01?auto=format&fit=crop&w=1000&q=80",
    stockStatus: "Stok Terbatas",
    stockCount: 4,
    description:
      "Komposisi mawar putih O'Hara yang harum, lisianthus gading, dan dedaunan sage lembut. Dirancang khusus untuk momen akad maupun resepsi.",
    floralNotes: ["White O'Hara Rose", "Ivory Lisianthus", "Waxflower", "Eucalyptus"],
    featured: true,
    createdAt: "2026-11-13T08:00:00.000Z",
    updatedAt: "2026-11-25T10:00:00.000Z",
  },
  {
    id: "prd-05",
    slug: "spring-tulip-whisper",
    name: "Spring Tulip Whisper",
    category: "Romantic",
    basePrice: 385000,
    imageUrl:
      "https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=1000&q=80",
    stockStatus: "Tersedia",
    stockCount: 11,
    description:
      "Tulip Belanda segar dalam palet pastel hangat dengan sentuhan minimalis modern. Pilihan sempurna untuk ungkapan kasih yang tulus dan manis.",
    floralNotes: ["Dutch Tulip", "Sweet Pea", "Seeded Eucalyptus"],
    createdAt: "2026-11-14T08:00:00.000Z",
    updatedAt: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-06",
    slug: "meadow-laureate-bouquet",
    name: "Meadow Laureate Mix",
    category: "Graduation",
    basePrice: 255000,
    imageUrl:
      "https://images.unsplash.com/photo-1764380745112-607d80af5d74?auto=format&fit=crop&w=1000&q=80",
    stockStatus: "Tersedia",
    stockCount: 16,
    description:
      "Perpaduan bunga musiman warna pastel ceria dengan sentuhan daisy dan carnation yang tahan segar sepanjang acara foto wisuda.",
    floralNotes: ["Pastel Carnation", "Daisy", "Solidago", "Parvifolia"],
    createdAt: "2026-11-15T08:00:00.000Z",
    updatedAt: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-07",
    slug: "velvet-blush-milestone",
    name: "Velvet Blush Milestone",
    category: "Anniversary",
    basePrice: 345000,
    imageUrl:
      "https://images.unsplash.com/photo-1523693916903-027d144a2b7d?auto=format&fit=crop&w=1000&q=80",
    stockStatus: "Tersedia",
    stockCount: 10,
    description:
      "Buket lembut penuh tekstur dengan mawar pink pastel, ranunculus, dan filler bunga liar yang merayakan setiap tahun kebersamaan.",
    floralNotes: ["Blush Rose", "Ranunculus", "Astilbe", "Dusty Miller"],
    createdAt: "2026-11-16T08:00:00.000Z",
    updatedAt: "2026-11-24T09:30:00.000Z",
  },
  {
    id: "prd-08",
    slug: "alba-botanical-vow",
    name: "Alba Botanical Vow",
    category: "Wedding",
    basePrice: 495000,
    imageUrl:
      "https://images.unsplash.com/photo-1552284696-91da120af7da?auto=format&fit=crop&w=1000&q=80",
    stockStatus: "Habis",
    stockCount: 0,
    description:
      "Rangkaian pengantin bernuansa putih murni dan hijau sage organik dengan finishing pita sutra panjang yang menjuntai anggun.",
    floralNotes: ["White Rose", "Anemone", "Italian Ruscus"],
    createdAt: "2026-11-17T08:00:00.000Z",
    updatedAt: "2026-11-25T16:00:00.000Z",
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-demo-101",
    orderNumber: "BLM-2611-101",
    buyerName: "Nadia Kusuma",
    buyerWhatsapp: "081288901122",
    recipientName: "Raka Pratama",
    recipientWhatsapp: "081288901122",
    deliveryAddress:
      "Jl. Kemang Raya No. 48, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
    deliveryNotes: "Titipkan ke resepsionis lobby selatan bila belum diangkat.",
    deliveryDate: "2026-11-27",
    deliverySlot: "09:00-12:00",
    paymentMethod: "Transfer BCA",
    items: [
      {
        productId: "prd-01",
        productName: "Serenade Blush Peony",
        productImage:
          "https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&w=1000&q=80",
        category: "Romantic",
        size: "Medium",
        wrappingColorName: "Sage Green",
        wrappingColorHex: "#4A6B5D",
        greetingCardMessage:
          "Selamat ulang tahun yang ke-26, Raka. Terima kasih selalu menjadi rumah paling hangat untukku.",
        unitPrice: 485000,
        quantity: 1,
        lineTotal: 485000,
      },
    ],
    subtotal: 485000,
    deliveryFee: 25000,
    totalAmount: 510000,
    status: "Menunggu Konfirmasi",
    createdAt: "2026-11-26T08:45:00.000Z",
    updatedAt: "2026-11-26T08:45:00.000Z",
  },
  {
    id: "ord-demo-102",
    orderNumber: "BLM-2611-102",
    buyerName: "Clarissa Wijaya",
    buyerWhatsapp: "081377654321",
    recipientName: "Alya Maharani, S.Kom",
    recipientWhatsapp: "085611223344",
    deliveryAddress:
      "Gedung Balairung UI, Kampus Baru Depok, Beji, Kota Depok 16424",
    deliveryNotes: "Area pintu utama wisuda, hubungi penerima saat kurir tiba.",
    deliveryDate: "2026-11-27",
    deliverySlot: "13:00-16:00",
    paymentMethod: "QRIS Statis",
    items: [
      {
        productId: "prd-02",
        productName: "Soleil Graduation Joy",
        productImage:
          "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1000&q=80",
        category: "Graduation",
        size: "Large",
        wrappingColorName: "Kraft Brown",
        wrappingColorHex: "#B8926A",
        greetingCardMessage:
          "Happy Graduation, Alya! Bangga banget sama perjalanan kamu sampai titik ini. Terus bersinar!",
        unitPrice: 520000,
        quantity: 1,
        lineTotal: 520000,
      },
    ],
    subtotal: 520000,
    deliveryFee: 0,
    totalAmount: 520000,
    status: "Sedang Dirangkai",
    createdAt: "2026-11-26T06:15:00.000Z",
    updatedAt: "2026-11-26T10:20:00.000Z",
  },
  {
    id: "ord-demo-103",
    orderNumber: "BLM-2611-103",
    buyerName: "Dimas Mahendra",
    buyerWhatsapp: "081199887766",
    recipientName: "Sienna Putri",
    recipientWhatsapp: "081844556677",
    deliveryAddress:
      "Apartemen Senopati Suites Tower 2 Unit 14B, Kebayoran Baru, Jakarta Selatan",
    deliveryDate: "2026-11-26",
    deliverySlot: "16:00-19:00",
    paymentMethod: "Transfer Mandiri",
    items: [
      {
        productId: "prd-03",
        productName: "Amara Eternal Rose",
        productImage:
          "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=80",
        category: "Anniversary",
        size: "Regular",
        wrappingColorName: "Soft Pink",
        wrappingColorHex: "#F2C6CC",
        greetingCardMessage:
          "Happy 3rd Anniversary, Sienna. Semoga langkah kita selalu sejalan dalam suka maupun sederhana.",
        unitPrice: 410000,
        quantity: 1,
        lineTotal: 410000,
      },
    ],
    subtotal: 410000,
    deliveryFee: 25000,
    totalAmount: 435000,
    status: "Dalam Pengiriman",
    createdAt: "2026-11-25T15:10:00.000Z",
    updatedAt: "2026-11-26T14:05:00.000Z",
  },
];
