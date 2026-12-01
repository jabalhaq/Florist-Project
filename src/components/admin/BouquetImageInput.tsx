"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Upload } from "lucide-react";
import { PRESET_FLORAL_IMAGES } from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";
import { floristDb } from "@/lib/florist-db";

interface BouquetImageInputProps {
  value: string;
  onChange: (nextUrl: string) => void;
  showPresets?: boolean;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function BouquetImageInput({
  value,
  onChange,
  showPresets = false,
}: BouquetImageInputProps) {
  const { showToast } = useFlorist();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Mohon pilih file gambar (JPG, PNG, atau WebP).", "error");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      showToast("Ukuran file maksimal 5MB.", "error");
      return;
    }

    setIsUploading(true);
    setUploadNote(null);
    try {
      const result = await floristDb.uploadProductImage(file);
      onChange(result.url);
      if (result.storageType === "supabase") {
        setUploadNote(`Terunggah ke Supabase Storage (${file.name})`);
        showToast("Foto buket berhasil diunggah ke Supabase Storage!");
      } else {
        setUploadNote(`Foto siap dipakai (${file.name})`);
        showToast("Foto buket berhasil dimuat dan dikompres!");
      }
    } catch {
      showToast("Gagal memproses foto yang diunggah.", "error");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const displayUrlInput = value.startsWith("data:image/")
    ? ""
    : value;

  return (
    <div className="space-y-3">
      {/* File Upload Dropzone */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[#2C302E]">
          Foto Buket (Upload dari Perangkat atau Tempel URL) *
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          onChange={(e) => void handleFile(e.target.files?.[0])}
          className="hidden"
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isUploading) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-4 text-center transition ${
            isDragging
              ? "border-[#4A6B5D] bg-[#E8EFEA]/80"
              : "border-[#E5DFD7] bg-[#FAF9F6] hover:border-[#4A6B5D]/60 hover:bg-[#F4E7E1]/35"
          }`}
        >
          {isUploading ? (
            <div className="flex items-center gap-2 py-1 text-xs font-semibold text-[#4A6B5D]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memproses &amp; mengunggah foto...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
                <ImagePlus className="h-4 w-4" />
              </span>
              <div className="text-center sm:text-left">
                <p className="text-xs font-semibold text-[#2C302E]">
                  <span className="text-[#4A6B5D] underline">
                    Klik untuk pilih foto
                  </span>{" "}
                  atau tarik file ke sini
                </p>
                <p className="text-[11px] text-[#646B67]">
                  Format JPG, PNG, WebP (maks. 5MB)
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#4A6B5D] px-3 py-1.5 text-[11px] font-semibold text-[#FAF9F6]">
                <Upload className="h-3 w-3" />
                Upload Foto
              </span>
            </div>
          )}
        </div>

        {uploadNote && (
          <p className="mt-1.5 text-[11px] font-medium text-[#4A6B5D]">
            ✓ {uploadNote}
          </p>
        )}
        {value.startsWith("data:image/") && !uploadNote && (
          <p className="mt-1.5 text-[11px] font-medium text-[#4A6B5D]">
            ✓ Foto unggahan lokal aktif di pratinjau
          </p>
        )}
      </div>

      {/* URL Input Fallback */}
      <div>
        <div className="relative">
          <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#646B67]" />
          <input
            type="text"
            value={displayUrlInput}
            onChange={(e) => {
              setUploadNote(null);
              onChange(e.target.value);
            }}
            placeholder={
              value.startsWith("data:image/")
                ? "Foto unggahan aktif (atau tempel URL gambar baru di sini)"
                : "Atau tempel URL gambar (https://images.unsplash.com/...)"
            }
            className="w-full rounded-xl border border-[#E5DFD7] bg-white py-2 pl-9 pr-3.5 text-xs text-[#2C302E] placeholder:text-[#646B67]/65 focus:border-[#4A6B5D] focus:outline-none"
          />
        </div>

        {showPresets && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESET_FLORAL_IMAGES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setUploadNote(null);
                  onChange(preset.url);
                }}
                className="rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#646B67] hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
