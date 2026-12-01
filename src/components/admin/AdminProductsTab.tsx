"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Flower2,
  Palette,
  Pencil,
  Plus,
  Ruler,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { SafeImage } from "@/components/SafeImage";
import { PRESET_FLORAL_IMAGES } from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";
import { formatRupiah, getEffectiveSizePriceAdd } from "@/lib/format";
import { BouquetCategory, Product, StockStatus } from "@/types/florist";
import { BouquetImageInput } from "./BouquetImageInput";
import { BouquetSizeCrudSelector } from "./BouquetSizeCrudSelector";
import {
  AdminBouquetSizesCrud,
  AdminWrappingColorsCrud,
} from "./AdminCustomizationCrud";

const CATEGORIES: BouquetCategory[] = [
  "Graduation",
  "Anniversary",
  "Wedding",
  "Romantic",
];

const STOCK_STATUSES: StockStatus[] = ["Tersedia", "Stok Terbatas", "Habis"];

type ProductSubTab = "catalog" | "sizes" | "wrapping";

function toggleSelection(list: string[], id: string): string[] {
  if (list.includes(id)) {
    return list.length > 1 ? list.filter((item) => item !== id) : list;
  }
  return [...list, id];
}

export function AdminProductsTab() {
  const {
    products,
    bouquetSizes,
    wrappingColors,
    addProduct,
    updateProduct,
    deleteProduct,
    showToast,
  } = useFlorist();

  const [subTab, setSubTab] = useState<ProductSubTab>("catalog");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Product Form State
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<BouquetCategory>("Romantic");
  const [newPrice, setNewPrice] = useState("350000");
  const [newStockStatus, setNewStockStatus] = useState<StockStatus>("Tersedia");
  const [newStockCount, setNewStockCount] = useState("10");
  const [newImageUrl, setNewImageUrl] = useState(PRESET_FLORAL_IMAGES[0].url);
  const [newDescription, setNewDescription] = useState("");
  const [newFloralNotes, setNewFloralNotes] = useState(
    "Pink Rose, Baby's Breath, Eucalyptus"
  );
  const [newSelectedSizeIds, setNewSelectedSizeIds] = useState<string[] | null>(
    null
  );
  const [newSizePriceOverrides, setNewSizePriceOverrides] = useState<
    Record<string, number>
  >({});
  const [newSelectedWrappingIds, setNewSelectedWrappingIds] = useState<
    string[] | null
  >(null);

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<BouquetCategory>("Romantic");
  const [editPrice, setEditPrice] = useState("");
  const [editStockCount, setEditStockCount] = useState("");
  const [editStockStatus, setEditStockStatus] =
    useState<StockStatus>("Tersedia");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editFloralNotes, setEditFloralNotes] = useState("");
  const [editSizeIds, setEditSizeIds] = useState<string[]>([]);
  const [editSizePriceOverrides, setEditSizePriceOverrides] = useState<
    Record<string, number>
  >({});
  const [editWrappingIds, setEditWrappingIds] = useState<string[]>([]);

  // Delete Confirm State
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const effectiveNewSizeIds = useMemo(() => {
    if (!newSelectedSizeIds) return bouquetSizes.map((s) => s.id);
    const valid = newSelectedSizeIds.filter((id) =>
      bouquetSizes.some((s) => s.id === id)
    );
    return valid.length > 0 ? valid : bouquetSizes.map((s) => s.id);
  }, [newSelectedSizeIds, bouquetSizes]);

  const effectiveNewWrappingIds = useMemo(
    () => newSelectedWrappingIds ?? wrappingColors.map((c) => c.id),
    [newSelectedWrappingIds, wrappingColors]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(newPrice);
    const numericStock = Number(newStockCount);

    if (!newName.trim()) {
      showToast("Nama buket wajib diisi.", "error");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      showToast("Masukkan harga produk yang valid.", "error");
      return;
    }
    if (!newImageUrl.trim()) {
      showToast("URL gambar produk wajib diisi.", "error");
      return;
    }

    const notesArray = newFloralNotes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    addProduct({
      name: newName,
      category: newCategory,
      basePrice: numericPrice,
      imageUrl: newImageUrl,
      stockStatus: newStockStatus,
      stockCount: Number.isFinite(numericStock) ? numericStock : 0,
      description: newDescription,
      floralNotes: notesArray,
      availableSizeIds: effectiveNewSizeIds,
      availableWrappingIds: effectiveNewWrappingIds,
      sizePriceOverrides: newSizePriceOverrides,
    });

    setNewName("");
    setNewPrice("350000");
    setNewStockStatus("Tersedia");
    setNewStockCount("10");
    setNewDescription("");
    setNewSelectedSizeIds(null);
    setNewSizePriceOverrides({});
    setNewSelectedWrappingIds(null);
    setShowAddForm(false);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setEditName(product.name);
    setEditCategory(product.category);
    setEditPrice(String(product.basePrice));
    setEditStockCount(String(product.stockCount));
    setEditStockStatus(product.stockStatus);
    setEditImageUrl(product.imageUrl);
    setEditDescription(product.description);
    setEditFloralNotes(product.floralNotes.join(", "));
    const validProductSizes = (product.availableSizeIds ?? []).filter((id) =>
      bouquetSizes.some((s) => s.id === id)
    );
    setEditSizeIds(
      validProductSizes.length > 0
        ? validProductSizes
        : bouquetSizes.map((s) => s.id)
    );
    setEditSizePriceOverrides(product.sizePriceOverrides ?? {});
    setEditWrappingIds(
      product.availableWrappingIds && product.availableWrappingIds.length > 0
        ? product.availableWrappingIds
        : wrappingColors.map((c) => c.id)
    );
    setConfirmDeleteId(null);
  };

  const handleSaveEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const numericPrice = Number(editPrice);
    const numericStock = Number(editStockCount);

    if (!editName.trim()) {
      showToast("Nama buket wajib diisi.", "error");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      showToast("Harga tidak valid.", "error");
      return;
    }
    if (!editImageUrl.trim()) {
      showToast("Foto atau URL gambar produk wajib diisi.", "error");
      return;
    }

    const notesArray = editFloralNotes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const validEditSizeIds = editSizeIds.filter((id) =>
      bouquetSizes.some((s) => s.id === id)
    );

    updateProduct(editingProduct.id, {
      name: editName.trim(),
      category: editCategory,
      basePrice: numericPrice,
      stockCount: Number.isFinite(numericStock) ? Math.max(0, numericStock) : 0,
      stockStatus: editStockStatus,
      imageUrl: editImageUrl.trim(),
      description: editDescription.trim(),
      floralNotes:
        notesArray.length > 0 ? notesArray : editingProduct.floralNotes,
      availableSizeIds:
        validEditSizeIds.length > 0
          ? validEditSizeIds
          : bouquetSizes.map((s) => s.id),
      availableWrappingIds: editWrappingIds,
      sizePriceOverrides: editSizePriceOverrides,
    });
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      {/* Sub-Tabs for Product Catalog, Bouquet Sizes CRUD, Wrapping Colors CRUD */}
      <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-[#E5DFD7] bg-white p-3 shadow-xs">
        <button
          type="button"
          onClick={() => setSubTab("catalog")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
            subTab === "catalog"
              ? "bg-[#4A6B5D] text-[#FAF9F6] shadow-xs"
              : "text-[#2C302E] hover:bg-[#F4E7E1]/65"
          }`}
        >
          <Flower2 className="h-4 w-4" />
          Katalog Buket ({products.length})
        </button>

        <button
          type="button"
          onClick={() => setSubTab("sizes")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
            subTab === "sizes"
              ? "bg-[#4A6B5D] text-[#FAF9F6] shadow-xs"
              : "text-[#2C302E] hover:bg-[#F4E7E1]/65"
          }`}
        >
          <Ruler className="h-4 w-4" />
          Ukuran Buket ({bouquetSizes.length})
        </button>

        <button
          type="button"
          onClick={() => setSubTab("wrapping")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
            subTab === "wrapping"
              ? "bg-[#4A6B5D] text-[#FAF9F6] shadow-xs"
              : "text-[#2C302E] hover:bg-[#F4E7E1]/65"
          }`}
        >
          <Palette className="h-4 w-4" />
          Warna Kertas Wrapping ({wrappingColors.length})
        </button>
      </div>

      {subTab === "sizes" ? (
        <AdminBouquetSizesCrud />
      ) : subTab === "wrapping" ? (
        <AdminWrappingColorsCrud />
      ) : (
        <>
          {/* Top Action Bar */}
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E5DFD7] bg-white p-5 shadow-xs sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama buket atau kategori..."
                className="w-full rounded-full border border-[#E5DFD7] bg-[#FAF9F6] py-2.5 pl-10 pr-8 text-xs text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#646B67] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] shadow-xs transition hover:bg-[#3B574B] cursor-pointer"
            >
              {showAddForm ? (
                <>
                  <X className="h-4 w-4" />
                  Tutup Form
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Tambah Produk Baru
                </>
              )}
            </button>
          </div>

          {/* Add Product Panel */}
          {showAddForm && (
            <form
              onSubmit={handleAddProduct}
              className="rounded-3xl border border-[#4A6B5D]/30 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-[#E5DFD7] pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#2C302E]">
                    Tambah Buket ke Katalog
                  </h2>
                  <p className="text-xs text-[#646B67]">
                    Atur detail produk beserta pilihan ukuran buket dan warna
                    kertas wrapping yang tersedia
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-5 lg:grid-cols-12">
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Nama Buket *
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Contoh: Celeste Pastel Rose"
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Kategori *
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) =>
                        setNewCategory(e.target.value as BouquetCategory)
                      }
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Harga Dasar (Rp) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                        Status Stok
                      </label>
                      <select
                        value={newStockStatus}
                        onChange={(e) =>
                          setNewStockStatus(e.target.value as StockStatus)
                        }
                        className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                      >
                        {STOCK_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                        Jumlah Stok
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={newStockCount}
                        onChange={(e) => setNewStockCount(e.target.value)}
                        className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <BouquetImageInput
                      value={newImageUrl}
                      onChange={setNewImageUrl}
                      showPresets
                    />
                  </div>

                  {/* Size Selection & Inline CRUD per Product */}
                  <div className="sm:col-span-2">
                    <BouquetSizeCrudSelector
                      selectedSizeIds={effectiveNewSizeIds}
                      onChangeSelectedSizeIds={setNewSelectedSizeIds}
                      sizePriceOverrides={newSizePriceOverrides}
                      onChangeSizePriceOverrides={setNewSizePriceOverrides}
                      variant="add"
                    />
                  </div>

                  {/* Wrapping Color Selection per Product */}
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-[#2C302E]">
                      Pilihan Warna Kertas Wrapping Tersedia
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {wrappingColors.map((color) => {
                        const active = effectiveNewWrappingIds.includes(
                          color.id
                        );
                        return (
                          <button
                            key={color.id}
                            type="button"
                            onClick={() =>
                              setNewSelectedWrappingIds(
                                toggleSelection(
                                  effectiveNewWrappingIds,
                                  color.id
                                )
                              )
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                              active
                                ? "border-[#4A6B5D] bg-[#E8EFEA] text-[#3B574B]"
                                : "border-[#E5DFD7] bg-[#FAF9F6] text-[#646B67]"
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/15"
                              style={{ backgroundColor: color.hex }}
                            />
                            {color.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Komposisi Bunga (pisahkan koma)
                    </label>
                    <input
                      type="text"
                      value={newFloralNotes}
                      onChange={(e) => setNewFloralNotes(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Deskripsi Singkat
                    </label>
                    <textarea
                      rows={2}
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Ceritakan karakter buket & momen yang cocok..."
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live Thumbnail Preview */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#E5DFD7] bg-[#FAF9F6] p-4 lg:col-span-4">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#4A6B5D]">
                      Pratinjau Kartu
                    </p>
                    <div className="aspect-[4/4.2] overflow-hidden rounded-2xl bg-[#F4E7E1]">
                      <SafeImage
                        src={newImageUrl}
                        alt={newName || "Pratinjau Buket"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-3 font-serif text-lg font-semibold text-[#2C302E]">
                      {newName || "Nama Buket Baru"}
                    </p>
                    <p className="text-xs font-bold text-[#4A6B5D]">
                      {formatRupiah(Number(newPrice) || 0)}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {bouquetSizes
                        .filter((s) => effectiveNewSizeIds.includes(s.id))
                        .map((s) => {
                          const add = getEffectiveSizePriceAdd(
                            s,
                            newSizePriceOverrides
                          );
                          return (
                            <span
                              key={s.id}
                              className="rounded-full border border-[#E5DFD7] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#2C302E]"
                            >
                              {s.label}{" "}
                              <span className="text-[#4A6B5D]">
                                {add === 0 ? "Dasar" : `+${formatRupiah(add)}`}
                              </span>
                            </span>
                          );
                        })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-4 w-full rounded-full bg-[#4A6B5D] px-5 py-3 text-sm font-semibold text-[#FAF9F6] transition hover:bg-[#3B574B] cursor-pointer"
                  >
                    Simpan ke Katalog
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Product Catalog Table */}
          <div className="overflow-hidden rounded-3xl border border-[#E5DFD7] bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-[#E5DFD7] bg-[#FAF9F6] text-xs font-semibold uppercase tracking-wider text-[#646B67]">
                  <tr>
                    <th className="px-5 py-4">Produk Buket</th>
                    <th className="px-4 py-4">Kategori</th>
                    <th className="px-4 py-4">Ukuran &amp; Wrapping</th>
                    <th className="px-4 py-4">Harga Dasar</th>
                    <th className="px-4 py-4">Status &amp; Stok</th>
                    <th className="px-5 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DFD7]">
                  {filteredProducts.map((product) => {
                    const isConfirmDelete = confirmDeleteId === product.id;

                    const activeSizes =
                      product.availableSizeIds &&
                      product.availableSizeIds.length > 0
                        ? bouquetSizes.filter((s) =>
                            product.availableSizeIds?.includes(s.id)
                          )
                        : bouquetSizes;

                    const activeColors =
                      product.availableWrappingIds &&
                      product.availableWrappingIds.length > 0
                        ? wrappingColors.filter((c) =>
                            product.availableWrappingIds?.includes(c.id)
                          )
                        : wrappingColors;

                    return (
                      <tr
                        key={product.id}
                        className="transition hover:bg-[#FAF9F6]/60"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F4E7E1]">
                              <SafeImage
                                src={product.imageUrl}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-serif text-lg font-semibold text-[#2C302E]">
                                {product.name}
                              </p>
                              <p className="line-clamp-1 max-w-xs text-xs text-[#646B67]">
                                {product.floralNotes.join(" • ")}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="rounded-full bg-[#F4E7E1] px-3 py-1 text-xs font-semibold text-[#2C302E]">
                            {product.category}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap gap-1">
                              {activeSizes.map((s) => {
                                const effectiveAdd = getEffectiveSizePriceAdd(
                                  s,
                                  product.sizePriceOverrides
                                );
                                return (
                                  <span
                                    key={s.id}
                                    className="rounded-md bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#4A6B5D] ring-1 ring-[#E5DFD7]"
                                  >
                                    {s.label}
                                    {effectiveAdd > 0
                                      ? ` +${formatRupiah(effectiveAdd)}`
                                      : ""}
                                  </span>
                                );
                              })}
                            </div>
                            <div className="flex flex-wrap items-center gap-1">
                              {activeColors.map((c) => (
                                <span
                                  key={c.id}
                                  title={c.name}
                                  className="h-3.5 w-3.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: c.hex }}
                                />
                              ))}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="font-semibold text-[#2C302E]">
                            {formatRupiah(product.basePrice)}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                product.stockStatus === "Tersedia"
                                  ? "bg-[#E8EFEA] text-[#3B574B]"
                                  : product.stockStatus === "Stok Terbatas"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-stone-200 text-stone-600"
                              }`}
                            >
                              {product.stockStatus}
                            </span>
                            <span className="text-xs text-[#646B67]">
                              ({product.stockCount} pcs)
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-right">
                          {isConfirmDelete ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(product.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                              >
                                Yakin Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-full border border-[#E5DFD7] bg-white px-3 py-1.5 text-xs font-semibold text-[#646B67] cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal(product)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#2C302E] transition hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                aria-label={`Hapus ${product.name}`}
                                className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Hapus
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Full Edit Product Modal */}
          {editingProduct && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-label={`Edit produk ${editingProduct.name}`}
            >
              <div
                onClick={() => setEditingProduct(null)}
                className="fixed inset-0 bg-[#2C302E]/50 backdrop-blur-[2px]"
              />
              <form
                onSubmit={handleSaveEditModal}
                className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E5DFD7] bg-[#FAF9F6] p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[#E5DFD7] pb-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4A6B5D]">
                      Edit Produk &amp; Kustomisasi
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-[#2C302E]">
                      {editingProduct.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    aria-label="Tutup modal edit"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DFD7] bg-white text-[#2C302E] hover:bg-[#F4E7E1] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Nama Buket *
                    </label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DFD7] bg-white px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Kategori
                    </label>
                    <select
                      value={editCategory}
                      onChange={(e) =>
                        setEditCategory(e.target.value as BouquetCategory)
                      }
                      className="w-full rounded-xl border border-[#E5DFD7] bg-white px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Harga Dasar (Rp) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DFD7] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                        Status Stok
                      </label>
                      <select
                        value={editStockStatus}
                        onChange={(e) =>
                          setEditStockStatus(e.target.value as StockStatus)
                        }
                        className="w-full rounded-xl border border-[#E5DFD7] bg-white px-3 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                      >
                        {STOCK_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                        Jumlah Stok
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={editStockCount}
                        onChange={(e) => setEditStockCount(e.target.value)}
                        className="w-full rounded-xl border border-[#E5DFD7] bg-white px-3 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <div className="grid items-start gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-8">
                        <BouquetImageInput
                          value={editImageUrl}
                          onChange={setEditImageUrl}
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <span className="mb-1.5 block text-xs font-semibold text-[#2C302E]">
                          Pratinjau Foto
                        </span>
                        <div className="aspect-square overflow-hidden rounded-2xl border border-[#E5DFD7] bg-[#F4E7E1]">
                          <SafeImage
                            src={editImageUrl}
                            alt={editName || "Pratinjau"}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Available Bouquet Sizes & Inline CRUD */}
                  <div className="sm:col-span-2">
                    <BouquetSizeCrudSelector
                      selectedSizeIds={editSizeIds}
                      onChangeSelectedSizeIds={setEditSizeIds}
                      sizePriceOverrides={editSizePriceOverrides}
                      onChangeSizePriceOverrides={setEditSizePriceOverrides}
                      variant="edit"
                    />
                  </div>

                  {/* Available Wrapping Colors */}
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-[#2C302E]">
                      Warna Kertas Wrapping untuk Produk Ini
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {wrappingColors.map((color) => {
                        const active = editWrappingIds.includes(color.id);
                        return (
                          <button
                            key={color.id}
                            type="button"
                            onClick={() =>
                              setEditWrappingIds((prev) =>
                                toggleSelection(prev, color.id)
                              )
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                              active
                                ? "border-[#4A6B5D] bg-[#E8EFEA] text-[#3B574B]"
                                : "border-[#E5DFD7] bg-white text-[#646B67]"
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: color.hex }}
                            />
                            {color.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Komposisi Bunga (pisahkan koma)
                    </label>
                    <input
                      type="text"
                      value={editFloralNotes}
                      onChange={(e) => setEditFloralNotes(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DFD7] bg-white px-3.5 py-2 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
                      Deskripsi
                    </label>
                    <textarea
                      rows={2}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DFD7] bg-white px-3.5 py-2 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2.5 border-t border-[#E5DFD7] pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="rounded-full border border-[#E5DFD7] bg-white px-5 py-2.5 text-xs font-semibold text-[#646B67] hover:bg-[#F4E7E1] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#4A6B5D] px-6 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#3B574B] cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
}
