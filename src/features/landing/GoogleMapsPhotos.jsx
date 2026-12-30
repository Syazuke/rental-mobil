"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { GOOGLE_MAPS_PHOTOS } from "@/lib/data/googleMaps";

export default function GoogleMapsPhotos() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const total = GOOGLE_MAPS_PHOTOS.length;
  const selected = selectedIndex === null ? null : GOOGLE_MAPS_PHOTOS[selectedIndex];

  const close = useCallback(() => setSelectedIndex(null), []);
  const showPrev = useCallback(
    () => setSelectedIndex((index) => (index === null ? null : (index - 1 + total) % total)),
    [total],
  );
  const showNext = useCallback(
    () => setSelectedIndex((index) => (index === null ? null : (index + 1) % total)),
    [total],
  );

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") showPrev();
      if (event.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, close, showPrev, showNext]);

  return (
    <>
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 sm:gap-3">
        {GOOGLE_MAPS_PHOTOS.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setSelectedIndex(index)}
            aria-label={`Perbesar foto: ${photo.alt}`}
            className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-elevated cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 640px) 33vw, (max-width: 1024px) 20vw, 11vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ${selectedIndex + 1} dari ${total}`}
          onClick={close}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
          >
            <div className="relative aspect-[4/3] w-full bg-black">
              <Image
                src={selected.src}
                alt={selected.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 768px"
                className="object-contain"
              />
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Tutup pratinjau foto"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={showPrev}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-between gap-3 p-4 border-t border-line-subtle">
              <p className="text-xs text-ink-muted">{selected.alt}</p>
              <span className="shrink-0 text-xs font-bold text-ink-muted">
                {selectedIndex + 1} / {total}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
