"use client";

import React, { useState } from "react";
import { Check, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { useFlorist } from "@/context/FloristContext";
import { formatRupiah, getEffectiveSizePriceAdd } from "@/lib/format";
import { SizeOption } from "@/types/florist";

interface BouquetSizeCrudSelectorProps {
  selectedSizeIds: string[];
  onChangeSelectedSizeIds: (nextIds: string[]) => void;
  sizePriceOverrides: Record<string, number>;
  onChangeSizePriceOverrides: (nextOverrides: Record<string, number>) => void;
  variant?: "add" | "edit";
}

export function BouquetSizeCrudSelector({
  selectedSizeIds,
  onChangeSelectedSizeIds,
  sizePriceOverrides,
  onChangeSizePriceOverrides,
  variant = "add",
}: BouquetSizeCrudSelectorProps) {
  const {
    bouquetSizes,
    addBouquetSize,
    updateBouquetSize,
    deleteBouquetSize,
    showToast,
  } = useFlorist();

  // Inline Create Size state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newStemsNote, setNewStemsNote] = useState("");
  const [newPriceAdd, setNewPriceAdd] = useState("0");

  // Inline Edit Size state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editStemsNote, setEditStemsNote] = useState("");
  const [editDefaultPrice, setEditDefaultPrice] = useState("0");
  const [editProductPrice, setEditProductPrice] = useState("");

  // Inline Delete Confirm state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const surfaceClass = variant === "add" ? "bg-[#FAF9F6]" : "bg-white";

  const handleToggleSize = (sizeId: string) => {
    if (selectedSizeIds.includes(sizeId)) {
      if (selectedSizeIds.length <= 1) {
        showToast("Minimal harus memilih 1 ukuran untuk produk ini.", "error");
        return;
      }
      onChangeSelectedSizeIds(selectedSizeIds.filter((id) => id !== sizeId));
      return;
    }
    onChangeSelectedSizeIds([...selectedSizeIds, sizeId]);
  };

  const handleCreateSize = () => {
    if (!newLabel.trim()) {
      showToast("Nama ukuran buket wajib diisi.", "error");
      return;
    }
    const price = Number(newPriceAdd);
    if (!Number.isFinite(price) || price < 0) {
      showToast("Tambahan harga harus 0 atau lebih.", "error");
      return;
    }

    const created = addBouquetSize({
      label: newLabel,
      stemsNote: newStemsNote,
      priceAdd: price,
    });

    if (!selectedSizeIds.includes(created.id)) {
      onChangeSelectedSizeIds([...selectedSizeIds, created.id]);
    }

    setNewLabel("");
    setNewStemsNote("");
    setNewPriceAdd("0");
    setShowAddForm(false);
  };

  const startEditSize = (size: SizeOption) => {
    setEditingId(size.id);
    setEditLabel(size.label);
    setEditStemsNote(size.stemsNote);
    setEditDefaultPrice(String(size.priceAdd));
    const override = sizePriceOverrides[size.id];
    setEditProductPrice(override !== undefined ? String(override) : "");
    setConfirmDeleteId(null);
    setShowAddForm(false);
  };

  const handleSaveEditSize = (size: SizeOption) => {
    if (!editLabel.trim()) {
      showToast("Nama ukuran tidak boleh kosong.", "error");
      return;
    }

    const defaultPrice = Number(editDefaultPrice);
    if (!Number.isFinite(defaultPrice) || defaultPrice < 0) {
      showToast("Harga tambahan default tidak valid.", "error");
      return;
    }

    const trimmedCustom = editProductPrice.trim();
    let nextCustomPrice: number | null = null;
    if (trimmedCustom !== "") {
      const parsedCustom = Number(trimmedCustom);
      if (!Number.isFinite(parsedCustom) || parsedCustom < 0) {
        showToast("Harga khusus produk harus 0 atau lebih.", "error");
        return;
      }
      nextCustomPrice = Math.round(parsedCustom);
    }

    updateBouquetSize(size.id, {
      label: editLabel,
      stemsNote: editStemsNote,
      priceAdd: defaultPrice,
    });

    const nextOverrides = { ...sizePriceOverrides };
    if (nextCustomPrice !== null) {
      nextOverrides[size.id] = nextCustomPrice;
    } else {
      delete nextOverrides[size.id];
    }
    onChangeSizePriceOverrides(nextOverrides);
    setEditingId(null);
  };

  const handleConfirmDeleteSize = (sizeId: string) => {
    if (bouquetSizes.length <= 1) {
      deleteBouquetSize(sizeId);
      setConfirmDeleteId(null);
      return;
    }

    const remainingIds = selectedSizeIds.filter((id) => id !== sizeId);
    if (remainingIds.length === 0) {
      const fallback = bouquetSizes.find((s) => s.id !== sizeId);
      if (fallback) {
        onChangeSelectedSizeIds([fallback.id]);
      }
    } else {
      onChangeSelectedSizeIds(remainingIds);
    }

    if (sizePriceOverrides[sizeId] !== undefined) {
      const nextOverrides = { ...sizePriceOverrides };
      delete nextOverrides[sizeId];
      onChangeSizePriceOverrides(nextOverrides);
    }

    deleteBouquetSize(sizeId);
    setConfirmDeleteId(null);
  };

  const handleEnterKey = (
    e: React.KeyboardEvent<HTMLInputElement>,
    action: () => void
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#2C302E]">
            Pilihan Ukuran Buket &amp; Harga Tambahan
          </label>
          <p className="text-[11px] text-[#646B67]">
            Klik ukuran untuk mengaktifkan pada produk, atau tambah/edit/hapus
            ukuran beserta tambahan harganya.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setEditingId(null);
            setConfirmDeleteId(null);
          }}
          className="inline-flex items-center gap-1 rounded-full border border-[#4A6B5D]/35 bg-[#E8EFEA] px-3 py-1.5 text-xs font-semibold text-[#3B574B] transition hover:bg-[#4A6B5D] hover:text-[#FAF9F6] cursor-pointer"
        >
          {showAddForm ? (
            <>
              <X className="h-3.5 w-3.5" />
              Tutup
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              Tambah Ukuran
            </>
          )}
        </button>
      </div>

      {/* Inline Create Size Panel (div-based to avoid nested forms) */}
      {showAddForm && (
        <div
          className={`rounded-2xl border border-[#4A6B5D]/35 ${surfaceClass} p-3.5 shadow-xs`}
        >
          <p className="mb-2.5 text-xs font-semibold text-[#4A6B5D]">
            Tambah Ukuran Buket Baru
          </p>
          <div className="grid gap-2.5 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label className="mb-1 block text-[11px] font-semibold text-[#2C302E]">
                Nama Ukuran *
              </label>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onKeyDown={(e) => handleEnterKey(e, handleCreateSize)}
                placeholder="Contoh: Extra Large"
                className="w-full rounded-lg border border-[#E5DFD7] bg-white px-3 py-1.5 text-xs text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <label className="mb-1 block text-[11px] font-semibold text-[#2C302E]">
                Keterangan Tangkai
              </label>
              <input
                type="text"
                value={newStemsNote}
                onChange={(e) => setNewStemsNote(e.target.value)}
                onKeyDown={(e) => handleEnterKey(e, handleCreateSize)}
                placeholder="Contoh: 30–35 tangkai luxury"
                className="w-full rounded-lg border border-[#E5DFD7] bg-white px-3 py-1.5 text-xs text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-[11px] font-semibold text-[#2C302E]">
                Tambahan Harga (Rp)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={newPriceAdd}
                onChange={(e) => setNewPriceAdd(e.target.value)}
                onKeyDown={(e) => handleEnterKey(e, handleCreateSize)}
                className="w-full rounded-lg border border-[#E5DFD7] bg-white px-3 py-1.5 text-xs font-semibold text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-full border border-[#E5DFD7] bg-white px-3 py-1 text-xs font-semibold text-[#646B67] hover:bg-[#F4E7E1] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleCreateSize}
              className="inline-flex items-center gap-1 rounded-full bg-[#4A6B5D] px-3.5 py-1 text-xs font-semibold text-[#FAF9F6] hover:bg-[#3B574B] cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              Simpan Ukuran
            </button>
          </div>
        </div>
      )}

      {/* Interactive Size Cards with Inline Price & CRUD */}
      <div className="space-y-2">
        {bouquetSizes.map((size) => {
          const isActive = selectedSizeIds.includes(size.id);
          const isEditing = editingId === size.id;
          const isDeleting = confirmDeleteId === size.id;
          const hasOverride = sizePriceOverrides[size.id] !== undefined;
          const effectivePrice = getEffectiveSizePriceAdd(
            size,
            sizePriceOverrides
          );

          if (isEditing) {
            return (
              <div
                key={size.id}
                className={`rounded-2xl border border-[#4A6B5D] ${surfaceClass} p-3.5 shadow-xs`}
              >
                <div className="grid gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold text-[#2C302E]">
                      Nama Ukuran *
                    </label>
                    <input
                      type="text"
                      value={editLabel}
                      onChange={(e) => setEditLabel(e.target.value)}
                      onKeyDown={(e) =>
                        handleEnterKey(e, () => handleSaveEditSize(size))
                      }
                      aria-label={`Edit nama ukuran ${size.label}`}
                      className="w-full rounded-lg border border-[#E5DFD7] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold text-[#2C302E]">
                      Keterangan Tangkai
                    </label>
                    <input
                      type="text"
                      value={editStemsNote}
                      onChange={(e) => setEditStemsNote(e.target.value)}
                      onKeyDown={(e) =>
                        handleEnterKey(e, () => handleSaveEditSize(size))
                      }
                      aria-label={`Edit keterangan tangkai ${size.label}`}
                      className="w-full rounded-lg border border-[#E5DFD7] bg-white px-2.5 py-1.5 text-xs text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold text-[#2C302E]">
                      Harga Tambahan Default (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={editDefaultPrice}
                      onChange={(e) => setEditDefaultPrice(e.target.value)}
                      onKeyDown={(e) =>
                        handleEnterKey(e, () => handleSaveEditSize(size))
                      }
                      aria-label={`Edit tambahan harga default ${size.label}`}
                      className="w-full rounded-lg border border-[#E5DFD7] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <div className="mb-1 flex items-center justify-between gap-1">
                      <label className="block text-[11px] font-semibold text-[#4A6B5D]">
                        Khusus Produk Ini (Rp)
                      </label>
                      {editProductPrice.trim() !== "" && (
                        <button
                          type="button"
                          onClick={() => setEditProductPrice("")}
                          title="Kembali ke harga default"
                          className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#646B67] hover:text-[#4A6B5D] cursor-pointer"
                        >
                          <RotateCcw className="h-2.5 w-2.5" />
                          Default
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={editProductPrice}
                      onChange={(e) => setEditProductPrice(e.target.value)}
                      onKeyDown={(e) =>
                        handleEnterKey(e, () => handleSaveEditSize(size))
                      }
                      placeholder={`Ikuti (${Number(editDefaultPrice) || 0})`}
                      aria-label={`Harga khusus produk ${size.label}`}
                      className="w-full rounded-lg border border-[#4A6B5D]/40 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2C302E] placeholder:font-normal placeholder:text-[#646B67]/65 focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#646B67]">
                    Kosongkan kolom &ldquo;Khusus Produk Ini&rdquo; untuk
                    mengikuti harga tambahan default.
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-[#E5DFD7] bg-white px-3 py-1 text-xs font-semibold text-[#646B67] hover:bg-[#F4E7E1] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveEditSize(size)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#4A6B5D] px-3 py-1 text-xs font-semibold text-[#FAF9F6] hover:bg-[#3B574B] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Simpan
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={size.id}
              className={`flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border px-3 py-2.5 transition ${
                isActive
                  ? "border-[#4A6B5D]/50 bg-[#E8EFEA]/55"
                  : `border-[#E5DFD7] ${surfaceClass}`
              }`}
            >
              {/* Toggle Active + Label + Stems Note */}
              <button
                type="button"
                onClick={() => handleToggleSize(size.id)}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    isActive
                      ? "border-[#4A6B5D] bg-[#4A6B5D] text-white"
                      : "border-[#E5DFD7] bg-white text-transparent"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#2C302E]">
                      {size.label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isActive
                          ? "bg-white text-[#3B574B] ring-1 ring-[#4A6B5D]/20"
                          : "bg-[#FAF9F6] text-[#646B67] ring-1 ring-[#E5DFD7]"
                      }`}
                    >
                      {effectivePrice === 0
                        ? "Harga Dasar (+Rp 0)"
                        : `+${formatRupiah(effectivePrice)}`}
                    </span>
                    {hasOverride && (
                      <span className="rounded-full bg-[#F4E7E1] px-2 py-0.5 text-[10px] font-semibold text-[#2C302E]">
                        Khusus produk
                      </span>
                    )}
                  </div>
                  {size.stemsNote && (
                    <p className="truncate text-[11px] text-[#646B67]">
                      {size.stemsNote}
                    </p>
                  )}
                </div>
              </button>

              {/* Inline CRUD Actions */}
              <div className="flex shrink-0 items-center gap-1.5">
                {isDeleting ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleConfirmDeleteSize(size.id)}
                      className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer"
                    >
                      Yakin Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-full border border-[#E5DFD7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#646B67] cursor-pointer"
                    >
                      Batal
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => startEditSize(size)}
                      aria-label={`Edit ukuran ${size.label}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2C302E] transition hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(size.id);
                        setEditingId(null);
                      }}
                      aria-label={`Hapus ukuran ${size.label}`}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Hapus
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
