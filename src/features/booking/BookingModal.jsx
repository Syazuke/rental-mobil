"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { getStatusLabel } from "@/lib/domain/status";
import BookingForm from "@/features/booking/BookingForm";

const ANIMATION_MS = 220;

export default function BookingModal({ open, unitId, prefill, onClose }) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [content, setContent] = useState({ unitId, prefill });

  useEffect(() => {
    if (open) setContent({ unitId, prefill });
  }, [open, unitId, prefill]);

  useEffect(() => {
    let raf1;
    let raf2;
    let timeout;

    if (open) {
      setMounted(true);
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
    } else {
      setVisible(false);
      timeout = setTimeout(() => setMounted(false), ANIMATION_MS);
    }

    return () => {
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      if (timeout) clearTimeout(timeout);
    };
  }, [open]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm transition-opacity duration-200 ease-out motion-reduce:transition-none ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Formulir Pemesanan Unit"
        className={`bg-surface border border-line rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl origin-center transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none ${
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-8 scale-100 opacity-0 sm:translate-y-0 sm:scale-[0.96]"
        }`}
      >
        <div className="sticky top-0 bg-surface border-b border-line-subtle px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
          <div>
            <h3 className="font-bold text-lg sm:text-2xl text-ink">
              Formulir Pemesanan Unit
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-elevated hover:bg-hover flex items-center justify-center text-ink-muted cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">
          <BookingForm
            defaultUnitId={content.unitId}
            prefill={content.prefill}
            onDone={onClose}
          />
        </div>
      </div>
    </div>
  );
}
