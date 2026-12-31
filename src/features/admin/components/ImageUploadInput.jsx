"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { uploadImage } from "@/lib/utils/upload";

export default function ImageUploadInput({
  label,
  value,
  onChange,
  folder = "areas",
  help = "",
  compact = false,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadImage(file, folder);
      onChange(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      {label && (
        <label className="text-xs font-semibold text-ink-secondary mb-1 block">
          {label}
        </label>
      )}
      {value && (
        <div
          className={`relative mb-2 w-full overflow-hidden rounded-xl border border-line bg-elevated ${
            compact ? "h-24" : "h-36"
          }`}
        >
          <img src={value} alt="" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Hapus foto"
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="/images/... atau unggah foto"
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="shrink-0 px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink-secondary text-xs font-semibold hover:bg-hover transition inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ImagePlus className="w-4 h-4" />
          )}
          {uploading ? "Mengunggah..." : "Unggah"}
        </button>
      </div>
      {error && <p className="text-[11px] text-danger-text mt-1">{error}</p>}
      {help && <p className="text-[11px] text-ink-muted mt-1">{help}</p>}
    </div>
  );
}
