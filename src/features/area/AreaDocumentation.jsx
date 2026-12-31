"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { MapPin, X, ZoomIn } from "lucide-react";

export default function AreaDocumentation({ areaName, testimonials = [] }) {
  const items = (testimonials || []).filter(
    (item) => item && item.image_url && item.active !== false,
  );
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return;
    const handleKey = (event) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selected]);

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="dokumentasi-area">
      <h2
        id="dokumentasi-area"
        className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink mb-4 sm:mb-5"
      >
        Dokumentasi pelanggan di {areaName}
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {items.map((item) => (
          <button
            key={item.testimonial_id || item.image_url}
            type="button"
            onClick={() => setSelected(item)}
            aria-label={`Perbesar foto ${item.title}`}
            className="group relative bg-surface border border-line rounded-2xl overflow-hidden card-shadow text-left transition hover:border-brand cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-elevated">
              <Image
                src={item.image_url}
                alt={`${item.title}${item.location ? ` - ${item.location}` : ""}`}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-brand-fg shadow-lg">
                  <ZoomIn className="h-4 w-4" />
                </span>
              </span>
            </div>
            <div className="p-3">
              <div className="font-bold text-xs sm:text-sm text-ink truncate">
                {item.title}
              </div>
              {(item.location || item.handover_date) && (
                <div className="flex items-center gap-1 text-[11px] text-ink-muted mt-0.5 truncate">
                  <MapPin className="w-3 h-3 shrink-0 text-brand-text" />
                  <span className="truncate">
                    {[item.location, item.handover_date]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Pratinjau foto ${selected.title}`}
            onClick={(event) => event.stopPropagation()}
            className="relative bg-surface border border-line rounded-2xl overflow-hidden max-w-xl w-full shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Tutup pratinjau foto"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="relative w-full h-[60vh] max-h-[70vh] bg-black">
              <Image
                src={selected.image_url}
                alt={selected.title}
                fill
                sizes="(max-width: 640px) 100vw, 576px"
                className="object-contain"
              />
            </div>
            <div className="p-4 border-t border-line-subtle">
              <div className="font-bold text-sm text-ink">
                {selected.title}
              </div>
              {(selected.location || selected.handover_date) && (
                <div className="text-xs text-ink-muted">
                  {[selected.location, selected.handover_date]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
