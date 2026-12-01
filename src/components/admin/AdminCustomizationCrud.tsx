"use client";

import React, { useState } from "react";
import { Check, Palette, Pencil, Plus, Ruler, Trash2, X } from "lucide-react";
import { useFlorist } from "@/context/FloristContext";
import { formatRupiah, isDarkColorHex } from "@/lib/format";
import { SizeOption, WrappingColorOption } from "@/types/florist";

export function AdminBouquetSizesCrud() {
  const {
    bouquetSizes,
    addBouquetSize,
    updateBouquetSize,
    deleteBouquetSize,
    showToast,
  } = useFlorist();

  const [newLabel, setNewLabel] = useState("");
  const [newStemsNote, setNewStemsNote] = useState("");
  const [newPriceAdd, setNewPriceAdd] = useState("0");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editStemsNote, setEditStemsNote] = useState("");
  const [editPriceAdd, setEditPriceAdd] = useState("0");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) {
      showToast("Nama ukuran buket wajib diisi.", "error");
      return;
    }
    const price = Number(newPriceAdd);
    if (!Number.isFinite(price) || price < 0) {
      showToast("Tambahan harga harus 0 atau lebih.", "error");
      return;
    }
    addBouquetSize({
      label: newLabel,
      stemsNote: newStemsNote,
      priceAdd: price,
    });
    setNewLabel("");
    setNewStemsNote("");
    setNewPriceAdd("0");
  };

  const startEdit = (item: SizeOption) => {
    setEditingId(item.id);
    setEditLabel(item.label);
    setEditStemsNote(item.stemsNote);
    setEditPriceAdd(String(item.priceAdd));
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = (id: string) => {
    if (!editLabel.trim()) {
      showToast("Nama ukuran tidak boleh kosong.", "error");
      return;
    }
    const price = Number(editPriceAdd);
    if (!Number.isFinite(price) || price < 0) {
      showToast("Tambahan harga tidak valid.", "error");
      return;
    }
    updateBouquetSize(id, {
      label: editLabel,
      stemsNote: editStemsNote,
      priceAdd: price,
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      {/* Add New Size Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-3xl border border-[#E5DFD7] bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center gap-2.5 border-b border-[#E5DFD7] pb-3.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
            <Ruler className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
              Tambah Pilihan Ukuran Buket
            </h2>
            <p className="text-xs text-[#646B67]">
              Ukuran baru otomatis tersedia pada pilihan kustomisasi buket pembeli
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
              Nama Ukuran *
            </label>
            <input
              type="text"
              required
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Contoh: Extra Large"
              className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
              Keterangan Tangkai / Dimensi
            </label>
            <input
              type="text"
              value={newStemsNote}
              onChange={(e) => setNewStemsNote(e.target.value)}
              placeholder="Contoh: 30–35 tangkai luxury grand"
              className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
              Tambahan Harga (Rp)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={newPriceAdd}
              onChange={(e) => setNewPriceAdd(e.target.value)}
              className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#4A6B5D] px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#3B574B] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          </div>
        </div>
      </form>

      {/* Sizes List Table */}
      <div className="overflow-hidden rounded-3xl border border-[#E5DFD7] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#E5DFD7] bg-[#FAF9F6] text-xs font-semibold uppercase tracking-wider text-[#646B67]">
              <tr>
                <th className="px-5 py-4">Ukuran Buket</th>
                <th className="px-4 py-4">Keterangan Tangkai</th>
                <th className="px-4 py-4">Tambahan Harga</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD7]">
              {bouquetSizes.map((item) => {
                const isEditing = editingId === item.id;
                const isDeleting = confirmDeleteId === item.id;

                return (
                  <tr
                    key={item.id}
                    className="transition hover:bg-[#FAF9F6]/60"
                  >
                    <td className="px-5 py-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editLabel}
                          onChange={(e) => setEditLabel(e.target.value)}
                          aria-label="Edit nama ukuran"
                          className="w-full max-w-[160px] rounded-lg border border-[#4A6B5D] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#2C302E] focus:outline-none"
                        />
                      ) : (
                        <span className="font-serif text-lg font-semibold text-[#2C302E]">
                          {item.label}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editStemsNote}
                          onChange={(e) => setEditStemsNote(e.target.value)}
                          aria-label="Edit keterangan tangkai"
                          className="w-full rounded-lg border border-[#4A6B5D] bg-white px-2.5 py-1.5 text-xs text-[#2C302E] focus:outline-none"
                        />
                      ) : (
                        <span className="text-xs text-[#646B67]">
                          {item.stemsNote}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={editPriceAdd}
                          onChange={(e) => setEditPriceAdd(e.target.value)}
                          aria-label="Edit tambahan harga"
                          className="w-32 rounded-lg border border-[#4A6B5D] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#2C302E] focus:outline-none"
                        />
                      ) : (
                        <span className="inline-flex rounded-full bg-[#E8EFEA] px-3 py-1 text-xs font-semibold text-[#3B574B]">
                          {item.priceAdd === 0
                            ? "Harga Dasar (+Rp 0)"
                            : `+${formatRupiah(item.priceAdd)}`}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#4A6B5D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3B574B] cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-full border border-[#E5DFD7] bg-white px-3 py-1.5 text-xs font-semibold text-[#646B67] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : isDeleting ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              deleteBouquetSize(item.id);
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
                            onClick={() => startEdit(item)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#2C302E] transition hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(item.id);
                              setEditingId(null);
                            }}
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
    </div>
  );
}

export function AdminWrappingColorsCrud() {
  const {
    wrappingColors,
    addWrappingColor,
    updateWrappingColor,
    deleteWrappingColor,
    showToast,
  } = useFlorist();

  const [newName, setNewName] = useState("");
  const [newHex, setNewHex] = useState("#9BB1C4");
  const [newDescription, setNewDescription] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editHex, setEditHex] = useState("#4A6B5D");
  const [editDescription, setEditDescription] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      showToast("Nama warna kertas wrapping wajib diisi.", "error");
      return;
    }
    addWrappingColor({
      name: newName,
      hex: newHex,
      description: newDescription,
    });
    setNewName("");
    setNewHex("#9BB1C4");
    setNewDescription("");
  };

  const startEdit = (color: WrappingColorOption) => {
    setEditingId(color.id);
    setEditName(color.name);
    setEditHex(color.hex);
    setEditDescription(color.description);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) {
      showToast("Nama warna tidak boleh kosong.", "error");
      return;
    }
    updateWrappingColor(id, {
      name: editName,
      hex: editHex,
      description: editDescription,
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      {/* Add Wrapping Color Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-3xl border border-[#E5DFD7] bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center gap-2.5 border-b border-[#E5DFD7] pb-3.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
            <Palette className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
              Tambah Warna Kertas Wrapping
            </h2>
            <p className="text-xs text-[#646B67]">
              Tambahkan palet warna kertas baru untuk pilihan kustomisasi pembeli
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
              Nama Warna *
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Contoh: Dusty Blue"
              className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
              Warna &amp; Kode Hex *
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-2.5 py-1.5">
              <input
                type="color"
                value={newHex}
                onChange={(e) => setNewHex(e.target.value)}
                aria-label="Pilih warna wrapping"
                className="h-7 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0"
              />
              <input
                type="text"
                value={newHex}
                onChange={(e) => setNewHex(e.target.value)}
                aria-label="Kode hex warna"
                className="w-full bg-transparent font-mono text-xs font-semibold uppercase text-[#2C302E] focus:outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-[#2C302E]">
              Deskripsi Nuansa
            </label>
            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Contoh: Biru pastel sejuk dengan pita satin putih"
              className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#4A6B5D] px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#3B574B] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          </div>
        </div>
      </form>

      {/* Wrapping Colors Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {wrappingColors.map((color) => {
          const isEditing = editingId === color.id;
          const isDeleting = confirmDeleteId === color.id;
          const isDark = isDarkColorHex(isEditing ? editHex : color.hex);

          return (
            <article
              key={color.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E5DFD7] bg-white p-5 shadow-xs"
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#4A6B5D]">
                      Edit Warna Wrapping
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Batal edit warna"
                      className="rounded-full p-1 text-[#646B67] hover:bg-[#F4E7E1] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#646B67]">
                      Nama Warna
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-xl border border-[#4A6B5D] bg-[#FAF9F6] px-3 py-2 text-sm font-semibold text-[#2C302E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#646B67]">
                      Warna Hex
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-[#4A6B5D] bg-[#FAF9F6] px-2.5 py-1.5">
                      <input
                        type="color"
                        value={editHex}
                        onChange={(e) => setEditHex(e.target.value)}
                        className="h-7 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0"
                      />
                      <input
                        type="text"
                        value={editHex}
                        onChange={(e) => setEditHex(e.target.value)}
                        className="w-full bg-transparent font-mono text-xs font-semibold uppercase text-[#2C302E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#646B67]">
                      Deskripsi
                    </label>
                    <textarea
                      rows={2}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#2C302E] focus:border-[#4A6B5D] focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(color.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#4A6B5D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#3B574B] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-[#E5DFD7] px-3 py-2 text-xs font-semibold text-[#646B67] cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start gap-3.5">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 shadow-xs"
                      style={{
                        backgroundColor: color.hex,
                        borderColor: color.borderHex,
                      }}
                    >
                      <Check
                        className={`h-4 w-4 ${
                          isDark ? "text-white" : "text-[#2C302E]"
                        }`}
                      />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl font-semibold text-[#2C302E]">
                        {color.name}
                      </h3>
                      <p className="font-mono text-[11px] uppercase text-[#4A6B5D]">
                        {color.hex}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#646B67]">
                        {color.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#E5DFD7] pt-3">
                    {isDeleting ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            deleteWrappingColor(color.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          Yakin Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full border border-[#E5DFD7] px-3 py-1.5 text-xs font-semibold text-[#646B67] cursor-pointer"
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(color)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#2C302E] transition hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(color.id);
                            setEditingId(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
